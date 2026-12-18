let context: AudioContext | undefined;

/** Phones only allow sound after a tap, so call this from the Go button. */
export function unlockAudio() {
  try {
    context ??= new AudioContext();
    void context.resume();
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));
  } catch {
    // No audio on this device: the workout still runs.
  }
}

function tone(frequency: number, seconds: number, delay = 0) {
  if (!context) return;
  // A call or screen lock can stop the audio; wake it and drop this beep rather than queue it.
  if (context.state !== 'running') {
    void context.resume();
    return;
  }
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.4, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

export const beep = {
  tick: () => tone(880, 0.12),
  work: () => tone(1320, 0.6),
  rest: () => tone(520, 0.6),
  switch_sides: () => {
    tone(1040, 0.2);
    tone(1040, 0.2, 0.3);
  },
};

export function say(text: string) {
  const speech = window.speechSynthesis;
  if (!speech) return;
  speech.cancel();
  speech.speak(new SpeechSynthesisUtterance(text));
}

export const hush = () => window.speechSynthesis?.cancel();

export const vibrate = (pattern: number | number[]) => void navigator.vibrate?.(pattern);
