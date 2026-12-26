let ctx: AudioContext | undefined
/** One shared audio context. Create it from a tap, so phones allow sound later on. */
export const audio = () => (ctx ??= new AudioContext())
export function unlockSound() {
  void audio().resume()
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0
  speechSynthesis.speak(u)
}
