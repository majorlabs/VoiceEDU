const SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA";

let player: HTMLAudioElement | null = null;
let unlocked = false;

/** One player for the whole visit. iPhones only let sound start later on a player that a tap has already started. */
export function getPlayer(): HTMLAudioElement {
  player ??= new Audio();
  return player;
}

/** Call this from a tap, so that questions, hints and explanations can speak by themselves afterwards. */
export function unlockSound() {
  const audio = getPlayer();
  if (unlocked || !audio.paused) return;
  audio.src = SILENCE;
  audio.play().then(
    () => (unlocked = true),
    () => {},
  );
}
