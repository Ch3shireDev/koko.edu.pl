/** Polskie nazwy stopni gamy, od C. H to dźwięk, który po angielsku nazywa się B. */
export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'H']
const SEMITONES = [0, 2, 4, 5, 7, 9, 11]

/** `step` to miejsce na pięciolinii: 0 to pierwsza linia (e¹), a każda kolejna linia lub przerwa to 1 więcej. */
export type Note = { step: number; length: 1 | 2 | 4 | 8; dot: boolean }

/** Ile ćwierćnut trwa nuta. */
export const beatsOf = ({ length, dot }: Note) => (4 / length) * (dot ? 1.5 : 1)

/** Pierwsza linia to e4, czyli 30. stopień licząc od c0. */
const E4 = 30
export const nameOf = (step: number) => NAMES[(step + E4) % 7]
export const midiOf = (step: number) => SEMITONES[(step + E4) % 7] + 12 * (Math.floor((step + E4) / 7) + 1)

/** Zapis z YAML: nazwa z oktawą (c4 to c¹) i długość, np. `h4`, `g4/8`, `c5/2.`. Bez długości to ćwierćnuta. */
export function parseNotes(text: string): Note[] {
  return text.trim().split(/\s+/).map(token => {
    const [, name, octave, length, dot] = token.match(/^([cdefgah])(\d)(?:\/([1248]))?(\.)?$/) ?? []
    if (!name) throw new Error(`Zła nuta: ${token}`)
    return { step: NAMES.indexOf(name.toUpperCase()) + 7 * +octave - E4, length: +(length ?? 4) as Note['length'], dot: !!dot }
  })
}

/** Dźwięk o podanej nazwie, który leży najbliżej nuty `step`. */
export const nearest = (name: string, step: number) => step + ((NAMES.indexOf(name) - NAMES.indexOf(nameOf(step)) + 10) % 7) - 3

/** Gdzie leży nuta, zwykłymi słowami. */
export function placeOf(step: number): string {
  if (step === -1) return 'tuż pod 1. linią'
  if (step === 9) return 'tuż nad 5. linią'
  const line = step % 2 === 0
  if (step > 9) return line ? `na ${(step - 8) / 2}. linii dodanej u góry` : `tuż nad ${(step - 9) / 2}. linią dodaną u góry`
  if (step < 0) return line ? `na ${-step / 2}. linii dodanej u dołu` : `tuż pod ${(-step - 1) / 2}. linią dodaną u dołu`
  return line ? `na ${step / 2 + 1}. linii` : `między ${(step + 1) / 2}. a ${(step + 3) / 2}. linią`
}
