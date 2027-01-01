import type { Figure, Point, Shape } from './figure'
import { smooth, trace } from './figure'

const WIDTH = 300
const FONT = 15

/** Rysunek do zadania z opisu w yml. Kolory bierze z motywu, a podpisy mają obwódkę tła, więc linie ich nie przecinają. */
export function FigureView({ figure }: { figure: Figure }) {
  const { alt, box, ratio, axes, step: [dx, dy] = [1, 1], draw } = figure
  const [x0, y0, x1, y1] = box
  const sx = WIDTH / (x1 - x0)
  const sy = ratio ? (WIDTH * ratio) / (y1 - y0) : sx
  const height = (y1 - y0) * sy
  const at = ([x, y]: Point): Point => [(x - x0) * sx, height - (y - y0) * sy]
  const path = (points: Point[]) => points.map(p => at(p).map(n => n.toFixed(1)).join()).join(' ')
  const bars = draw.some(s => 'bars' in s)
  const ticks = (from: number, to: number, by: number) => {
    if (!by) return []
    const first = Math.ceil(from / by)
    return Array.from({ length: Math.floor(to / by) - first + 1 }, (_, i) => +((first + i) * by).toFixed(6))
  }
  const [ox, oy] = at([Math.min(Math.max(0, x0), x1), Math.min(Math.max(0, y0), y1)])
  // Nazwa osi x stoi pod liczbami, żeby nie zasłaniać wykresu.
  const show = (n: number) => String(n).replace('.', ',').replace('-', '−')
  const long = ticks(y0, y1, dy).some(y => show(y).length > 3) // np. −160
  const pad = { left: axes ? (long ? 42 : 34) : 16, right: 16, top: axes ? 26 : 16, bottom: !axes ? 16 : axes[0] && height - oy < 20 ? 42 : 26 }

  const shape = (s: Shape, i: number) => {
    const look = [s.tone, s.dash && 'dash'].filter(Boolean).join(' ')
    if ('line' in s) {
      const end = s.line.slice(-2).map(at)
      const turn = (Math.atan2(end[1][1] - end[0][1], end[1][0] - end[0][0]) * 180) / Math.PI
      return (
        <g key={i} className={look}>
          <polyline points={path(s.line)} />
          {s.arrow && <path className="solid" d="M0 0l-11-5v10z" transform={`translate(${end[1]}) rotate(${turn})`} />}
        </g>
      )
    }
    if ('curve' in s) {
      const [start, ...rest] = smooth(s.curve)
      return <g key={i} className={look}><path d={`M${path([start])}C${path(rest)}`} /></g>
    }
    if ('area' in s) return <polygon key={i} className={`filled ${look}`} points={path(s.area)} />
    if ('circle' in s) {
      const [x, y, r] = s.circle
      const [cx, cy] = at([x, y])
      return <ellipse key={i} className={s.fill ? `filled ${look}` : look} cx={cx} cy={cy} rx={r * sx} ry={r * sy} />
    }
    if ('text' in s) return <text key={i} className={look} x={at(s.text)[0]} y={at(s.text)[1]}>{s.is}</text>
    if ('dot' in s) {
      const [x, y] = at(s.dot)
      return <g key={i} className={look}><circle className="solid" cx={x} cy={y} r="4.5" />{s.is && <text x={x} y={y - 15}>{s.is}</text>}</g>
    }
    if ('plot' in s) return <g key={i} className={look || 'accent'}>{trace(s.plot, box).map((p, j) => <polyline key={j} points={path(p)} />)}</g>
    if ('bars' in s)
      return Object.entries(s.bars).map(([label, value], j) => {
        const [x, y] = at([x0 + j + 0.2, value])
        return <g key={label}><rect className={`filled ${look}`} x={x} y={y} width={0.6 * sx} height={height - y} /><text x={x + 0.3 * sx} y={height + 15}>{label}</text></g>
      })
    const [a, v, b] = s.angle.map(at)
    const ray = (p: Point) => Math.atan2(p[1] - v[1], p[0] - v[0])
    const from = ray(a)
    let sweep = ray(b) - from
    if (sweep > Math.PI) sweep -= 2 * Math.PI
    if (sweep < -Math.PI) sweep += 2 * Math.PI
    const on = (t: number, r: number) => `${(v[0] + r * Math.cos(t)).toFixed(1)} ${(v[1] + r * Math.sin(t)).toFixed(1)}`
    const right = Math.abs(Math.abs(sweep) - Math.PI / 2) < 0.01
    const middle = from + sweep / 2
    const far = Math.abs(sweep) < 1 ? 52 : 38 // w wąskim kącie podpis potrzebuje więcej miejsca
    return (
      <g key={i} className={look || 'accent'}>
        <path d={right && !s.is ? `M${on(from, 14)}L${on(middle, 14 * Math.SQRT2)}L${on(from + sweep, 14)}` : `M${on(from, 24)}A24 24 0 0 ${sweep > 0 ? 1 : 0} ${on(from + sweep, 24)}`} />
        {s.is && <text x={v[0] + far * Math.cos(middle)} y={v[1] + far * Math.sin(middle)}>{s.is}</text>}
      </g>
    )
  }

  return (
    <svg className="figure" role="img" aria-label={alt} fontSize={FONT}
      viewBox={`${-pad.left} ${-pad.top} ${WIDTH + pad.left + pad.right} ${height + pad.top + pad.bottom}`}>
      {axes && (
        <>
          <g className="grid">
            {!bars && ticks(x0, x1, dx).map(x => <polyline key={`x${x}`} points={path([[x, y0], [x, y1]])} />)}
            {ticks(y0, y1, dy).map(y => <polyline key={`y${y}`} points={path([[x0, y], [x1, y]])} />)}
          </g>
          <path d={`M0 ${oy}H${WIDTH + 8}M${ox} ${height}V-8`} />
          {!bars && <path className="solid" d={`M${WIDTH + 14} ${oy}l-10-5v10z`} />}
          <path className="solid" d={`M${ox} -14l-5 10h10z`} />
          <text className="start" x={ox + 10} y="-14">{axes[1]}</text>
          <text className="end" x={WIDTH + 12} y={oy + (dx ? 30 : 14)}>{axes[0]}</text>
        </>
      )}
      {draw.map(shape)}
      {/* Liczby na wierzchu, żeby wykres ich nie przekreślał. */}
      {axes && (
        <g className="ticks">
          {!bars && ticks(x0, x1, dx).filter(x => x !== 0).map(x => <text key={x} x={at([x, 0])[0]} y={oy + 13}>{show(x)}</text>)}
          {ticks(y0, y1, dy).filter(y => y !== 0).map(y => <text key={y} x={ox - 7} y={at([0, y])[1]} className="end">{show(y)}</text>)}
        </g>
      )}
    </svg>
  )
}
