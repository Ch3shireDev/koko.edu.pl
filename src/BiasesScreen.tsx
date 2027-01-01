import { Biases, type Host } from 'cognitive-biases'
import 'cognitive-biases/biases.css'
import { Chest } from './Album'
import { answerBias } from './biases'
import { Confetti } from './Confetti'
import { BusyKoko, NextButton, readingTime } from './Examples'
import { Koko } from './Koko'
import { LessonHeader } from './LessonBar'
import { leaveTo } from './nav'
import { progress, today } from './progress'
import { CHEST_MIN, finishLesson } from './rewards'

/** Nagroda jak po zwykłej lekcji. */
function Prize({ percent }: { percent: number }) {
  return (
    <>
      {percent === 100 && <Confetti />}
      {!progress.calm && <p className="streak">🔥 Seria dni: {progress.streak.count}</p>}
      {!progress.calm && (progress.loot.chests > 0 ? <Chest /> : <p>{percent < CHEST_MIN ? `Skrzynka czeka od ${CHEST_MIN}% za pierwszym razem.` : 'Skrzynki są za nowe pytania i powtórki w terminie.'}</p>)}
    </>
  )
}

const host: Host = {
  base: '#/biases/',
  exit: '#/',
  today,
  cards: () => progress.cards,
  answer: answerBias,
  finish: (correct, total, useful) => { finishLesson(Math.round((correct / total) * 100), useful) },
  leave: leaveTo,
  Bar: LessonHeader,
  Mascot: Koko,
  Idle: ({ icon, busy }) => (
    <div className="perch" aria-hidden="true"><div><span className="watermark">{icon}</span>{busy && <BusyKoko route="biases" />}</div></div>
  ),
  Next: ({ text, ok, onClick, children }) => <NextButton wait={readingTime(text, ok)} onClick={onClick}>{children}</NextButton>,
  Prize,
}

/** Kurs i quiz z repozytorium cognitive-biases. Paski, punkty, powtórki i Koko są stąd. */
export default function BiasesScreen({ path }: { path: string }) {
  return <Biases path={path} host={host} />
}
