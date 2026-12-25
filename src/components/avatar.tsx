import { useEffect, useRef, useState } from "react";

// Cell order of public/avatar/manan.png (4 columns x 3 rows), produced by
// scripts/generate-avatar.py. The first eight directions run clockwise from
// the right, matching atan2 in screen space.
const DIRECTIONS = [
  "right",
  "down-right",
  "down",
  "down-left",
  "left",
  "up-left",
  "up",
  "up-right",
] as const;
const POSES = ["center", ...DIRECTIONS, "blink", "happy", "dizzy"] as const;
type Pose = (typeof POSES)[number];

const COLUMNS = 4;
const ROWS = 3;
const STEP = (2 * Math.PI) / DIRECTIONS.length;
const CENTER_RADIUS = 42; // px around the face where it looks straight ahead
const HYSTERESIS = 0.12; // rad past a boundary before the head turns

const SQUISH: Keyframe[] = [
  { transform: "scale(1, 1)" },
  { transform: "scale(1.08, 0.88)", offset: 0.2 },
  { transform: "scale(0.96, 1.06)", offset: 0.5 },
  { transform: "scale(1, 1)" },
];

function cellPosition(pose: Pose) {
  const index = POSES.indexOf(pose);
  const x = ((index % COLUMNS) / (COLUMNS - 1)) * 100;
  const y = (Math.floor(index / COLUMNS) / (ROWS - 1)) * 100;
  return `${x}% ${y}%`;
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const spriteRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const taps = useRef({ count: 0, at: 0 });
  const [gaze, setGaze] = useState<Pose>("center");
  const [reaction, setReaction] = useState<Pose | null>(null);

  // Turn the head towards the cursor. Touch devices keep looking ahead.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let pointer: { x: number; y: number } | null = null;
    let current = -1;
    let frame = 0;

    const update = () => {
      frame = 0;
      const button = buttonRef.current;
      if (!button || !pointer) return;

      const box = button.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);

      if (Math.hypot(dx, dy) < CENTER_RADIUS) {
        current = -1;
        setGaze("center");
        return;
      }

      const angle = Math.atan2(dy, dx);
      if (current !== -1) {
        const raw = angle - current * STEP;
        const offset = Math.abs(Math.atan2(Math.sin(raw), Math.cos(raw)));
        if (offset < STEP / 2 + HYSTERESIS) return;
      }
      current = (Math.round(angle / STEP) + DIRECTIONS.length) % DIRECTIONS.length;
      setGaze(DIRECTIONS[current]);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const onLeave = () => {
      pointer = null;
      current = -1;
      setGaze("center");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const react = () => {
    timers.current.forEach(window.clearTimeout);
    const show = (pose: Pose | null, delay: number) =>
      window.setTimeout(() => setReaction(pose), delay);

    const now = Date.now();
    const streak = now - taps.current.at < 1500 ? taps.current.count + 1 : 1;
    taps.current = { count: streak >= 4 ? 0 : streak, at: now };

    if (streak >= 4) {
      setReaction("dizzy");
      timers.current = [show(null, 1200)];
    } else {
      setReaction("blink");
      timers.current = [show("happy", 120), show(null, 900)];
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spriteRef.current?.animate(SQUISH, { duration: 400, easing: "ease-in-out" });
    }
  };

  const pose = reaction ?? gaze;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={react}
      data-pose={pose}
      aria-label={`Pixel avatar of ${name}, click to say hi`}
      className={`block shrink-0 cursor-pointer select-none rounded-xl ${className}`}
    >
      <span
        ref={spriteRef}
        aria-hidden="true"
        className="block h-full w-full origin-bottom bg-no-repeat"
        style={{
          backgroundImage: "url(/avatar/manan.png)",
          backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%`,
          backgroundPosition: cellPosition(pose),
        }}
      />
    </button>
  );
}
