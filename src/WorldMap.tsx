import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Subject, Topic } from './content'
import { Koko } from './Koko'
import { MEDALS, hasAdvanced, mastery, solved, tree, visited } from './plan'
import { progress, save } from './progress'

/** Krainy kolejnych etapów szkolnych, zawsze w tej kolejności. Klasa w CSS daje kolor lądu. */
const LANDS = [
  { name: 'Zielona Dolina', biome: 'meadow', things: ['🌳', '🌼', '🏡', '🌾'] },
  { name: 'Złote Wydmy', biome: 'dunes', things: ['🌵', '⛺', '🐪', '🌴'] },
  { name: 'Kryształowe Góry', biome: 'peaks', things: ['🏔️', '🌲', '💎', '🏰'] },
  { name: 'Wyspy Śmiałków', biome: 'isles', things: ['🌋', '🦖', '🗿', '🏴‍☠️'] },
]
/** Rzeczy, po których widać, jaki to przedmiot. */
const THINGS: Record<string, string[]> = {
  math: ['📐', '🎲'], physics: ['⚡', '🔭'], chemistry: ['⚗️', '🫧'], biology: ['🦋', '🍄'], informatics: ['💾', '🛰️'], chess: ['🏆', '⏱️'], music: ['🎹', '🎻'], conservation: ['🦅', '🦫'],
}

const WIDTH = 320
const STEP = 104
const TOP = 62
type Spot = { x: number; y: number }

/** Stały „los”: ta sama kraina wygląda tak samo przy każdym wejściu. */
const noise = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }
const spot = (i: number): Spot => ({ x: WIDTH / 2 + (i % 2 ? 1 : -1) * (62 + 14 * noise(i + 1)), y: TOP + i * STEP })
const trail = (a: Spot, b: Spot) => `M${a.x} ${a.y}C${a.x} ${a.y + STEP * 0.6} ${b.x} ${b.y - STEP * 0.6} ${b.x} ${b.y}`

