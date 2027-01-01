import { useEffect, useState, type CSSProperties } from 'react'
import { Koko, type Act } from './Koko'
import './scene.css'

/*
 * Scenki Koko w lekcji. Osobny plik, wczytywany dopiero z zadaniem.
 * Koko stoi po prawej (x od 44 do 160), a rekwizyty po lewej, mniej więcej od x = -170. Podłoga to y = 188.
 * Nic nie wychodzi nad y = 0, żeby nie zasłaniać zadania. Ruch jest w scene.css. Bez animacji rysunek
 * ma wyglądać dobrze jako obrazek, więc wybuchy i błyski są domyślnie niewidoczne.
 */

const REACH = 'M56 102C34 92 8 96-6 112c14 14 40 20 62 14z'
const CHEEK = 'M50 124c-14-14-10-36 8-42 12 10 10 30 0 44z'
const RAISED = ['M50 108C28 96 16 76 22 58c18 2 36 18 42 38z', 'M152 108c22-12 34-32 28-50-18 2-36 18-42 38z']

const coat = (color: string, shirt?: string) => (
  <g className="coat">
    <path fill={color} d="M46 122c32 16 78 16 110 0 2 32-18 50-54 50s-58-18-56-50z" />
    {shirt ? <path fill={shirt} strokeWidth="4" d="M84 131l19 32 19-32q-19 4-38 0z" /> : <path strokeWidth="4" d="M86 132l16 16 16-16m-16 16v24" />}
  </g>
)
/** Kaptur z kombinezonem albo bluzą. W otworze widać twarz. */
const hood = (color: string) => <path fill={color} fillRule="evenodd" d="M102 8c44 0 52 48 56 86 8 48-14 82-56 82s-66-30-62-76c4-44 22-92 62-92zm1 42c-30 0-44 18-44 42s16 38 44 38 44-14 44-38-14-42-44-42z" />
const bowtie = <path fill="#ef4444" strokeWidth="4" d="M103 142l-15-8v16zm0 0 15-8v16z" />
const table = <><path stroke="#c98b4a" strokeWidth="7" d="M-98 150v36M-26 150v36" /><path fill="#c98b4a" d="M-116 140H-10v10H-116z" /></>
const flask = <path fill="#e8fbf5" d="M-70 90h20M-66 92v16l-16 24c-3 5 0 8 6 8h32c6 0 9-3 6-8l-16-24V92" />
const liquid = (color: string) => <path className="liquid" fill={color} strokeWidth="4" d="M-75 124h30l6 9c2 4 0 7-5 7h-32c-5 0-7-3-5-7z" />
/** Pudełko z niebieskimi kryształami, jak siarczan miedzi. */
const crate = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`} strokeWidth="4">
    <path fill="#4fc3f7" d="M5 4L3-10l8-8 8 8v14zm24 0V-8l7-7 7 8-1 11z" /><path fill="#8fe0ff" d="M15 4l-1-18 9-10 9 10-1 18z" />
    <path fill="#d9a566" d="M0 2h48v28H0z" /><path fill="#8fe0ff" strokeWidth="3" d="M24 8l7 8-7 8-7-8z" />
  </g>
)
/** Lewa połowa paszczy muchołówki. Prawa to jej odbicie z zębami niżej o `shift`, żeby się zazębiały. */
const jaw = (shift = 0) => (
  <>
    <path fill="#5cb85c" d="M-90 104C-138 104-142 20-90 16z" />
    <path fill="#e0445e" strokeWidth="4" d="M-90 104c-18-8-18-80 0-88z" />
    {[24, 42, 60, 78].map(y => <path key={y} fill="#fffaf0" strokeWidth="3" d={`M-99 ${y + shift - 7}q14 1 25 9-13 4-25 5z`} />)}
    <circle fill="#fff" strokeWidth="4" cx="-114" cy="50" r="9" /><circle fill="#3b2a2f" stroke="none" cx="-111" cy="50" r="4" /><path d="M-126 38l20 5" />
  </>
)
const tune = (
  <g className="tune-up" strokeWidth="4">
    {[[-120, 60], [-80, 44], [-44, 66]].map(([x, y]) => <path key={x} d={`M${x} ${y}a6 5 0 1 1 0-1V${y - 26}q3 8 11 10`} />)}
  </g>
)

// x, y, szerokość i wysokość ekranów hakera. Dwa ostatnie wystają zza Koko.
const SCREENS = [
  [-280, 10, 56, 40], [-218, 2, 70, 48], [-142, 8, 52, 40], [-84, 2, 64, 46], [-14, 6, 50, 36],
  [-284, 56, 66, 46], [-212, 56, 50, 40], [-156, 54, 74, 50], [-76, 54, 58, 44],
  [-276, 108, 52, 40], [-218, 102, 56, 46], [-156, 110, 66, 38], [-84, 104, 54, 44],
  [148, 10, 56, 42], [156, 58, 48, 36],
]
const screens = SCREENS.map(([x, y, w, h], i) => (
  <g key={i}>
    <rect fill="#0b0f0c" stroke="#5a6172" strokeWidth="4" x={x} y={y} width={w} height={h} rx="4" />
    <g className="term" stroke="#39ff14" strokeWidth="3" strokeLinecap="butt">
      {Array.from({ length: Math.floor((h - 10) / 7) }, (_, n) => {
        const word = 6 + ((i * 5 + n * 7) % 11)
        return <path key={n} pathLength="1" style={{ animationDelay: `${((i * 370) % 1100) + n * 280}ms` }} d={`M${x + 7} ${y + 10 + n * 7}h${word}m4 0h${w - 22 - word - ((i + n * 3) % 4) * 5}`} />
      })}
    </g>
  </g>
))

const PIECES = {
  pawn: 'M-9 0H9L5-6C1-12 2-16 4-18a7 7 0 1 0-8 0c2 2 3 6-1 12z',
  rook: 'M-11 0h22l-4-7-1-15 4-4v-10h-6v5h-8v-5h-6v10l4 4-1 15z',
  king: 'M-11 0h22l-4-7-2-17 6-13h-22l6 13-2 17zM0-37v-11m-5 5H5',
}
const piece = (kind: keyof typeof PIECES, x: number, white: boolean, className = '') => (
  <g transform={`translate(${x} 128)`}><path className={className} fill={white ? '#fffaf0' : '#6b6478'} strokeWidth="4" d={PIECES[kind]} /></g>
)
const chessTable = (
  <>
    <path stroke="#8a5a34" strokeWidth="7" d="M-110 140v46M-26 140v46" /><path fill="#8a5a34" d="M-136 128H-6v12H-136z" />
    <path stroke="#f3e3c7" strokeWidth="6" strokeLinecap="butt" strokeDasharray="13 13" d="M-130 134H-12" />
  </>
)
const frown = <path className="brows" strokeWidth="7" d="M66 56l26 9m48-9-26 9" />

export const SCENES: Record<string, Act[]> = {
  math: [
    {
      name: 'chalk', left: REACH, look: [-6, 1],
      props: <>
        <path stroke="#c98b4a" strokeWidth="7" d="M-130 134l-10 52M-46 134l10 52" />
        <rect fill="#2f6b4f" x="-176" y="28" width="156" height="106" rx="6" />
        <g className="write" stroke="#fff" transform="translate(-8 0)">
          {['M-156 48h14l-8 9c12 0 10 17-2 16-3 0-5-1-6-3', 'M-136 44c1-6 9-5 8 0-1 4-5 6-8 9h9', 'M-120 62h12m-6-6v12', 'M-92 48l-11 17h16m-5-8v17', 'M-82 44c1-6 9-5 8 0-1 4-5 6-8 9h9', 'M-68 59h11m-11 7h11', 'M-36 48h-12l-1 10c14-4 17 15 3 15-2 0-4 0-5-2', 'M-29 44c1-6 9-5 8 0-1 4-5 6-8 9h9', 'M-120 120h48V84z'].map(d => <path key={d} pathLength="1" d={d} />)}
        </g>
      </>,
      held: <path stroke="#fff" strokeWidth="7" d="M-8 110l-12-6" />,
    },
    {
      name: 'compass', left: REACH, look: [-6, 3],
      props: <>
        <path fill="#fffefa" d="M-152 38l126 8-6 130-126-8z" />
        <circle className="drawn" stroke="#5b4bc4" cx="-90" cy="107" r="40" pathLength="1" />
        <g className="turning">
          <path stroke="#8a93a8" strokeWidth="8" d="M-90 107l20-46 20 46" />
          <path stroke="#ffc34d" strokeWidth="8" d="M-55 95l5 12" />
          <circle fill="#ef4444" cx="-70" cy="59" r="7" />
        </g>
      </>,
    },
    {
      name: 'abacus', left: REACH, look: [-6, 3],
      props: <>
        <path fill="#fff2d8" stroke="#c98b4a" strokeWidth="10" d="M-150 48H-22v132H-150z" />
        {[[78, '#ef4444'], [114, '#2f7dd1'], [150, '#11a36a']].map(([y, c]) => (
          <g key={y}><path strokeWidth="4" d={`M-144 ${y}H-28`} /><g className="beads" fill={c as string} strokeWidth="4">{[-132, -112, -92].map(x => <ellipse key={x} cx={x} cy={y} rx="9" ry="13" />)}</g></g>
        ))}
      </>,
    },
  ],
  chemistry: [
    {
      name: 'boom', time: 13000, left: REACH, look: [-6, 4], worn: coat('#ffffff'),
      props: <>{table}<g className="gone">{liquid('#5fd3b0')}{flask}{liquid('#5fd3b0')}</g><path className="drop" fill="#ef4444" strokeWidth="3" d="M-60 84c-6 9-5 14 0 14s6-5 0-14z" /></>,
      held: <g className="gone"><path strokeWidth="19" d="M-2 104l-46-20" /><path stroke="#e8fbf5" strokeWidth="10" d="M-2 104l-46-20" /><path stroke="#ef4444" strokeWidth="10" d="M-2 104l-24-10" /></g>,
      front: <>
        <g transform="translate(40 0)"><g className="blast">
          <path fill="#ff9f1c" d="M-28 6l14 34 32-26-4 40 46-4-32 32 40 20-44 10 22 40-40-14-4 44-26-34-28 32-4-42-48 12 26-36-44-16 42-14-26-38 44 10z" />
          <path fill="#ffe066" strokeWidth="4" d="M-24 40l10 24 24-10-8 26 28 14-28 10 6 28-24-12-14 24-10-26-30 6 14-24-24-16 28-8-6-26 24 12z" />
          <text x="-21" y="107" stroke="none" fill="#b3261e" fontSize="32" fontWeight="900" textAnchor="middle">BUM!</text>
        </g></g>
        <g className="smoke" fill="#b9b3bd" strokeWidth="4"><circle cx="-62" cy="116" r="17" /><circle cx="-30" cy="104" r="20" /><circle cx="78" cy="30" r="9" /><circle cx="122" cy="24" r="11" /></g>
        <g className="dust" fill="#4a4346" stroke="none">
          {[[52, 70, -46, 60], [46, 120, -58, 50], [70, 40, -40, 20], [100, 26, 4, -20], [136, 44, 40, 24], [158, 80, 40, 70], [162, 126, 34, 50], [84, 150, -50, 30], [126, 152, 44, 28]].map(([x, y, dx, dy]) => (
            <circle key={x} cx={x} cy={y} r={5 + (x % 4)} style={{ '--x': `${dx}px`, '--y': `${dy}px` } as CSSProperties} />
          ))}
        </g>
      </>,
    },
    {
      name: 'mix', left: REACH, look: [-6, 5], worn: coat('#ffffff'),
      held: <g transform="translate(42 8)">{flask}{liquid('#7cc7f2')}</g>,
      props: <>{table}<path fill="#ffc34d" d="M-98 104v28q0 8 9 8t9-8v-28z" /><path fill="#ff8fa0" d="M-68 112v20q0 8 8 8t8-8v-20z" /><g className="bubbles" fill="#d9f1ff" strokeWidth="3"><circle cx="-24" cy="84" r="6" /><circle cx="-10" cy="76" r="8" /><circle cx="-18" cy="62" r="5" /></g></>,
    },
    {
      name: 'foam', left: RAISED[0], right: RAISED[1], look: [-6, 0], worn: coat('#ffffff'),
      props: <>
        {table}
        <path className="foam" fill="#ffb3d1" d="M-76 112c-26 2-30-22-14-28-14-16 0-34 16-28 4-20 34-20 36-2 18-4 26 18 12 28 16 8 10 32-12 30z" />
        <path fill="#e8fbf5" d="M-80 104h40M-76 104v36h32v-36" />
      </>,
    },
    {
      name: 'hazmat', left: REACH, look: [-5, 4], held: <g className="load">{crate(-50, 114)}</g>,
      worn: <>{hood('#ffd21f')}<path strokeWidth="4" d="M103 136v36" /></>,
      props: <><path fill="#c98b4a" strokeWidth="4" d="M-142 178h70v9h-70z" /><g className="first">{crate(-131, 148)}</g><g className="second">{crate(-131, 118)}</g></>,
    },
  ],
  physics: [
    {
      name: 'bomb', left: REACH, look: [-6, 0],
      face: <g className="goggles"><path stroke="#5a4634" strokeWidth="9" d="M46 74h20m74 0h14" /><g className="lens" fill="#2b2f3f"><circle cx="83" cy="76" r="18" /><circle cx="123" cy="76" r="18" /></g><path stroke="#fff" strokeWidth="4" d="M74 72l8-7m32 7 8-7" /></g>,
      props: <>
        <circle className="flash" fill="#fff3b0" stroke="none" cx="-112" cy="110" r="110" />
        <g className="mushroom">
          <path fill="#f2a65a" d="M-124 186c8-22 8-46 2-70h26c-6 24-4 48 6 70z" />
          <path fill="#ff9f1c" d="M-152 118c-20-4-18-30 0-32-2-22 24-32 38-18 16-14 42-2 40 18 20 4 18 28 0 32-12 8-24 2-38 2s-28 6-40-2z" />
          <path stroke="#ffe066" d="M-138 100q8-12 18-4m14-14q10-10 18 2" />
          <path fill="#ffd9a0" d="M-160 188c-4-14 14-20 22-12 8-10 24-8 28 0 8-8 24-8 28 2 10-6 22 0 18 10z" />
        </g>
        <rect className="button" fill="#ef4444" x="-34" y="138" width="26" height="22" rx="6" />
        <rect fill="#8a93a8" x="-46" y="152" width="50" height="36" rx="5" />
        <path stroke="#ffc34d" d="M-34 176l10-12m4 12 10-12" />
      </>,
    },
    {
      name: 'cradle', look: [-6, 4],
      props: <>
        <g stroke="#8a93a8" strokeWidth="3">
          {[-129, -107, -85, -63, -41].map((x, i) => <g key={x} className={`ball b${i}`}><path d={`M${x} 72v66`} /><circle fill="#c9d3e6" stroke="#3b2a2f" strokeWidth="4" cx={x} cy="148" r="11" /></g>)}
        </g>
        <path fill="#c98b4a" d="M-156 62h142v10H-156zM-156 178h142v10H-156z" />
        <path stroke="#c98b4a" strokeWidth="8" d="M-150 72v106M-20 72v106" />
      </>,
    },
    {
      name: 'magnet', left: REACH, look: [-6, 4],
      held: <g transform="translate(-4 0)"><path fill="#ef4444" d="M0 88h-32v16h28c10 0 10 14 0 14h-28v16H0c30 0 30-46 0-46z" /><path fill="#dfe5ef" d="M-32 88h12v16h-12zm0 30h12v16h-12z" /></g>,
      props: <g className="iron" fill="#a9b4c8" strokeWidth="4">
        <path d="M-60 88h10v16h-10zm0 5h-24v6h24" />
        <path d="M-52 112l9 6v10l-9 6-9-6v-10z" />
        <path d="M-74 120h-8v16h8zm0 5h14v6h-14" />
      </g>,
    },
  ],
  music: [
    {
      name: 'conduct', left: RAISED[0], right: RAISED[1], look: [-4, 2], worn: <>{coat('#3d4163', '#fff')}{bowtie}</>,
      held: <path stroke="#f3e3c7" strokeWidth="6" d="M24 64L-12 22" />,
      props: <>{tune}<path strokeWidth="7" stroke="#8a93a8" d="M-80 130v54m-22 4 22-10 22 10" /><path fill="#fffefa" d="M-126 92l46 8 46-8v38l-46 8-46-8z" /><path strokeWidth="3" d="M-80 100v38M-116 104l26 5m-26 7 26 5m20-12 26-5m-26 17 26-5" /></>,
    },
    {
      name: 'guitar', left: 'M52 98C32 98 18 106 12 120c14 10 34 8 48-6z', right: 'M154 100c16 20 4 44-28 48-6-16 6-38 28-48z',
      worn: <g className="guitar"><path stroke="#3b2a2f" strokeWidth="17" d="M88 142L2 110" /><path stroke="#8a5a34" strokeWidth="8" d="M88 142L2 110" /><path fill="#ef4444" d="M4 98l-22-6-6 18 22 8z" /><path fill="#ef4444" d="M80 124c10-8 20 0 28-4 26-12 46 14 34 34-10 20-34 20-44 8-8-6-18-2-24-12-4-10-2-20 6-26z" /><circle fill="#3b2a2f" cx="106" cy="145" r="7" /></g>,
      face: <g fill="#23263a"><path d="M66 66h32q2 24-15 24T66 66zm42 0h32q0 24-17 24t-15-24zM98 70h10" /><path stroke="#fff" strokeWidth="4" d="M75 73l6 6m36-6 6 6" /></g>,
      props: tune,
    },
    {
      name: 'piano', left: REACH, look: [-6, 5], worn: bowtie,
      props: <>{tune}<path fill="#8a5a34" d="M-140 80H-28v108H-140z" /><path fill="#c98b4a" d="M-146 72H-22v10H-146z" /><path fill="#fffefa" d="M-146 126H-6v16H-146z" /><path strokeWidth="3" d="M-128 126v16m18-16v16m18-16v16m18-16v16m18-16v16m18-16v16" /><path strokeWidth="7" strokeLinecap="butt" d="M-119 126v8m18-8v8m36-8v8m18-8v8" /></>,
    },
  ],
  chess: [
    {
      name: 'ponder', left: CHEEK, right: 'M156 124c14-14 10-36-8-42-12 10-10 30 0 44z', look: [-5, 5], worn: coat('#3d4163', '#d9f1ff'), face: frown,
      props: <>{chessTable}{piece('rook', -118, false)}{piece('king', -90, false)}{piece('pawn', -62, true)}{piece('king', -30, true)}</>,
    },
    {
      name: 'move', left: REACH, look: [-6, 5], worn: coat('#3d4163', '#d9f1ff'), face: frown,
      held: <path className="carried" fill="#fffaf0" strokeWidth="4" d={PIECES.rook} transform="translate(-14 126)" />,
      props: <>{chessTable}<g className="hop">{piece('king', -120, false)}{piece('pawn', -94, false)}</g>{piece('rook', -20, true, 'placed')}<g><path fill="#c98b4a" d="M-74 100h36v28h-36z" /><circle fill="#fff" strokeWidth="3" cx="-56" cy="114" r="9" /><path className="hand" strokeWidth="3" d="M-56 114v-7" /></g></>,
    },
    {
      name: 'mate', look: [-6, 4], worn: coat('#3d4163', '#d9f1ff'), face: <path className="brows" strokeWidth="7" d="M68 54l24-4m46 12-24-2" />,
      props: <>{chessTable}<g className="fallen">{piece('king', -92, false)}</g><g className="attack">{piece('rook', -68, true)}</g>{piece('pawn', -22, true)}</>,
    },
  ],
  biology: [
    {
      name: 'flytrap', left: REACH, look: [-6, 2],
      held: <g className="can" transform="translate(-4 0)"><path fill="#7cc7f2" d="M-24 100l-24-14m-8 6 12-14" /><path fill="#2f7dd1" d="M-26 94H8v32h-34z" /><path d="M-18 92c0-16 20-16 20 0" /></g>,
      front: <>
        <g className="flytrap">
          <path stroke="#2e8b57" strokeWidth="10" d="M-90 160v-58" />
          <path fill="#5cb85c" strokeWidth="4" d="M-90 150c-26 4-34-10-32-18 16-2 30 4 32 18zm0-6c22 0 28-12 26-20-14 0-24 6-26 20z" />
          <g className="jaw-left">{jaw()}</g>
          <g className="jaw-right"><g transform="matrix(-1 0 0 1 -180 0)" style={{ transformBox: 'view-box' }}>{jaw(9)}</g></g>
        </g>
        <path fill="#d9743a" d="M-112 156h44v10h-44zm5 10h34l-5 22h-24z" />
        <g className="rain" fill="#7cc7f2" strokeWidth="2">{[-84, -74, -64].map(x => <path key={x} d={`M${x} 92c-5 8-4 12 0 12s5-4 0-12z`} />)}</g>
        <g className="feathers" fill="#fffaf0" strokeWidth="3"><path d="M-84 20q14-16 26-8-8 14-26 8z" /><path d="M-100 16q-14-14-24-4 8 12 24 4z" /></g>
      </>,
    },
    {
      name: 'microscope', left: REACH, look: [-6, 5], worn: coat('#ffffff'),
      props: <>
        {table}
        <path strokeWidth="8" stroke="#8a93a8" d="M-34 104c18 14 8 30-8 34" />
        <path fill="#8a93a8" d="M-80 130h50v10h-50z" />
        <path strokeWidth="22" d="M-26 84l-26 32" /><path stroke="#dfe5ef" strokeWidth="12" d="M-26 84l-26 32" />
        <circle fill="#d9f1ff" cx="-122" cy="62" r="40" /><path d="M-86 92l14 16" strokeWidth="4" />
        <g className="amoeba"><path fill="#a6dd8b" strokeWidth="4" d="M-140 58c-4-18 16-18 20-10 10-10 26 2 18 12 8 12-6 24-16 16-10 10-28 2-22-18z" /><circle fill="#5b4bc4" strokeWidth="3" cx="-120" cy="62" r="6" /></g>
      </>,
    },
    {
      name: 'butterfly', look: [0, 6],
      props: <><path stroke="#5cb85c" d="M-150 188q-2-20-12-28m12 28q2-24 12-32m30 32v-34m60 34q-2-20-12-28m12 28q2-24 12-32" /><g fill="#ffc34d" strokeWidth="4"><circle cx="-116" cy="146" r="8" /><circle cx="-100" cy="146" r="8" /><circle cx="-108" cy="138" r="8" /><circle cx="-108" cy="153" r="8" /></g></>,
      front: <g className="flying" strokeWidth="4"><path className="flutter" fill="#ff8fc0" d="M103 88c-6-22-30-22-26-6 2 8 12 10 26 6zm0 0c6-22 30-22 26-6-2 8-12 10-26 6zm0 0c-18 0-20 14-10 14 6 0 10-6 10-14zm0 0c18 0 20 14 10 14-6 0-10-6-10-14z" /><path d="M103 82v16" /></g>,
    },
  ],
  conservation: [
    {
      name: 'birding', left: 'M56 104C44 88 48 72 66 70c10 14 8 32-4 42z', right: 'M150 104c12-16 8-32-10-34-10 14-8 32 4 42z', look: [-4, 0],
      worn: <path fill="#7a8f4a" d="M46 122c32 16 78 16 110 0 2 32-18 50-54 50s-58-18-56-50z" />,
      face: <g className="binoculars"><path fill="#4b5563" d="M62 60h34v34H62zm48 0h34v34h-34zM96 70h14v12H96z" /><circle fill="#9fd8f5" strokeWidth="4" cx="79" cy="77" r="11" /><circle fill="#9fd8f5" strokeWidth="4" cx="127" cy="77" r="11" /></g>,
      props: <>
        <path stroke="#8a5a34" strokeWidth="14" d="M-118 188V104m0 34 34-24" />
        <path stroke="#c98b4a" strokeWidth="6" d="M-156 100l76-4m-70 12 64-14m-60 0 54 14" />
        <g className="eagle"><path fill="#8a5a34" d="M-142 92c-6-28 10-44 28-42 18 2 26 22 18 42-14 6-32 6-46 0z" /><path fill="#fffaf0" d="M-128 54c-2-20 24-26 30-8 2 8-2 14-8 16-8 2-18 0-22-8z" /><path fill="#ffc34d" strokeWidth="4" d="M-98 44l16 6-16 6z" /><circle fill="#3b2a2f" stroke="none" cx="-108" cy="44" r="3" /></g>
      </>,
    },
    {
      name: 'soil', left: REACH, look: [-6, 5], worn: <path fill="#7a8f4a" d="M46 122c32 16 78 16 110 0 2 32-18 50-54 50s-58-18-56-50z" />,
      held: <g transform="translate(-4 0)"><path stroke="#c98b4a" strokeWidth="8" d="M6 76l-20 66" /><path fill="#8a93a8" d="M-26 138l22 7-8 30c-14 2-22-6-22-16z" /></g>,
      props: <>
        <path stroke="#5cb85c" d="M-150 72q-2-14-10-20m10 20q2-16 10-22m40 22q-2-14-10-20m10 20q2-16 10-22" />
        <path fill="#5a4634" d="M-164 72h108v26h-108z" /><path fill="#d8cfc4" d="M-164 98h108v24h-108z" /><path fill="#b5651d" d="M-164 122h108v28h-108z" /><path fill="#ecd9a0" d="M-164 150h108v38h-108z" />
        <path className="worm" stroke="#ff8fa0" strokeWidth="8" d="M-138 86q8-10 16 0t16 0" />
      </>,
    },
  ],
  // Moduł Pułapki myślenia, zob. BiasesScreen.tsx.
  biases: [
    {
      name: 'mousetrap', left: REACH, look: [-6, 5],
      props: <>
        <path fill="#c98b4a" d="M-160 168H-26v18h-134z" />
        <path stroke="#8a93a8" strokeWidth="6" d="M-148 166v-20q0-8 8-8h40" />
        <circle stroke="#8a93a8" strokeWidth="5" cx="-100" cy="160" r="9" />
        <path fill="#ffc34d" d="M-82 166l12-28 34 18v10z" /><g fill="#fff2d8" strokeWidth="3"><circle cx="-64" cy="156" r="4" /><circle cx="-48" cy="160" r="3" /></g>
        <path fill="#fffefa" d="M-152 56h92v42h-92z" /><path strokeWidth="6" stroke="#8a5a34" d="M-106 98v40" />
        <text x="-106" y="85" stroke="none" fill="#b3261e" fontSize="22" fontWeight="900" textAnchor="middle">GRATIS</text>
      </>,
    },
    {
      name: 'mirror', left: CHEEK, look: [-6, 0],
      props: <>
        <path stroke="#c98b4a" strokeWidth="8" d="M-126 168l-12 20m72-20 12 20" />
        <ellipse fill="#d9f1ff" stroke="#c98b4a" strokeWidth="10" cx="-96" cy="96" rx="58" ry="78" />
        <path fill="#fffaf0" d="M-138 138c0-44 14-64 42-64s42 20 42 64c-16 24-66 24-84 0z" />
        <path fill="#ffc34d" strokeWidth="4" d="M-122 72l-6-34 18 14 14-22 14 22 18-14-6 34z" />
        <g fill="#3b2a2f" stroke="none"><circle cx="-110" cy="102" r="5" /><circle cx="-82" cy="102" r="5" /></g>
        <path fill="#ff9f1c" strokeWidth="4" d="M-104 112h16l-8 12z" />
        <path stroke="#fff" strokeWidth="5" d="M-136 70q4-16 14-26" />
      </>,
    },
  ],
  informatics: [
    {
      name: 'code', left: REACH, look: [-6, 4],
      props: <>
        {table}
        <path fill="#23263a" d="M-116 60h86v68h-86z" /><path fill="#8a93a8" d="M-122 128h108v12h-108z" />
        <g className="write" strokeWidth="6">{[['#7cc7f2', 'M-106 74h30'], ['#ffc34d', 'M-96 86h44'], ['#ff8fc0', 'M-96 98h24'], ['#5fd3b0', 'M-86 110h36']].map(([c, d]) => <path key={d} stroke={c} d={d} pathLength="1" />)}</g>
      </>,
    },
    {
      name: 'duck', left: REACH, look: [-6, 5],
      props: <>
        {table}
        <g className="rubber"><path fill="#ffe066" d="M-92 116c0 16 8 24 26 24s26-10 24-26c-8 6-16 4-20-2 6-20-26-24-28-4 0 4 0 6-2 8z" /><path fill="#ff9f1c" d="M-90 102l-14 4 12 6z" /><circle fill="#3b2a2f" stroke="none" cx="-78" cy="102" r="3.500" /></g>
        <g className="talk"><path fill="#fffefa" d="M-60 30h62q10 0 10 10v18q0 10-10 10l8 14-22-14h-48q-10 0-10-10V40q0-10 10-10z" /><path stroke="#5b4bc4" d="M-46 42l-8 8 8 8m32-16 8 8-8 8m-12-18-8 20" /></g>
      </>,
      front: <g className="bulb"><path fill="#ffe066" d="M168 46c-18-12-10-36 8-36s26 24 8 36z" /><path fill="#8a93a8" d="M168 46h16v10h-16z" /></g>,
    },
    {
      name: 'hacker', left: REACH, look: [-6, 2],
      worn: <>{hood('#30323f')}<path stroke="#c9d3e6" strokeWidth="4" d="M88 134v18m30-18v18" /></>,
      face: <g strokeWidth="4">
        <path fill="#fffaf0" d="M62 62q41-18 82 0 6 40-14 62-12 13-27 14-15-1-27-14-20-22-14-62z" />
        <g fill="#ffb3a7" stroke="none"><circle cx="74" cy="98" r="7" /><circle cx="132" cy="98" r="7" /></g>
        <path d="M70 67q12-10 24-1m18 0q12-9 24 1" />
        <path fill="#3b2a2f" d="M71 81q12-12 24 0-12 5-24 0zm40 0q12-12 24 0-12 5-24 0z" />
        <path fill="#3b2a2f" strokeWidth="2" d="M103 113c-10-4-18 2-22 5-6 2-10-2-11-8-3 14 8 20 18 16 7-3 11-7 15-13zm0 0c10-4 18 2 22 5 6 2 10-2 11-8 3 14-8 20-18 16-7-3-11-7-15-13zM99 124h8l-4 14z" />
      </g>,
      props: <>{screens}<path stroke="#8a93a8" strokeWidth="7" d="M-270 158v28M-40 158v28" /><path fill="#8a93a8" d="M-290 149H-8v9H-290z" /><path fill="#c9d3e6" strokeWidth="4" d="M-60 139H-4l4 10h-64z" /></>,
    },
    {
      name: 'robot', left: RAISED[0], right: RAISED[1], look: [-6, 2],
      props: <g className="robot">
        <path strokeWidth="8" stroke="#8a93a8" d="M-94 164v22m-8 0h12m22-22v22m-6 0h12" />
        <path className="r-left" fill="#8a93a8" d="M-116 124l-24-26 10-8 22 20z" /><path className="r-right" fill="#8a93a8" d="M-46 124l24-26-10-8-22 20z" />
        <path fill="#c9d3e6" d="M-118 74h74v90h-74z" /><path d="M-81 74V54" /><circle className="led" fill="#ef4444" cx="-81" cy="48" r="7" />
        <path fill="#23263a" d="M-108 86h54v24h-54z" /><g className="led" fill="#5fd3b0" stroke="none"><circle cx="-94" cy="98" r="6" /><circle cx="-68" cy="98" r="6" /></g>
        <path fill="#ffc34d" d="M-91 118h20l-10 14z" /><path stroke="#8a93a8" d="M-104 146h46" />
      </g>,
    },
  ],
}

const PLAY = 9000 // tyle co --t w scene.css, tak samo `time` scenki
const REST = 5000
let last = ''

function pick(subject: string) {
  const all = SCENES[subject] ?? []
  const fresh = all.filter(a => a.name !== last)
  const act = fresh[Math.floor(Math.random() * fresh.length)]
  last = act?.name ?? ''
  return act
}

/** Koko zajęta przedmiotem: losowa scenka, chwila spokoju, następna. Przy ograniczonym ruchu zostaje jeden rysunek na zadanie. */
export default function Scene({ subject }: { subject: string }) {
  const [act, setAct] = useState<Act | undefined>(() => pick(subject))
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setAct(act ? undefined : pick(subject)), act ? act.time ?? PLAY : REST)
    return () => clearTimeout(timer)
  }, [act, subject])
  return act ? <Koko key={act.name} act={act} /> : <Koko mood="think" />
}
