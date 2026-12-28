let audio: AudioContext | undefined

/** Dźwięk podobny do pianina, liczony w telefonie: bez nagrań, więc działa offline i bez cudzych licencji. */
export function strike(ctx: BaseAudioContext, midi: number, at: number) {
  const base = 440 * 2 ** ((midi - 69) / 12)
  const ring = 2.6 * Math.sqrt(262 / base)
  for (let n = 1; n <= 8; n++) {
    const pitch = n * base * Math.sqrt(1 + 0.0004 * n * n) // struny pianina lekko rozstrajają wyższe składowe
    if (pitch > 12_000) break
    const tone = ctx.createOscillator()
    const volume = ctx.createGain()
    const end = at + ring / (1 + 0.45 * (n - 1))
    tone.frequency.value = pitch
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(0.3 / n ** 1.5, at + 0.004)
    volume.gain.exponentialRampToValueAtTime(0.0001, end)
    tone.connect(volume).connect(ctx.destination)
    tone.start(at)
    tone.stop(end)
  }
}

/** Wołaj po dotknięciu ekranu, bo wcześniej przeglądarka nie pozwala grać. Bez dźwięku ćwiczenie działa dalej. */
export function play(midi: number) {
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') audio.resume().catch(() => {})
    strike(audio, midi, audio.currentTime)
  } catch { /* przeglądarka bez Web Audio */ }
}
