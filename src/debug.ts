/** Stan trybu testowego. Osobny klucz, żeby nie mieszał się z postępem ucznia. */
type Event = { at: string; type: string; data?: unknown }
type Debug = {
  on: boolean
  /** Postęp sprzed testów, do przywrócenia przy wyłączaniu. */
  backup?: string
  days: number
  answers: boolean
  noWait: boolean
  events: Event[]
  reports: object[]
}

const KEY = 'koko-debug'
const EVENTS = 80
const off: Debug = { on: false, days: 0, answers: false, noWait: false, events: [], reports: [] }

export const debug: Debug = { ...off }
try {
  Object.assign(debug, JSON.parse(localStorage.getItem(KEY) ?? '{}'))
} catch {
  // Uszkodzony zapis trybu testowego nie może zepsuć aplikacji.
}

export function saveDebug(change: Partial<Debug>) {
  Object.assign(debug, change)
  try {
    if (debug.on) localStorage.setItem(KEY, JSON.stringify(debug))
    else localStorage.removeItem(KEY)
  } catch {
    // Pełna pamięć: zgłoszenia żyją do zamknięcia strony.
  }
}

export const stopDebug = () => saveDebug({ ...off, backup: undefined })

export function log(type: string, data?: unknown) {
  if (debug.on) saveDebug({ events: [...debug.events, { at: new Date().toISOString(), type, data }].slice(-EVENTS) })
}
