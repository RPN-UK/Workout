import { create } from 'zustand';

let context: AudioContext | undefined;
let keepAlive: HTMLAudioElement | undefined;

/** False when the phone has stopped our sound (silent switch, call, lock). The player shows a chip. */
export const useSound = create<{ running: boolean }>(() => ({ running: true }));

// A silent looping clip makes iPhones treat the page as media, so beeps ignore the ring/silent switch.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

function keepPlaying() {
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    keepAlive ??= Object.assign(new Audio(SILENCE), { loop: true });
    void keepAlive.play().catch(() => {});
  } catch {
    // Not supported: beeps may follow the silent switch.
  }
}

/** Phones only allow sound after a tap, so call this from the Go button. */
export function unlockAudio() {
  try {
    if (!context) {
      context = new AudioContext();
      const sync = () => useSound.setState({ running: context!.state === 'running' });
      context.onstatechange = sync;
    }
    keepPlaying();
    void context.resume().then(() => useSound.setState({ running: context!.state === 'running' }));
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
  // Some phones drop speech started in the same moment as a cancel.
  setTimeout(() => speech.speak(new SpeechSynthesisUtterance(text)), 60);
}

/** For the Settings buttons. */
export function testBeep() {
  unlockAudio();
  setTimeout(() => beep.work(), 150);
}

export function testVoice() {
  unlockAudio();
  setTimeout(() => say('Next: Goblet squat'), 150);
}

export const hush = () => window.speechSynthesis?.cancel();

export const vibrate = (pattern: number | number[]) => void navigator.vibrate?.(pattern);
