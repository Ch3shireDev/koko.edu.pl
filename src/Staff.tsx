import { useEffect, useRef, useState } from 'react'
import { debug } from './debug'
import { NAMES, midiOf, nameOf, nearest, parseNotes, placeOf, type Note } from './notes'
import { play, playTune } from './piano'

const STEP = 6 // pół odstępu między liniami
const WIDTH = 328
const CLEF = 46
const y = (step: number) => -step * STEP

function NoteShape({ note: { step, length, dot }, x }: { note: Note; x: number }) {
  const up = step < 4
  const side = up ? 1 : -1
  // Ogonek nuty z linii dodanych sięga co najmniej środkowej linii.
  const end = up ? Math.min(y(step) - 40, y(4)) : Math.max(y(step) + 40, y(4))
  const ledgers: number[] = []
  for (let s = 10; s <= step; s += 2) ledgers.push(s)
  for (let s = -2; s >= step; s -= 2) ledgers.push(s)
  return (
    <>
      {ledgers.map(s => <path key={s} className="line" d={`M${x - 12} ${y(s)}h24`} />)}
      {length > 1 && <path className="stem" d={`M${x + side * 6} ${y(step)}V${end}`} />}
      {length === 8 && <path className="stem" d={`M${x + side * 6} ${end}q1 ${side * 9} 8 ${side * 14}q3 ${side * 6}-1 ${side * 12}`} />}
      <ellipse className={length < 4 ? 'head open' : 'head'} cx={x} cy={y(step)} rx="6.5" ry="4.75" transform={`rotate(-20 ${x} ${y(step)})`} />
      {dot && <circle className="dot" cx={x + 12} cy={y(step) - (step % 2 === 0 ? 3 : 0)} r="2" />}
    </>
  )
}

type StaffProps = { notes: Note[]; now?: number; missed?: number[]; names?: string[]; heard?: number; width?: number; clef?: boolean }

/** Pięciolinia. Z podpisami `names` widać całość, a bez nich przesuwa się tak, żeby nuta `now` albo właśnie grana `heard` była na widoku. `clef` wyróżnia klucz. */
function Staff({ notes, now, missed = [], names, heard, width = WIDTH, clef }: StaffProps) {
  const room = width - CLEF
  const spot = heard ?? now ?? 0
  const steps = notes.map(n => n.step)
  const top = y(Math.max(12, ...steps.map(s => s + 2)))
  const bottom = y(Math.min(-4, ...steps.map(s => s - 2))) + (names ? 16 : 0)
  const gap = names ? Math.min(34, room / notes.length) : 34
  const at = (i: number) => (i + 0.5) * gap
  const shift = names ? 0 : Math.min(0, Math.max(room - notes.length * gap, 90 - at(spot)))
  return (
    <svg className="staff" viewBox={`0 ${top} ${width} ${bottom - top}`} role="img"
      aria-label={names ? `Nuty: ${names.join(', ')}` : `Nuta ${now! + 1} z ${notes.length} leży ${placeOf(steps[now!])}`}>
      {[0, 2, 4, 6, 8].map(s => <path key={s} className="line" d={`M0 ${y(s)}H${width}`} />)}
      {/* Klucz wiolinowy: zawija się wokół linii, na której leży G. */}
      <g className={clef ? 'clef now' : 'clef'} transform={`translate(22 ${y(2)})`}>
        <path d="M2 5C-5 5-6-5 1-7C10-9 15 4 7 10C-2 16-14 9-13-3C-12-18 8-25 8-43C8-54 2-56-1-48C-5-36 2-8 5 20C6 31-4 33-7 27" />
        <circle cx="-5" cy="26" r="3.5" />
      </g>
      <svg x={CLEF} y={top} width={room} height={bottom - top} viewBox={`0 ${top} ${room} ${bottom - top}`}>
        <g className="tune" style={{ transform: `translateX(${shift}px)` }}>
          {!names && <rect className="spot" x={at(spot) - 16} y={top} width="32" height={bottom - top} rx="8" />}
          {notes.map((n, i) => (
            <g key={i} className={missed.includes(i) ? 'missed' : i === (heard ?? now) ? 'now' : names || i < now! ? 'read' : ''}>
              <NoteShape note={n} x={at(i)} />
              {names && <text x={at(i)} y={bottom - 4}>{names[i]}</text>}
            </g>
          ))}
        </g>
      </svg>
      {/* Nazwy trafionych nut odlatują w górę. Poza wewnętrznym svg, żeby nie ucinał ich nad wysokimi nutami. */}
      <g className="tune" style={{ transform: `translateX(${CLEF + shift}px)` }}>
        {notes.map((n, i) => i < now! && (names ? now === notes.length && i === now - 1 : i >= now! - 3) && <text key={i} className="float" x={at(i)} y={y(n.step) - 12}>{nameOf(n.step)}</text>)}
      </g>
    </svg>
  )
}

