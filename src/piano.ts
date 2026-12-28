import { beatsOf, midiOf, type Note } from './notes'

let audio: AudioContext | undefined

/** Dźwięk podobny do pianina, liczony w telefonie: bez nagrań, więc działa offline i bez cudzych licencji. `hold` to czas w sekundach, po którym struna milknie. */
export function strike(ctx: BaseAudioContext, midi: number, at: number, hold?: number) {
  const base = 440 * 2 ** ((midi - 69) / 12)
  const ring = Math.max(2.6 * Math.sqrt(262 / base), 1.6 * (hold ?? 0))
  const damper = ctx.createGain()
  damper.connect(ctx.destination)
  if (hold) {
    damper.gain.setValueAtTime(1, at + hold)
    damper.gain.linearRampToValueAtTime(0, at + hold + 0.08)
  }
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
    tone.connect(volume).connect(damper)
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

/**
 * Gra melodię w rytmie. `onNote` dostaje numer granej nuty, a po ostatniej `undefined`. Zwrócona funkcja przerywa granie.
 * Zanim uczeń czegoś dotknie, przeglądarka nie pozwala grać: wtedy nic się nie dzieje i zostaje przycisk.
 */
export function playTune(notes: Note[], tempo: number, onNote: (i?: number) => void) {
  const timers: ReturnType<typeof setTimeout>[] = []
  let stopped = false
  const start = (ctx: AudioContext) => {
    if (stopped) return
    let beats = 0
    onNote(0)
    notes.forEach((note, i) => {
      const hold = (beatsOf(note) * 60) / tempo
      timers.push(setTimeout(() => {
        strike(ctx, midiOf(note.step), ctx.currentTime, hold * 0.95)
        onNote(i)
      }, 300 + (beats * 60_000) / tempo))
      beats += beatsOf(note)
    })
    timers.push(setTimeout(onNote, 300 + (beats * 60_000) / tempo))
  }
  try {
    const ctx = (audio ??= new AudioContext())
    ctx.resume().then(() => start(ctx), () => {})
  } catch { /* przeglądarka bez Web Audio */ }
  return () => {
    stopped = true
    timers.forEach(clearTimeout)
  }
}
