import { evaluate } from './expr'

/** W yml współrzędna generatora może być wyrażeniem, np. `a + 1`. Do pokazania trafiają już same liczby. */
export type Point = [x: number, y: number]
export type Shape = { tone?: 'accent' | 'muted'; dash?: boolean } & (
  | { line: Point[]; arrow?: boolean }
  | { curve: Point[] }
  | { area: Point[] }
  | { circle: [x: number, y: number, r: number]; fill?: boolean }
  | { angle: [Point, Point, Point]; is?: string }
  | { text: Point; is: string }
  | { dot: Point; is?: string }
  | { plot: string }
  | { bars: Record<string, number> }
)
export type Figure = {
  /** Opis dla osób, które nie widzą rysunku. */
  alt: string
  box: [x0: number, y0: number, x1: number, y1: number]
  /** Wysokość do szerokości. Bez niej jednostka na obu osiach jest równa. */
  ratio?: number
  axes?: [x: string, y: string]
  /** Co ile kreska z liczbą. 0 to oś bez liczb. */
  step?: [x: number, y: number]
  draw: Shape[]
}

const TEXTS = ['alt', 'is', 'plot', 'axes', 'tone']

/** Wstawia wylosowane liczby: w tekstach zamienia <a>, a resztę liczy. */
export function resolve(figure: Figure, vars: Record<string, number | string>, fill: (text: string) => string): Figure {
  const walk = (v: unknown, key: string): unknown =>
    Array.isArray(v) ? v.map(x => walk(x, key))
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]))
        : typeof v !== 'string' ? v
          : TEXTS.includes(key) ? fill(v) : evaluate(v, vars)
  return walk(figure, '') as Figure
}

/** Wykres funkcji jako kawałki linii: przerywa się tam, gdzie wychodzi poza rysunek. */
export function trace(expr: string, [x0, y0, x1, y1]: Figure['box'], samples = 240): Point[][] {
  const parts: Point[][] = [[]]
  for (let i = 0; i <= samples; i++) {
    const x = x0 + ((x1 - x0) * i) / samples
    const y = evaluate(expr, { x })
    if (y >= y0 && y <= y1) parts.at(-1)!.push([x, y])
    else if (parts.at(-1)!.length) parts.push([])
  }
  return parts.filter(p => p.length > 1)
}

/**
 * Gładka krzywa przez punkty: początek, a potem trójki punktów krzywej Béziera (dwa sterujące i koniec).
 * Nachylenia według Steffena (1990): krzywa nie wychodzi ponad szczyt ani poniżej płaskiego odcinka.
 */
export function smooth(points: Point[]): Point[] {
  const h = points.slice(1).map(([x], i) => x - points[i][0])
  const s = points.slice(1).map(([, y], i) => (y - points[i][1]) / h[i])
  const last = s.length
  const m = points.map((_, i) => i === 0 || i === last ? 0
    : (Math.sign(s[i - 1]) + Math.sign(s[i])) * Math.min(Math.abs(s[i - 1]), Math.abs(s[i]), Math.abs(s[i - 1] * h[i] + s[i] * h[i - 1]) / (h[i - 1] + h[i]) / 2))
  m[0] = last > 1 ? (3 * s[0] - m[1]) / 2 : s[0]
  m[last] = last > 1 ? (3 * s[last - 1] - m[last - 1]) / 2 : s[0]
  return points.flatMap(([x, y], i): Point[] => {
    if (!i) return [[x, y]]
    const [x0, y0] = points[i - 1]
    const d = h[i - 1] / 3
    return [[x0 + d, y0 + m[i - 1] * d], [x - d, y - m[i] * d], [x, y]]
  })
}

/** Błąd w opisie rysunku albo nic. Używany w testach. */
export function flaw({ alt, box, axes, step, draw }: Figure): string | undefined {
  const [x0, y0, x1, y1] = box
  if (!alt || alt.length < 15) return 'za krótki opis alt'
  if (!(x1 > x0 && y1 > y0)) return 'zły box'
  const [dx, dy] = step ?? [1, 1]
  if (axes && ((dx && (x1 - x0) / dx > 12) || (dy && (y1 - y0) / dy > 12))) return 'za gęsta siatka, zmień step'
  const inside = ([x, y]: number[]) => x >= x0 && x <= x1 && y >= y0 && y <= y1
  for (const s of draw) {
    const points = 'line' in s ? s.line : 'curve' in s ? s.curve : 'area' in s ? s.area : 'angle' in s ? s.angle : 'text' in s ? [s.text] : 'dot' in s ? [s.dot]
      : 'circle' in s ? [[s.circle[0] - s.circle[2], s.circle[1] - s.circle[2]], [s.circle[0] + s.circle[2], s.circle[1] + s.circle[2]]]
        : 'bars' in s ? Object.values(s.bars).map((v, i) => [x0 + i + 1, v]) : []
    if (!points.every(inside)) return `poza ramką: ${JSON.stringify(s)}`
    if ('curve' in s && (s.curve.length < 3 || s.curve.some(([x], i) => i && x <= s.curve[i - 1][0]))) return `curve: co najmniej 3 punkty, x musi rosnąć: ${JSON.stringify(s)}`
    if ('plot' in s && !trace(s.plot, box).length) return `pusty wykres: ${s.plot}`
    if ('is' in s && s.is !== undefined && (typeof s.is !== 'string' || !s.is || /[$\\]|<\w+>/.test(s.is))) return `podpis bez wzorów: ${s.is}`
  }
}
