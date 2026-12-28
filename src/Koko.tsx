import type { CSSProperties, ReactNode } from 'react'
import { progress, type Profile } from './progress'

export type Mood = 'happy' | 'think' | 'cheer' | 'cool' | 'oops' | 'sleep' | 'peck'

const WING = {
  down: ['M50 98c-14 14-16 38-2 50 12-6 20-22 18-42z', 'M152 98c14 14 16 38 2 50-12-6-20-22-18-42z'],
  up: ['M50 108C28 96 16 76 22 58c18 2 36 18 42 38z', 'M152 108c22-12 34-32 28-50-18 2-36 18-42 38z'],
  chin: 'M158 122c6-18-4-34-20-34-8 12-4 28 8 38z',
}

/** Scenka z Scene.tsx: rekwizyty, strój i skrzydła zamiast zwykłej pozy. */
export type Act = {
  name: string
  /** Czas scenki w ms, gdy inny niż zwykle. */
  time?: number
  look?: [number, number]
  left?: string
  right?: string
  /** Rzecz w lewym skrzydle, rusza się razem z nim. */
  held?: ReactNode
  /** Strój na tułowiu, pod skrzydłami. */
  worn?: ReactNode
  /** Rzecz na oczach. */
  face?: ReactNode
  props?: ReactNode
  /** To, co zasłania Koko, np. wybuch. */
  front?: ReactNode
}

