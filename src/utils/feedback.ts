let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyFeedback(
  type: 'letter' | 'space' | 'backspace' | 'enter' | 'modifier',
  soundEnabled: boolean,
  hapticEnabled: boolean
): void {
  if (hapticEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(type === 'enter' || type === 'backspace' ? 16 : 10);
    } catch {
      // Ignore vibration errors on unsupported browsers
    }
  }

  if (!soundEnabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const frequencyMap: Record<typeof type, number> = {
      letter: 520,
      modifier: 440,
      space: 360,
      backspace: 320,
      enter: 590,
    };

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequencyMap[type], now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.032);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore audio context errors
  }
}
