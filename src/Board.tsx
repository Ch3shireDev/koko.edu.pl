import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Chess, type Square } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { narrate, type Frame } from './narrate'

const PROMOTIONS = { q: 'Hetman', r: 'Wieża', b: 'Goniec', n: 'Skoczek' }
const REPLY_MS = 400
/** Czas na przeczytanie opisu i obejrzenie ruchu w pokazie po błędzie. */
const FRAME_MS = 2200
const dot = (part: number): CSSProperties => ({ background: `radial-gradient(circle, color-mix(in srgb, var(--color) 75%, transparent) ${part}%, transparent ${part + 2}%)` })

/**
 * Szachownica do zadania. Bez `moves` to sam rysunek pozycji. Z `moves` uczeń gra co drugi ruch, a na resztę
 * odpowiada aplikacja. Zły ruch zostaje na szachownicy, żeby było widać skutek, a potem można go cofnąć. Ruchy są w zapisie UCI, np. e7e8q. Osobny plik wczytywany tylko z szachami.
 */
export default function Board({ fen, moves, replies, answered, onSlip, onDone }: {
  fen: string; moves?: string[]; replies?: string[]; answered: boolean; onSlip: () => void; onDone: (hit: boolean) => void
}) {
  const game = useRef<Chess>(null)
  game.current ??= new Chess(fen)
  const [position, setPosition] = useState(fen)
  const [step, setStep] = useState(0)
  const [from, setFrom] = useState<Square | null>(null)
  const [promoting, setPromoting] = useState<{ from: Square; to: Square } | null>(null)
  const [last, setLast] = useState<string[]>([])
  /** Zły ruch i pokaz tego, co po nim zrobi przeciwnik. `shown` to numer kadru. */
  const [slip, setSlip] = useState<{ uci: string; line: string[]; frames: Frame[]; shown: number } | null>(null)
  const [slips, setSlips] = useState(0)
  /** Ruch, który trzeba było zagrać. Dalszy ciąg jest w wyjaśnieniu. */
  const [missed, setMissed] = useState<string>()
  const chess = game.current
  const turn = fen.split(' ')[1]
  const locked = !moves || answered || !!slip || step % 2 === 1

  const play = (uci: string) => {
    chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    setPosition(chess.fen())
    setLast([uci.slice(0, 2), uci.slice(2, 4)])
  }

  // Odpowiedź przeciwnika przychodzi po chwili, żeby było widać oba ruchy.
  useEffect(() => {
    if (!moves || answered || step % 2 === 0) return
    const timer = setTimeout(() => { play(moves[step]); setStep(step + 1) }, REPLY_MS)
    return () => clearTimeout(timer)
  }, [step, answered])

  // Po złym ruchu przeciwnik rozgrywa dalszy ciąg, ruch po ruchu.
  useEffect(() => {
    if (!slip || slip.shown === slip.frames.length - 1) return
    const timer = setTimeout(() => {
      if (slip.shown < slip.line.length) play(slip.line[slip.shown])
      setSlip({ ...slip, shown: slip.shown + 1 })
    }, slip.shown ? FRAME_MS : FRAME_MS / 2)
    return () => clearTimeout(timer)
  }, [slip])

  const fail = (uci: string) => {
    const [, line, result] = replies?.[step / 2]?.split(' ').find(r => r.startsWith(uci + '='))?.split('=') ?? []
    const list = line ? line.split(',') : []
    setSlip({ uci, line: list, frames: narrate(chess.fen(), list, result ?? 'x'), shown: 0 })
  }
  const frame = slip?.frames[slip.shown]

  /** Wraca do pozycji po `count` ruchach rozwiązania. */
  const back = (count: number) => {
    chess.load(fen)
    setPosition(fen)
    setLast([])
    moves!.slice(0, count).forEach(play)
    setStep(count)
    setFrom(null)
    setSlip(null)
  }

  const targets = from && !locked ? chess.moves({ square: from, verbose: true }).map(m => m.to) : []

  const move = (a: Square, b: Square, promotion?: string): boolean => {
    const legal = chess.moves({ square: a, verbose: true }).filter(m => m.to === b)
    if (locked || !legal.length) return false
    setFrom(null)
    if (legal[0].promotion && !promotion) {
      setPromoting({ from: a, to: b })
      return false
    }
    setPromoting(null)
    const uci = a + b + (promotion ?? '')
    play(uci)
    // Każdy mat jest dobry, nawet inny niż w rozwiązaniu.
    if (chess.isCheckmate()) onDone(true)
    else if (uci !== moves![step]) {
      fail(uci)
      setSlips(slips + 1)
      onSlip()
    } else if (step === moves!.length - 1) onDone(true)
    else setStep(step + 1)
    return true
  }

  const tap = (square: string) => {
    if (locked) return
    setPromoting(null)
    if (from && move(from, square as Square)) return
    setFrom(chess.get(square as Square)?.color === turn ? (square as Square) : null)
  }

  const styles: Record<string, CSSProperties> = {}
  for (const s of last) styles[s] = { background: 'color-mix(in srgb, #e6b422 45%, transparent)' }
  for (const s of frame?.danger ?? []) styles[s] = { background: 'color-mix(in srgb, #c62828 55%, transparent)' }
  if (from) styles[from] = { background: 'color-mix(in srgb, var(--color) 60%, transparent)' }
  for (const s of targets) styles[s] = dot(chess.get(s) ? 45 : 18)

  return (
    <>
      <div className={moves ? 'board' : 'board small'} role="group" aria-label={`Szachownica, na ruchu ${turn === 'w' ? 'białe' : 'czarne'}`}>
        <Chessboard
          options={{
            position,
            boardOrientation: turn === 'w' ? 'white' : 'black',
            allowDragging: !locked,
            allowDrawingArrows: false,
            animationDurationInMs: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : slip ? 700 : 200,
            squareStyles: styles,
            arrows: missed ? [{ startSquare: missed.slice(0, 2), endSquare: missed.slice(2, 4), color: '#0f8a4d' }]
              : (frame?.arrows ?? []).map(([startSquare, endSquare]) => ({ startSquare, endSquare, color: '#c62828' })),
            darkSquareStyle: { backgroundColor: '#c39a6b' },
            lightSquareStyle: { backgroundColor: '#f3e3c7' },
            darkSquareNotationStyle: { color: '#4a2f12' },
            lightSquareNotationStyle: { color: '#7a5a34' },
            onSquareClick: ({ square }) => tap(square),
            onPieceDrop: ({ sourceSquare, targetSquare }) => !!targetSquare && move(sourceSquare as Square, targetSquare as Square),
          }}
        />
      </div>
      {promoting && (
        <div className="slots promote">
          {Object.entries(PROMOTIONS).map(([p, name]) => <button key={p} onClick={() => move(promoting.from, promoting.to, p)}>{name}</button>)}
        </div>
      )}
      {moves && !answered && !slip && !promoting && (
        <div className="slots rewind">
          <button disabled={locked || step === 0} onClick={() => back(step - 2)}>↩ Cofnij ruch</button>
          <button disabled={locked || step === 0} onClick={() => back(0)}>⟲ Od początku</button>
        </div>
      )}
      {slip && frame && (
        <footer className="no slip" aria-live="polite">
          <h2>{frame.title}</h2>
          <p>{frame.text}</p>
          <div className="retry">
            {slip.line.length > 0 && <button className="replay" aria-label="Pokaż jeszcze raz, co może zrobić przeciwnik" onClick={() => { back(step); play(slip.uci); setSlip({ ...slip, shown: 0 }) }}>▶ Znowu</button>}
            <button className="primary" onClick={() => back(step)}>Spróbuj jeszcze raz</button>
          </div>
          <div className="retry">
            {step > 0 && <button className="secondary" onClick={() => back(0)}>Od początku</button>}
            {/* Dopiero po drugim błędzie, żeby najpierw poszukać samemu. */}
            {slips > 1 && <button className="secondary" onClick={() => { back(step); setMissed(moves![step]); onDone(false) }}>Pokaż rozwiązanie</button>}
          </div>
        </footer>
      )}
    </>
  )
}
