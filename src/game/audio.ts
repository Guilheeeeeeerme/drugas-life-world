const cues = {
  enabled: [660, 880],
  cook: [392, 523, 659],
  scanner: [880],
  ready: [659, 880],
  package: [349, 523, 698],
  discovery: [523, 659, 880],
  balloons: [440, 587, 784],
  outfit: [587, 784],
  pet: [523, 784],
  guitar: [196, 247, 294, 392],
  camera: [330],
} as const;

export type SoundCue = keyof typeof cues;

export interface GameAudio {
  unlock(): Promise<void>;
  setMuted(muted: boolean): void;
  play(cue: SoundCue): void;
}

export function createAudio(): GameAudio {
  let context: AudioContext | undefined;
  let muted = false;
  const active = new Set<OscillatorNode>();

  return {
    async unlock() {
      if (muted || !globalThis.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state !== 'running') await context.resume();
      } catch {
        // A later gesture can try again if the browser blocked audio.
      }
    },
    setMuted(value) {
      muted = value;
      if (!muted) return;
      for (const note of active) {
        note.disconnect();
        note.stop();
      }
      active.clear();
    },
    play(cue) {
      if (muted || context?.state !== 'running' || active.size > 0) return;
      const start = context.currentTime;
      for (const [index, frequency] of cues[cue].entries()) {
        const onset = start + index * (cue === 'guitar' ? 0.032 : 0.055);
        const end = onset + (cue === 'guitar' ? 0.21 : 0.13);
        const note = context.createOscillator();
        const gain = context.createGain();
        note.type = 'triangle';
        note.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, onset);
        gain.gain.linearRampToValueAtTime(0.06, onset + 0.011);
        gain.gain.exponentialRampToValueAtTime(0.001, end);
        note.connect(gain).connect(context.destination);
        active.add(note);
        note.onended = () => {
          note.disconnect();
          gain.disconnect();
          active.delete(note);
        };
        note.start(onset);
        note.stop(end);
      }
    },
  };
}
