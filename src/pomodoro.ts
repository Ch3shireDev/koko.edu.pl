import type { Finished } from 'pomodoro'
import { progress, refresh, save } from './progress'
import { finishLesson } from './rewards'
import { earn } from './shop'

/** 25 minut to 500 punktów, czyli mniej niż za ten sam czas w zadaniach: one mają się opłacać bardziej. */
export const MINUTE_POINTS = 20
/** Od tylu minut skupienie liczy się jak lekcja: przedłuża serię dni i daje skrzynkę. */
export const LESSON_MINUTES = 20

/** Nagroda za ostatnie skupienie, do pokazania w przerwie. */
export let lastFocus: { reward: number; chest: boolean } | null = null

export function finishPhase({ phase, minutes }: Finished) {
  if (phase !== 'focus') return
  refresh() // druga karta mogła w tym czasie zapisać postęp
  const reward = minutes * MINUTE_POINTS
  save({ profile: earn(progress.profile, reward) })
  lastFocus = { reward, chest: minutes >= LESSON_MINUTES && finishLesson(100, 1) }
}
