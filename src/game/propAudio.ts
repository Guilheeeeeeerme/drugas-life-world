let context: AudioContext | undefined;

export function playNotes(frequencies: number[]): void {
  if (!globalThis.AudioContext) return;
  context ??= new AudioContext();
  void context.resume().catch(() => {});
  for (const [index, frequency] of frequencies.entries()) {
    const time = context.currentTime + index * 0.045;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    tone.connect(gain).connect(context.destination);
    tone.start(time);
    tone.stop(time + 0.25);
  }
}
