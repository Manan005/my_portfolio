"""Generates public/avatar/manan.png, the pixel-art avatar that looks at the cursor.

A small 3D head (signed distance fields) is rendered once per pose, reduced to a
fixed palette and packed into a 4x3 sheet. Row-major cell order must match POSES
in src/components/avatar.tsx.

    pip install pillow numpy
    python scripts/generate-avatar.py
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import os
import sys

import numpy as np
from PIL import Image

UNITS = 56      # cell size in model units; every measurement below uses these
N = 84          # pixels per cell; higher means a finer pixel grid
PX = UNITS / N  # one pixel, in model units
SS = 4          # samples per pixel, per axis
UPSCALE = 3     # nearest-neighbour upscale, keeps edges crisp on fractional DPRs
CX, CY = 28.0, 24.0            # head centre in the cell
PIVOT = np.array([0, -11, -2.0])  # head turns around the top of the neck

PALETTE = {
    "outline": "#0c0b10",
    "skin0": "#f0b98d", "skin1": "#d9986c", "skin2": "#b5734c",
    "hair0": "#4c4045", "hair1": "#2d2529", "hair2": "#1b1619",
    "beard0": "#4a3732", "beard1": "#332625",
    "brow": "#1f1719",
    "frame0": "#4f7fc0", "frame1": "#335a96",
    "white": "#fbf7f2", "iris": "#2a1a17", "lip": "#b85f55", "mouth": "#5c2424",
    "blush": "#e58b73",
    "hood0": "#6d7688", "hood1": "#4d5566", "hood2": "#353b49",
    "string": "#e8e6e1",
}
NAMES = list(PALETTE)
ID = {n: i + 1 for i, n in enumerate(NAMES)}   # 0 = transparent
RGB = np.array([[0, 0, 0]] + [[int(PALETTE[n][i:i + 2], 16) for i in (1, 3, 5)] for n in NAMES], np.uint8)
# Thin details win a pixel with less than a majority of its samples.
THIN = {"frame0": .44, "frame1": .44, "white": .4, "iris": .4, "brow": .42, "string": .4, "mouth": .4}

# ---------------------------------------------------------------- geometry


def length(v):
    return np.sqrt(np.einsum("...i,...i->...", v, v))


def ell(p, c, r):
    q, r = p - np.array(c, p.dtype), np.array(r, p.dtype)
    k0 = length(q / r)
    k1 = length(q / (r * r))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def skin_sdf(p):
    ax = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
    d = smin(ell(p, (0, 2.5, -1), (13, 13, 13)), ell(p, (0, -6, 1.5), (10.8, 9, 10.5)), 4)
    d = np.minimum(d, ell(ax, (13.2, -1.5, -1.5), (2.2, 3.6, 2.4)))
    return smin(d, ell(p, (0, -3.4, 12.6), (1.8, 2.2, 3.6)), .8)


def hair_sdf(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    cap = ell(p, (0, 5, -2.5), (14.4, 13, 13.6))
    line = np.interp(z, [-8, -3, 1.5, 5, 9], [-9, -2, 0, 7, 8.6]) + .7 * np.sin(x * 1.7)
    d = np.maximum(cap, (line - y) * .7)
    for c, r in [((-4, 13.5, 4), (9.5, 5.8, 9)), ((4.5, 14.8, 3), (9.5, 6, 9)),
                 ((9, 11.5, 3), (5.8, 5.6, 7.5)), ((-9.5, 11, 1), (5, 5.5, 8))]:
        d = smin(d, ell(p, c, r), 1.2)
    return d + .35 * np.sin(x * 1.1 + y * .9) * (y > 9)


def body_sdf(p):
    neck = np.maximum(np.hypot(p[..., 0], p[..., 2] + 1) - 5.6, np.abs(p[..., 1] + 15) - 8)
    torso = ell(p, (0, -31, -2), (18.5, 13, 9))
    y = p[..., 1] + 19.5 + (p[..., 2] + 1) * .38         # collar dips at the front
    hood = np.hypot(np.hypot(p[..., 0] * .92, p[..., 2] + 1) - 8.6, y) - 3.3
    return neck, np.minimum(torso, hood)

# ---------------------------------------------------------------- surface


def tone(shade, prefix, cuts):
    out = np.full(shade.shape, ID[prefix + "0"])
    for i, c in enumerate(cuts):
        out[shade < c] = ID[f"{prefix}{i + 1}"]
    return out


def rbox(x, y, w, h, r):
    qx, qy = np.abs(x) - w + r, np.abs(y) - h + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def paint_face(p, shade, look, mood):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    ax, front = np.abs(x), z > 3
    m = tone(shade, "skin", (.56, .3))

    def put(mask, name):
        m[mask] = ID[name]

    if mood == "happy":
        put(front & (np.hypot((ax - 8.2) / 2, (y + 5.4) / 1.1) < 1), "blush")

    put(front & (z > 11.5) & (ax < 2) & (y < -3.9) & (y > -5.4), "skin2")   # under the nose

    # beard: sideburns, jawline, chin
    edge = np.interp(y, [-15, -11, -8, -4, 3], [30, 9.2, 7.4, 5.4, 4.2])
    jaw = (y < 2) & (z < edge) & (z > -4.5) & (ax < 12.4)
    chin = front & (y < -11.4 + .055 * x * x)
    b = tone(shade, "beard", (.5,))
    m = np.where(jaw | chin, b, m)
    put(front & (ax < 1.3) & (y < -10.1) & (y > -11.6), "beard1")

    # closed smile: an arched moustache in two halves over an upturned lip line
    big = mood == "happy"
    w, low, bend = (6.6, -8.7, .075) if big else (6.2, -8.3, .068)
    lips = low + bend * x * x
    arch = -4.5 - .55 * np.abs(ax - 1.6) - .035 * x * x
    put(front & (ax < 3.0) & (y < lips) & (y > lips - 3 * PX), "lip")
    put(front & (ax < w) & (np.abs(y - lips) < .75 * PX), "mouth")
    tash = front & (ax < 5) & (y < arch) & (y > lips + PX)
    put(tash, "beard1")
    put(tash & (y > arch - 1.5 * PX) & (shade > .45), "beard0")

    # brows
    lift = .5 if big else 0
    by = 6.1 + lift - .045 * (ax - 5) ** 2
    put(front & (ax > 1.9) & (ax < 9.2) & (np.abs(y - by) < .9), "brow")

    # eyes
    ex, ey = ax - 5.333, y
    sx = np.sign(x) * ex                                # screen-right offset inside each eye
    if mood in ("open",):
        eye = (np.abs(ex) < 2.667) & (np.abs(ey) < 2)
        put(front & eye, "white")
        px, py = look[0] * 1.2, look[1] * .7
        iris = eye & (np.abs(sx - px) < 1.333) & (np.abs(ey - py) < 2)
        put(front & iris, "iris")
        put(front & iris & (np.abs(sx - px + PX / 2) < PX / 2) & (np.abs(ey - py - PX / 2) < PX / 2), "white")
    elif mood == "blink":
        put(front & (np.abs(ex) < 2.5) & (np.abs(ey + .5) < .5), "iris")
    elif mood == "happy":
        put(front & (np.abs(ex) < 2.7) & (np.abs(ey - .9 + .32 * ex * ex) < .75), "iris")
    elif mood == "dizzy":
        put(front & (np.abs(ex) < 2.3) & (np.abs(np.abs(ex) - np.abs(ey)) < .75), "iris")

    # glasses, with arms running back to the ears
    d = rbox(ax - 5.333, y, 4.667, 4.0, 2.0)
    rim = front & (d < .02) & (d > -np.where(y > 2, 2, 1) * PX - .02)     # heavier brow line
    bridge = front & (ax < 1.2) & (np.abs(y - 2 * PX) < PX)
    arm = (ax > 9.8) & (z < 7) & (z > -1) & (np.abs(y - 2 * PX) < PX)
    put(rim | bridge | arm, "frame1")
    put((rim | bridge) & (y > 1.2), "frame0")
    return m


def paint_hair(p, shade):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    strands = np.sin(x * .95 - y * .55 + z * .35) * .16 + np.sin(x * 2.1 + z * .8) * .05
    return tone(shade + strands, "hair", (.83, .42))


def paint_body(p, shade, is_neck):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    m = tone(shade, "hood", (.66, .36))
    m[(z > 0) & (np.abs(np.abs(x) - 3.6) < .55) & (y < -22.5) & (y > -30)] = ID["string"]
    m[(z > 0) & (np.abs(x) < .4) & (y < -25)] = ID["hood2"]
    return np.where(is_neck, tone(shade - .22, "skin", (.5, .3)), m)

# ---------------------------------------------------------------- rendering


def rotation(yaw, pitch):
    a, b = np.radians([yaw, -pitch])
    ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    return ry @ rx


LIGHT = np.array([-.42, .62, .66]) / np.linalg.norm([-.42, .62, .66])


def march(sdf, origin, direction):
    """Orthographic ray march. Returns hit mask and points."""
    o = origin.reshape(-1, 3)
    t = np.full(len(o), 15.0)                           # skip the empty space in front
    live = np.arange(len(o))
    for _ in range(64):                                 # only rays still travelling
        step = sdf(o[live] + t[live, None] * direction)
        t[live] += np.clip(step, -1, 6) * .75
        live = live[(np.abs(step) > .04) & (t[live] < 66)]
        if not len(live):
            break
    t = t.reshape(origin.shape[:-1])
    p = origin + t[..., None] * direction
    return (np.abs(sdf(p)) < .12) & (t < 66), p


def paint(hit, colours):
    """Scatter the colours of the hit samples back into the full cell."""
    out = np.zeros(hit.shape, int)
    out[hit] = colours
    return out


def normals(sdf, p, e=.05):
    g = np.stack([sdf(p + e * a) - sdf(p - e * a) for a in np.eye(3)], -1)
    return g / np.maximum(length(g)[..., None], 1e-6)


def reduce(samples):
    """Pick one palette entry per pixel from its samples."""
    s = samples.reshape(N, SS, N, SS).transpose(0, 2, 1, 3).reshape(N, N, -1)
    share = np.stack([(s == i).mean(-1) for i in range(len(NAMES) + 1)], -1)
    solid = 1 - share[..., 0] >= .5
    ranked = share.copy()
    ranked[..., 0] = 0
    for name, need in THIN.items():
        ranked[..., ID[name]] += (share[..., ID[name]] >= need) * 1.0
    return np.where(solid, ranked.argmax(-1), 0)


def spread(mask):
    q = np.pad(mask, 1)
    return q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]


def screen_rays():
    g = (np.arange(N * SS) + .5) / SS * PX
    sx, sy = np.meshgrid(g - CX, CY - g)
    return np.stack([sx, sy, np.full_like(sx, 40.0)], -1), np.array([0, 0, -1.0])


def render_body():
    o, d = screen_rays()
    both = lambda p: np.minimum(*body_sdf(p))
    hit, p = march(both, o, d)
    p = p[hit]
    neck, cloth = body_sdf(p)
    return reduce(paint(hit, paint_body(p, normals(both, p) @ LIGHT, neck < cloth)))


def render(body_px, yaw=0, pitch=0, moods=("open",)):
    """One cell per mood; moods share the traced geometry."""
    o, d = screen_rays()
    r = rotation(yaw, pitch)
    head = lambda p: np.minimum(skin_sdf(p), hair_sdf(p))
    hit, p = march(head, (o - PIVOT) @ r + PIVOT, d @ r)
    p = p[hit]
    shade = normals(head, p) @ (LIGHT @ r)
    look = (np.clip(yaw / 30, -1, 1), np.clip(pitch / 18, -1, 1))
    is_hair, hair = hair_sdf(p) < skin_sdf(p), paint_hair(p, shade)
    faces = [np.where(is_hair, hair, paint_face(p, shade, look, mood)) for mood in moods]
    return [compose(reduce(paint(hit, face)), body_px) for face in faces]


def compose(head_px, body_px):
    is_head = head_px > 0
    out = np.where(is_head, head_px, body_px)
    rim = ~is_head & spread(is_head)                    # line where head meets hoodie or air
    out[rim] = ID["outline"]
    edge = (out == 0) & spread(out > 0)
    edge[-1] &= False
    out[edge & ~rim] = ID["outline"]
    return out


POSES = [
    dict(moods=("open", "blink", "happy", "dizzy")),
    dict(yaw=32), dict(yaw=25, pitch=-12), dict(pitch=-16), dict(yaw=-25, pitch=-12),
    dict(yaw=-32), dict(yaw=-25, pitch=14), dict(pitch=17), dict(yaw=25, pitch=14),
]

if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[1] / "public/avatar/manan.png"
    body = render_body()
    with ProcessPoolExecutor(max(1, min(6, (os.cpu_count() or 2) - 1))) as pool:
        front, *turned = [j.result() for j in [pool.submit(render, body, **pose) for pose in POSES]]
    cells = [front[0], *(cell for (cell,) in turned), *front[1:]]
    sheet = np.vstack([np.hstack(cells[i:i + 4]) for i in range(0, 12, 4)])
    sheet = sheet.repeat(UPSCALE, 0).repeat(UPSCALE, 1).astype(np.uint8)
    img = Image.fromarray(sheet, "P")
    img.putpalette(RGB.flatten().tolist())
    target.parent.mkdir(parents=True, exist_ok=True)
    img.save(target, transparency=0, optimize=True)
    print(target, img.size, target.stat().st_size, "bytes")
