import { useState, type CSSProperties } from 'react'

const COLORS = ['#ef4444', '#ff9f1c', '#ffc34d', '#0b7a5e', '#7cc7f2', '#5b4bc4', '#ff6fa5']
const PIECES = 90
const between = (a: number, b: number) => a + Math.random() * (b - a)

/** Wystrzał z obu dolnych rogów ekranu. Ruch jest w style.css: rodzic leci w bok, a dziecko w górę i spada. */
export function Confetti() {
  // Losowane raz, żeby odświeżenie ekranu nie szarpało lecących kawałków.
  const [pieces] = useState(() => Array.from({ length: PIECES }, (_, i) => ({
    '--x': `${between(5, 95) * (i % 2 ? -1 : 1)}vw`,
    '--y': `${between(-100, -40)}vh`,
    '--spin': `${between(-900, 900)}deg`,
    '--delay': `${between(0, 250)}ms`,
    '--time': `${between(2.2, 3.4)}s`,
    '--paint': COLORS[i % COLORS.length],
  }) as CSSProperties))
  return (
    <div className="party" aria-hidden="true">
      {pieces.map((style, i) => <span key={i} style={style}><i /></span>)}
    </div>
  )
}
