import type { Answer } from 'cognitive-biases'
import { log } from './debug'
import { progress, save } from './progress'
import { answerModule } from './rewards'
import { earn } from './shop'

/** Odpowiedź z Pułapek myślenia. Jak w lekcji: dogrywka daje stałe punkty i nie zmienia powtórek ani poziomu. */
export function answerBias({ question, topic, level, hit, combo, retry }: Answer) {
  log('odpowiedź', { id: question, dobrze: hit, dogrywka: retry })
  if (!retry) {
    const { reward, useful } = answerModule(question, topic, level, hit, combo)
    return { points: reward, useful }
  }
  const points = hit ? 50 : 0
  save({ profile: earn(progress.profile, points) })
  return { points, useful: false }
}
