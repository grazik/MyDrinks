type Note = { frequency: number; startsAt: number; duration: number };

type Chime = { notes: Note[]; volume: number };

export const CHIMES = {
  newOrder: {
    notes: [
      { frequency: 1319, startsAt: 0, duration: 0.5 },
      { frequency: 1319, startsAt: 0.18, duration: 0.9 },
    ],
    volume: 0.3,
  },
  orderReady: {
    notes: [
      { frequency: 659, startsAt: 0, duration: 0.6 },
      { frequency: 831, startsAt: 0.13, duration: 0.6 },
      { frequency: 988, startsAt: 0.26, duration: 1.1 },
    ],
    volume: 0.22,
  },
  orderCancelled: {
    notes: [
      { frequency: 440, startsAt: 0, duration: 0.5 },
      { frequency: 330, startsAt: 0.2, duration: 0.9 },
    ],
    volume: 0.2,
  },
} satisfies Record<string, Chime>;

// The second, quieter partial is what makes a plain sine sound like a bell.
const PARTIALS = [
  { ratio: 1, gain: 1 },
  { ratio: 2.76, gain: 0.25 },
];

const SILENCE = 0.0001; // Exponential ramps can't reach zero.
const ATTACK_SECONDS = 0.01;
const RESUME_TIMEOUT_MS = 1000;

let audioContext: AudioContext | null = null;

/** MUST be called from a tap or key press: browsers keep audio blocked until then. */
export const unlockAudio = () => {
  if (typeof AudioContext === "undefined") return;

  audioContext ??= new AudioContext();

  if (audioContext.state !== "running") {
    audioContext.resume().catch(() => {});
  }
};

const waitUntilRunning = async (context: AudioContext) => {
  if (context.state === "running") return true;

  // A blocked resume() stays pending until the next tap. Without the timeout
  // the chime would play then, long after the news it announces.
  await Promise.race([
    context.resume().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, RESUME_TIMEOUT_MS)),
  ]);

  return (context.state as AudioContextState) === "running";
};

const playNote = (context: AudioContext, note: Note, volume: number) => {
  const start = context.currentTime + note.startsAt;

  PARTIALS.forEach(({ ratio, gain }) => {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const end = start + note.duration / ratio;

    oscillator.frequency.value = note.frequency * ratio;
    envelope.gain.setValueAtTime(SILENCE, start);
    envelope.gain.exponentialRampToValueAtTime(
      volume * gain,
      start + ATTACK_SECONDS,
    );
    envelope.gain.exponentialRampToValueAtTime(SILENCE, end);

    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(end);
  });
};

export const playChime = async (name: keyof typeof CHIMES) => {
  const context = audioContext;

  if (!context || !(await waitUntilRunning(context))) return;

  const { notes, volume } = CHIMES[name];
  notes.forEach((note) => playNote(context, note, volume));
};