const INK = { stroke: '#3b2a2f', strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const

type Look = { body: string; shade: string; wing: string; tail: string; legs?: string; chick?: boolean }
const PETS: Record<string, Look> = {
  koko: { body: '#fffaf0', shade: '#f0d9b5', wing: '#f8c98b', tail: '#f2a65a' },
  chick: { body: '#ffe066', shade: '#f2c230', wing: '#ffc93c', tail: '#ffc93c', chick: true },
  greenleg: { body: '#dba76d', shade: '#b87b3f', wing: '#94602f', tail: '#5c4a2e', legs: '#8dbb45' },
  blue: { body: '#d3e8ff', shade: '#9cc3ec', wing: '#7fb0e6', tail: '#4f86c6' },
  black: { body: '#6b6478', shade: '#8a8299', wing: '#4c4658', tail: '#3f394a' },
  rooster: { body: '#ffb02e', shade: '#e08a12', wing: '#d9541e', tail: '#0e9f8e' },
}

const HATS: Record<string, ReactNode> = {
  bow: <path fill="#ff6fa5" d="M104 34c-10-14-30-14-30 0s20 14 30 0c10-14 30-14 30 0s-20 14-30 0z" />,
  cap: <><path fill="#2f7dd1" d="M64 54c2-46 74-48 80-4z" /><path fill="#1f5fa6" d="M116 50c22-8 48-4 56 8-18 6-40 4-56-2z" /></>,
  winter: <><path fill="#c2185b" d="M66 50c0-46 76-46 76 0z" /><path fill="#fff" d="M60 44h88v14H60z" /><circle fill="#fff" cx="104" cy="10" r="10" /></>,
  grad: <><path fill="#3d4163" d="M74 34v18c18 9 42 9 60 0V34" /><path fill="#2c2f45" d="M52 30l52-20 52 20-52 20z" /><path stroke="#ffc34d" d="M104 30l44 6v20" /></>,
  wizard: <><path fill="#5b4bc4" d="M72 46C92 34 98 8 116-14c6 20 8 44 22 60z" /><path fill="#7667d9" d="M52 52c24-14 80-14 104 0-26 10-78 10-104 0z" /><path fill="#ffc34d" strokeWidth="3" d="M108 14l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" /></>,
  crown: <path fill="#ffc34d" d="M68 52l-8-38 22 16 22-26 22 26 22-16-8 38z" />,
}
const EXTRAS: Record<string, ReactNode> = {
  bowtie: <path fill="#ef4444" d="M103 138l-26-13v26zm0 0 26-13v26z" />,
  scarf: <><path fill="#0a7490" d="M128 138l6 34 18-5-8-32z" /><path fill="#0e93b5" d="M47 124c32 16 78 16 110 0l2 15c-36 17-80 17-114 0z" /></>,
  medal: <><path stroke="#1f6fc4" d="M80 120l23 28 23-28" /><circle fill="#ffc34d" cx="103" cy="154" r="12" /></>,
}
const HANDS: Record<string, ReactNode> = {
  pencil: <><path fill="#ffc34d" d="M160 150l-2-16 26-46 13 8-26 46z" /><path fill="#ff8fa0" d="M184 88l5-8 13 8-5 8z" /></>,
  magnifier: <><path d="M170 118l-14 26" /><circle fill="#d9f1ff" cx="178" cy="102" r="17" /></>,
  flask: <><path fill="#e8fbf5" d="M164 92h20M168 94v16l-13 28c-3 6 1 11 7 11h24c6 0 10-5 7-11l-13-28V94" /><path fill="#5fd3b0" d="M161 128h26l5 11c2 5-1 9-6 9h-24c-5 0-8-4-6-9z" /></>,
}

/**
 * Maskotka. Pozę daje `mood`, a ruch style.css. `dance` wybiera jeden z trzech tańców radości.
 * Mina `oops` to jej własna wpadka: Koko nigdy nie śmieje się z ucznia.
 */
export function Koko({ mood = 'happy', dance = 0, wear = progress.profile.wear, act }: { mood?: Mood; dance?: number; act?: Act; wear?: Profile['wear'] }) {
  const pet = PETS[wear.pet ?? 'koko'] ?? PETS.koko
  const hat = HATS[wear.hat ?? '']
  const party = mood === 'cheer' || mood === 'cool'
  const [left, right] = mood === 'cheer' ? WING.up : WING.down
  const look = act?.look ?? (mood === 'think' ? [4, -7] : mood === 'peck' ? [0, 5] : [0, 0])
  return (
    <svg className={`koko ${mood} dance${dance % 3}${act ? ` act a-${act.name}` : ''}`} viewBox="0 0 200 200" aria-hidden="true">
      {party && (
        <g className="confetti" stroke="none">
          {['#ef4444', '#ff9f1c', '#5b4bc4', '#0b7a5e', '#7cc7f2', '#c2185b', '#ffc34d', '#0a7490'].map((c, i) => (
            <path key={c} fill={c} d="M100 90q8-10 16-4-4 10-16 4z" style={{ '--turn': `${i * 45 + 20}deg`, '--delay': `${(i % 3) * 60}ms` } as CSSProperties} />
          ))}
        </g>
      )}
      {act?.props && <g {...INK} strokeWidth="5">{act.props}</g>}
      <g className="k-body" {...INK}>
        <path className="k-tail" fill={pet.tail} d="M48 118C20 112 6 92 12 74c12-2 22 4 28 12-6-16-2-30 10-38 12 6 18 20 18 36z" />
        <g className="k-legs">
          <path strokeWidth="13" d="M82 168v18m-12 4 12-6 12 6M122 168v18m-12 4 12-6 12 6" />
          <path stroke={pet.legs ?? '#ff9f1c'} strokeWidth="5" d="M82 168v18m-12 4 12-6 12 6M122 168v18m-12 4 12-6 12 6" />
        </g>
        <g className="k-torso">
          {!pet.chick && (!hat || wear.hat === 'bow') && <path className="k-comb" fill="#ef4444" d="M76 46C64 30 76 14 90 24c2-20 26-20 28 0 14-10 28 6 14 22z" />}
          <path className="k-skin" fill={pet.body} d="M102 36c34 0 46 26 52 58 8 44-14 78-52 78s-62-28-58-68c4-38 22-68 58-68z" />
          <path stroke={pet.shade} d="M78 150q8 8 16 0m14 0q8 8 16 0m-31-14q8 8 16 0" />
          {act?.worn}
          <g className="k-left"><path className="k-wing" fill={pet.wing} d={act?.left ?? left} />{act?.held}</g>
          <path className="k-wing k-right" fill={pet.wing} d={act?.right ?? (mood === 'oops' || mood === 'think' ? WING.chin : right)} />
          <g fill="#ffb3a7" stroke="none"><circle cx="68" cy="98" r="8" /><circle cx="138" cy="98" r="8" /></g>
          {mood === 'cheer' ? (
            <path d="M72 80q10-16 20 0m22 0q10-16 20 0" />
          ) : mood === 'sleep' ? (
            <path d="M72 76q10 12 20 0m22 0q10 12 20 0" />
          ) : mood === 'cool' ? (
            <g className="k-shades" fill="#23263a"><path d="M66 66h32q2 24-15 24T66 66zm42 0h32q0 24-17 24t-15-24zM98 70h10" /><path stroke="#fff" strokeWidth="4" d="M75 73l6 6m36-6 6 6" /></g>
          ) : (
            <g className="k-eyes">
              <g fill="#fff"><ellipse cx="83" cy="76" rx="13" ry="16" /><ellipse cx="123" cy="76" rx="13" ry="16" /></g>
              <g className="k-pupils">
                <g transform={`translate(${look})`} stroke="none">
                  <g fill="#3b2a2f"><circle cx="87" cy="79" r="7" /><circle cx="119" cy="79" r="7" /></g>
                  <g fill="#fff"><circle cx="89" cy="76" r="2.5" /><circle cx="121" cy="76" r="2.5" /></g>
                </g>
              </g>
              {mood === 'oops' && <path d="M68 58l18-8m52 8-18-8" />}
            </g>
          )}
          {wear.extra === 'glasses' && mood !== 'cool' && !act?.face && <path d="M66 76a17 18 0 1 0 34 0 17 18 0 1 0-34 0zm40 0a17 18 0 1 0 34 0 17 18 0 1 0-34 0zm-6 0h6" />}
          {act?.face}
          {!pet.chick && <path className="k-wattle" fill="#ef4444" d="M95 110c-8 16 0 24 8 20 8 4 16-4 8-20z" />}
          {!act?.worn && EXTRAS[wear.extra ?? '']}
          {party && <path fill="#b3261e" d="M90 98q13 30 26 0z" />}
          <path className="k-beak" fill="#ff9f1c" d={party ? 'M84 98q19-22 38 0-19 8-38 0z' : 'M86 98q17-18 34 0-17 24-34 0z'} />
          {hat}
          {!act && HANDS[wear.hand ?? '']}
        </g>
        {mood === 'oops' && <path className="k-sweat" fill="#7cc7f2" strokeWidth="4" d="M160 44c-10 14-8 22 0 22s10-8 0-22z" />}
        {mood === 'think' && <g className="k-dots" fill="#fff" strokeWidth="4"><circle cx="152" cy="42" r="5" /><circle cx="167" cy="28" r="7" /><circle cx="186" cy="12" r="9" /></g>}
        {mood === 'sleep' && <g className="k-zzz" strokeWidth="5" stroke="currentColor"><path d="M148 44h12l-12 12h12" /><path d="M166 22h14l-14 14h14" /><path d="M184 0h12l-12 12h12" /></g>}
      </g>
      {act?.front && <g {...INK} strokeWidth="5">{act.front}</g>}
    </svg>
  )
}