const LINES = parseNotes('e4 g4 h4 d5 f5')
const SPACES = parseNotes('f4 a4 c5 e5')
const namesOf = (notes: Note[]) => notes.map(n => nameOf(n.step))
/** Tyle nut można za pierwszym razem pomylić, żeby fragment był zaliczony. */
const ALLOWED = 0.2

/**
 * Czytanie nut: uczeń po kolei wybiera na kole nazwy nut melodii i słyszy wybrany dźwięk.
 * Osobny plik wczytywany tylko z muzyką.
 */
export default function Notes({ notes: text, tempo = 100, answered, onReset, onSlip, onDone }: { notes: string; tempo?: number; answered: boolean; onReset?: () => void; onSlip: () => void; onDone: () => void }) {
  const [notes] = useState(() => parseNotes(text))
  const [now, setNow] = useState(0)
  const [missed, setMissed] = useState<number[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const step = notes[now]?.step ?? 0
  const right = nameOf(step)
  const [heard, setHeard] = useState<number>()
  const stop = useRef(() => {})
  const quiet = () => { stop.current(); setHeard(undefined) }
  const listen = () => { stop.current(); stop.current = playTune(notes, tempo, setHeard) }
  // Na początku uczeń słyszy fragment, który ma przeczytać. Do końca albo do „Pomiń” koło jest zablokowane.
  useEffect(() => {
    if (!answered) listen()
    return () => stop.current()
  }, [])

  const pick = (name: string) => {
    if (answered || heard !== undefined || now >= notes.length) return
    quiet()
    play(midiOf(nearest(name, step)))
    if (name !== right) {
      setWrong([...wrong.filter(n => n !== name), name]) // ta sama zła nazwa gra znowu, ale nie liczy się drugi raz
      if (!wrong.length) {
        setMissed([...missed, now])
        if (missed.length + 1 > notes.length * ALLOWED) onSlip()
      }
      return
    }
    setWrong([])
    setNow(now + 1)
    if (now + 1 === notes.length) onDone()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const name = e.key.toUpperCase()
      if (NAMES.includes(name) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !document.querySelector('dialog[open]')) pick(name)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  if (answered || now >= notes.length) return <Staff notes={notes} now={now || undefined} missed={missed} names={namesOf(notes)} />
  const slip = wrong.at(-1)
  const picked = slip ? nearest(slip, step) : step
  const off = Math.abs(step - picked)
  return (
    <>
      <Staff notes={notes} now={now} missed={missed} heard={heard} />
      {/* Wybrana nuta obok właściwej, żeby było widać, o ile stopni się różnią. Nazwa właściwej jest dopiero po drugiej pomyłce. */}
      <div className="where" role="status">
        {heard !== undefined ? <p>🎧 Posłuchaj. Zaraz Twoja kolej.</p> : slip && (
          <>
            <Staff notes={[{ step: picked, length: 4, dot: false }, { step, length: 4, dot: false }]} missed={[0]} now={1} names={[slip, wrong.length > 1 ? right : '?']} width={134} />
            <p>To nie {slip}. Nuta leży {off} {off === 1 ? 'stopień' : 'stopnie'} {step > picked ? 'wyżej' : 'niżej'}, {placeOf(step)}.{wrong.length > 1 && ` To ${right}.`}</p>
          </>
        )}
      </div>
      <div className="aids">
        <details className="hint">
          <summary>📖 Ściąga</summary>
          <div className="pair">
            <div>
              <Staff notes={LINES} names={namesOf(LINES)} now={1} width={164} clef />
              <p>Linie: <span lang="en"><b>E</b>very <b>G</b>ood <b>H</b>en <b>D</b>oes <b>F</b>ine</span> (każda dobra kura świetnie sobie radzi).</p>
            </div>
            <div>
              <Staff notes={SPACES} names={namesOf(SPACES)} width={164} />
              <p>Przerwy: <b lang="en">FACE</b> (twarz).</p>
            </div>
          </div>
          <p>Klucz wiolinowy zawija się wokół 2. linii i pokazuje, że tam leży <b>G</b>. Od G licz w górę i w dół.</p>
        </details>
        <div className="tools">
          {heard === undefined ? <button onClick={listen}>▶ Posłuchaj</button> : <button onClick={quiet}>⏭ Pomiń</button>}
          {onReset && <button onClick={onReset}>⟲ Od nowa</button>}
        </div>
      </div>
      <div className="wheel" role="group" aria-label="Nazwa nuty">
        {NAMES.map((name, i) => (
          <button key={name} disabled={heard !== undefined} style={{ '--turn': `${(i * 360) / 7}deg` } as React.CSSProperties}
            data-right={(debug.answers && name === right) || undefined}
            className={wrong.includes(name) ? 'bad' : wrong.length > 1 && name === right ? 'right' : ''} onClick={() => pick(name)}>{name}</button>
        ))}
        <span>{now + 1} z {notes.length}</span>
      </div>
    </>
  )
}
