// Gentle procedural Web Audio chimes (zero external audio files)
export function playChime(kind: 'startup' | 'shutdown' | 'navigate', enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      kind === 'startup'
        ? [392.0, 523.25, 659.25] // G4 -> C5 -> E5 warm ascending chord
        : kind === 'shutdown'
        ? [523.25, 392.0, 293.66] // C5 -> G4 -> D4 calm descending close
        : [587.33, 783.99]; // D5 -> G5 soft navigation cue

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.085 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.45);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore autoplay restriction errors gracefully
  }
}