/** Kawałek lądu wokół działu: krąg o nierównym brzegu. */
function shore({ x, y }: Spot, seed: number) {
  const points = Array.from({ length: 11 }, (_, i) => {
    const angle = (i / 11) * 2 * Math.PI
    const r = 66 + 20 * noise(seed * 31 + i)
    return [x + r * Math.cos(angle), y + 14 + r * Math.sin(angle)]
  })
  const middle = (i: number) => { const [a, b] = [points[i % 11], points[(i + 1) % 11]]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}` }
  return `M${middle(10)}${points.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${middle(i)}`).join('')}Z`
}

const Cloud = () => <svg className="cloud" viewBox="0 0 100 60" aria-hidden="true"><path d="M22 54a17 17 0 0 1-1-34 24 24 0 0 1 45-7 18 18 0 0 1 15 41z" /></svg>

/** Które działy uczeń widział już odkryte. Osobno od postępu: to tylko pamięć animacji. */
const SEEN = 'koko-mapa'
function discover(subject: Subject): Set<string> {
  const now = subject.topics.filter(t => visited(t, progress)).map(t => t.route)
  try {
    const all = JSON.parse(localStorage.getItem(SEEN) ?? '{}')
    localStorage.setItem(SEEN, JSON.stringify({ ...all, [subject.id]: now }))
    return new Set(all[subject.id] ? now.filter(r => !all[subject.id].includes(r)) : [])
  } catch {
    return new Set()
  }
}

/** Mapa przedmiotu. Nieznany teren jest pod chmurami, ale można tam wejść od razu: nic nie jest zamknięte. */
export function WorldMap({ subject }: { subject: Subject }) {
  const [advanced, setAdvanced] = useState(progress.advanced.includes(subject.id))
  const [found] = useState(() => discover(subject))
  const here = useRef<HTMLAnchorElement>(null)
  const choose = (on: boolean) => {
    save({ advanced: [...progress.advanced.filter(id => id !== subject.id), ...(on ? [subject.id] : [])] })
    setAdvanced(on)
  }

  const lands = subject.stages.map((stage, i) => ({ ...stage, ...LANDS[i % LANDS.length], school: stage.name, topics: tree(stage.topics).flat() }))
    .filter(land => advanced || !land.advanced)
  const all = lands.flatMap(l => l.topics)
  const open = (t: Topic) => visited(t, progress)
  const fresh = all.filter(t => found.has(t.route))
  // Koko stoi na nowym terenie, przy zaczętej lekcji albo na pierwszym dziale bez medalu.
  const current = fresh[0] ?? all.find(t => progress.sessions[t.route]) ?? all.find(t => open(t) && !t.exam && mastery(t, progress.cards).level === 0)
    ?? all.find(t => !t.exam && mastery(t, progress.cards).level === 0) ?? all.find(t => !open(t)) ?? all[0]

  useEffect(() => { if (fresh.length || all.indexOf(current) > 1) here.current?.scrollIntoView({ block: 'center' }) }, [])

  return (
    <main>
      <header className="banner">
        <a className="icon" href="#/" aria-label="Wróć do przedmiotów">←</a>
        <h1 className="grow">{subject.title}</h1>
        <Koko />
      </header>
      {hasAdvanced(subject) && <div className="levels" role="group" aria-label="Poziom">
        <button aria-pressed={!advanced} onClick={() => choose(false)}>Podstawowy</button>
        <button aria-pressed={advanced} onClick={() => choose(true)}>Zaawansowany</button>
      </div>}
      {lands.map((land, l) => {
        const { topics } = land
        const height = TOP + (topics.length - 1) * STEP + 112
        const finished = topics.filter(t => mastery(t, progress.cards).level > 0).length
        const started = topics.filter(open).length - finished
        /** Droga z poprzedniego działu jest znana, gdy uczeń był na obu jej końcach. */
        const joined = (i: number) => open(topics[i - 1]) && open(topics[i])
        const spots = topics.map((_, i) => spot(i))
        const things = [...land.things, ...(THINGS[subject.id] ?? [])]
        return (
          <details key={land.school} className={`stage ${land.biome}`} open={topics.includes(current)}>
            <summary><h2>{land.name}</h2><small>{land.school} · ukończone {finished} z {topics.length}{started > 0 && `, zaczęte ${started}`}</small></summary>
            <nav className="map" style={{ aspectRatio: `${WIDTH} / ${height}` }}>
              <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true">
                {/* Najpierw cały brzeg tuszem, potem ląd, żeby kawałki zlały się w jedną wyspę. */}
                <g className="coast">
                  {topics.slice(1).map((t, i) => <path key={t.route} className="isthmus" d={trail(spots[i], spots[i + 1])} />)}
                  {topics.map((t, i) => <path key={t.route} d={shore(spots[i], i + l * 50)} />)}
                </g>
                {/* Znany ląd na wierzchu, żeby szarość nie wchodziła na kolor. */}
                {[false, true].map(seen => topics.map((t, i) => (
                  <g key={t.route} className={seen ? 'ground' : 'unknown'}>
                    {i > 0 && joined(i) === seen && <path className="isthmus" d={trail(spots[i - 1], spots[i])} />}
                    {open(t) === seen && <path d={shore(spots[i], i + l * 50)} />}
                  </g>
                )))}
                {topics.slice(1).map((t, i) => <path key={t.route} className={joined(i + 1) ? 'trail' : 'trail later'} d={trail(spots[i], spots[i + 1])} />)}
                {topics.map((t, i) => {
                  const x = WIDTH - spots[i].x + 24 * (noise(i + 9) - 0.5)
                  const y = spots[i].y + 24
                  return open(t) && <g key={t.route} className="islet"><ellipse cx={x} cy={y + 4} rx="25" ry="11" /><text x={x} y={y}>{things[Math.floor(noise(i + l * 7 + 3) * things.length)]}</text></g>
                })}
              </svg>
              {topics.map((t, i) => {
                const { level } = mastery(t, progress.cards)
                const { have, all } = solved(t, progress.cards)
                const known = open(t)
                const isNew = found.has(t.route)
                return (
                  <a key={t.route} ref={t === current ? here : undefined} href={`#/${t.route}`} title={t.description}
                    className={['node', !known ? 'locked' : have === all ? 'whole' : level > 0 && 'done', isNew && 'found'].filter(Boolean).join(' ')}
                    style={{ left: `${(spots[i].x / WIDTH) * 100}%`, top: `${(spots[i].y / height) * 100}%` }}>
                    <div className="disc" style={{ '--share': have / all } as CSSProperties}>{known ? t.icon : '❔'}</div>
                    {(!known || isNew) && <><Cloud /><Cloud /></>}
                    {level > 0 && <span className="medal">{MEDALS[level]}</span>}
                    {t === current && <Koko mood={isNew ? 'cheer' : 'happy'} />}
                    <div className="sign">
                      <h3>{t.title.replace('Trening: ', '')}</h3>
                      <small>
                        {!known ? 'Nieznany teren' : have === all ? `★ Komplet: ${all}` : `${level > 0 ? '✓ ' : ''}${have} z ${all}${progress.sessions[t.route] ? ' · w toku' : ''}`}
                      </small>
                    </div>
                  </a>
                )
              })}
            </nav>
            {land.planned.length > 0 && (
              <ul className="planned">
                {land.planned.map(p => <li key={p.title}><strong>{p.title}</strong><small>{p.description}</small></li>)}
              </ul>
            )}
          </details>
        )
      })}
    </main>
  )
}
