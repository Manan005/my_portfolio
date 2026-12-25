// A soft mechanical tick, synthesised so there is no audio file to load:
// a 4ms burst of decaying noise through a narrow band-pass filter.
const DURATION = 0.004; // seconds
const FREQUENCY = 2800; // Hz
const VOLUME = 0.6;

let context: AudioContext | null = null;

/** Call from a user gesture, otherwise browsers keep the audio muted. */
export function playClick() {
  if (typeof AudioContext === "undefined") return;

  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();

    const buffer = context.createBuffer(1, Math.ceil(DURATION * context.sampleRate), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / 25);
    }

    const source = context.createBufferSource();
    source.buffer = buffer;

    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 8;
    // Vary the pitch slightly so repeated clicks don't sound identical.
    filter.frequency.value = FREQUENCY * (0.85 + Math.random() * 0.3);

    const gain = context.createGain();
    gain.gain.value = VOLUME;

    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  } catch {
    // Sound is decoration; never let it block the theme change.
  }
}
