import type { CSSProperties, ReactNode } from 'react'
import { multiplier } from './skill'

const look = (combo: number) => (multiplier(combo) > 1 ? `x${multiplier(combo)}` : '')

/** Pasek postępu lekcji. Ruch i kolory są w style.css. */
function LessonBar({ value, max, combo, spark }: { value: number; max: number; combo: number; spark: boolean }) {
  const part = value / max
  const width = `${part * 100}%`
  return (
    <div className={`track grow ${look(combo)} ${part === 1 ? 'full' : ''}`} style={{ '--hue': 25 + part * 120 } as CSSProperties}
      role="progressbar" aria-label="Postęp lekcji" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <i style={{ width }} />
      {spark && <b key={value} style={{ left: width }} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={{ '--turn': `${i * 60 + 30}deg` } as CSSProperties}>★</span>)}</b>}
    </div>
  )
}

function ComboChip({ combo }: { combo: number }) {
  const times = multiplier(combo)
  return (
    <span className={`combo ${look(combo)} ${combo > 1 ? 'pop' : ''}`} role="img" aria-label={`Seria dobrych odpowiedzi: ${combo}, punkty razy ${times}`}>
      ⚡ {combo}{times > 1 && ` x${times}`}
    </span>
  )
}

type Header = { exit: ReactNode; value: number; max: number; points: number; combo: number; hit: boolean }

/** Górny rząd lekcji, wspólny dla zadań Koko i modułu Azure. `hit`: dobra odpowiedź za pierwszym razem jest właśnie na ekranie. */
export function LessonHeader({ exit, value, max, points, combo, hit, spark = hit }: Header & { spark?: boolean }) {
  const times = multiplier(combo)
  return (
    <>
      <header>
        {exit}
        <LessonBar value={value} max={max} combo={combo} spark={spark} />
        <span>⭐ {points}</span>
        <ComboChip key={combo} combo={combo} />
      </header>
      {hit && times > multiplier(combo - 1) && <Burst times={times} />}
    </>
  )
}

const STAR = Array.from({ length: 28 }, (_, i) => {
  const angle = (i * Math.PI) / 14
  const r = i % 2 ? 0.76 : 1
  return `${(110 + 104 * r * Math.cos(angle)).toFixed(1)},${(75 + 69 * r * Math.sin(angle)).toFixed(1)}`
}).join(' ')

/** Komiksowy wybuch, gdy mnożnik rośnie. Sam znika i niczego nie zasłania dotykowi. */
function Burst({ times }: { times: number }) {
  return (
    <svg className={`boom x${times}`} viewBox="0 0 220 150" aria-hidden="true">
      <polygon points={STAR} />
      <text x="110" y="64" fontSize="24">COMBO</text>
      <text x="110" y="108" fontSize="46">x{times}!</text>
    </svg>
  )
}
