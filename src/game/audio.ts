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

const maxUnlockWait = 350;

export function createAudio(): GameAudio {
  let context: AudioContext | undefined;
  let muted = false;
  let resuming: { expiresAt: number } | undefined;
  let pending: { cue: SoundCue; expiresAt: number } | undefined;
  const active = new Set<OscillatorNode>();

  const audio: GameAudio = {
    async unlock() {
      if (muted || !globalThis.AudioContext) return;
      let attempt: typeof resuming;
      try {
        context ??= new AudioContext();
        if (context.state === 'running') return;
        attempt = { expiresAt: performance.now() + maxUnlockWait };
        resuming = attempt;
        await context.resume();
        if (resuming === attempt && pending && performance.now() <= pending.expiresAt) {
          audio.play(pending.cue);
        }
      } catch {
        // A later gesture can try again if the browser blocked audio.
      } finally {
        if (attempt && resuming === attempt) {
          resuming = undefined;
          pending = undefined;
        }
      }
    },
    setMuted(value) {
      muted = value;
      if (!muted) return;
      pending = undefined;
      for (const note of active) {
        note.disconnect();
        note.stop();
      }
      active.clear();
    },
    play(cue) {
      if (muted || document.hidden || active.size > 0) return;
      if (context?.state !== 'running') {
        const now = performance.now();
        if (resuming && now <= resuming.expiresAt && (!pending || now > pending.expiresAt)) {
          pending = { cue, expiresAt: resuming.expiresAt };
        }
        return;
      }
      pending = undefined;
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
  return audio;
}
