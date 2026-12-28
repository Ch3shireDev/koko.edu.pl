import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'

/** Jeden kadr pokazu po złym ruchu: opis słowami, strzałki ataku i pola, na które król nie może uciec. */
export type Frame = { title: string; text: string; arrows: [string, string][]; danger: string[] }

const NAMES: Record<PieceSymbol, [kto: string, kogo: string, kilka: string, wiele: string]> = {
  p: ['pion', 'piona', 'piony', 'pionów'], n: ['skoczek', 'skoczka', 'skoczki', 'skoczków'], b: ['goniec', 'gońca', 'gońce', 'gońców'],
  r: ['wieża', 'wieżę', 'wieże', 'wież'], q: ['hetman', 'hetmana', 'hetmany', 'hetmanów'], k: ['król', 'króla', '', ''],
}
const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
const your = (p: PieceSymbol) => `${p === 'r' ? 'Twoją' : 'Twojego'} ${NAMES[p][1]}`
const list = (words: string[]) => words.length < 2 ? words.join() : `${words.slice(0, -1).join(', ')} i ${words.at(-1)}`

const pieces = (chess: Chess, color: Color) => chess.board().flat().filter(p => p?.color === color).map(p => p!)
const kingOf = (chess: Chess, color: Color) => pieces(chess, color).find(p => p.type === 'k')!.square
/** Pola obok króla, na których nie stoi jego własna bierka. */
const around = (chess: Chess, king: Square) => [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => String.fromCharCode(king.charCodeAt(0) + x) + (+king[1] + y)))
  .filter(s => /^[a-h][1-8]$/.test(s) && s !== king && chess.get(s as Square)?.color !== chess.get(king)!.color)

/** Bierki ucznia, które przeciwnik może zaraz zbić z zyskiem. */
const threatened = (chess: Chess, by: Move) => pieces(chess, by.color === 'w' ? 'b' : 'w').filter(p =>
  p.type !== 'k' && chess.attackers(p.square, by.color).includes(by.to)
  && (!chess.attackers(p.square, p.color).length || VALUE[p.type] > VALUE[by.promotion ?? by.piece]))

function ply(chess: Chess, m: Move, me: Color): Frame {
  const mine = m.color === me
  const who = mine ? `${m.piece === 'r' ? 'Twoja' : 'Twój'} ${NAMES[m.piece][0]}` : `${capital(NAMES[m.piece][0])} przeciwnika`
  const before = new Chess(m.before)
  const left = m.color === 'w' ? 8 - +m.to[1] : +m.to[1] - 1
  const act = m.captured ? `bije ${mine ? `${NAMES[m.captured][1]} przeciwnika` : your(m.captured)}`
    : m.promotion ? 'dochodzi do końca'
    : before.inCheck() ? (m.piece === 'k' ? 'ucieka przed szachem' : 'zasłania króla')
    : before.attackers(m.from, chess.turn()).length && !chess.attackers(m.to, chess.turn()).length ? 'ucieka przed zbiciem'
    : `idzie na pole ${m.to}`
  const text = [`${who} ${act}${m.promotion ? ` i zmienia się w ${NAMES[m.promotion][1]}` : ''}.`]
  const arrows: [string, string][] = []
  let danger: string[] = []
  const king = kingOf(chess, chess.turn())
  if (chess.inCheck()) for (const a of chess.attackers(king, m.color)) arrows.push([a, king])
  if (chess.isCheckmate() || chess.isStalemate()) danger = [king, ...around(chess, king)]
  if (chess.isCheckmate()) text.push('Mat! Król nie ma dokąd uciec.')
  else if (chess.isStalemate()) text.push('Król nie jest atakowany, ale nie ma żadnego ruchu.')
  else if (chess.inCheck()) text.push('Szach!')
  if (m.piece === 'p' && !m.promotion && left <= 3 && !chess.isGameOver()) text.push(left === 1 ? 'Jeszcze jedno pole i zmieni się w hetmana.' : `Do przemiany w hetmana ma ${left} pola.`)
  if (!mine && !chess.isGameOver()) {
    const targets = threatened(chess, m)
    for (const t of targets) arrows.push([m.to, t.square])
    if (targets.length) text.push(`Atakuje ${list([...new Set(targets.map(t => your(t.type)))])}.`)
  }
  return { title: mine ? 'Twój ruch' : 'Ruch przeciwnika', text: text.join(' '), arrows, danger }
}

const army = (chess: Chess, color: Color) => ((['q', 'r', 'b', 'n', 'p'] as const).flatMap(type => {
  const n = pieces(chess, color).filter(p => p.type === type).length
  return !n ? [] : n === 1 ? NAMES[type][1] : `${n} ${NAMES[type][n < 5 ? 2 : 3]}`
}))
const worth = (chess: Chess, color: Color) => pieces(chess, color).reduce((sum, p) => sum + (p.type === 'k' ? 0 : VALUE[p.type]), 0)

/** Podsumowanie. `l` i `d` są z tablic końcówek, `a` i `x` z oceny silnika. */
function ending(chess: Chess, me: Color, result: string): [title: string, text: string] {
  const other = me === 'w' ? 'b' : 'w'
  if (chess.isCheckmate()) return ['Przeciwnik wygrywa', 'Twój król dostał mata.']
  if (chess.isStalemate()) return ['Pat, czyli remis', 'Król nie jest atakowany, ale nie ma żadnego ruchu.']
  if (chess.isInsufficientMaterial()) return ['Remis', 'Zostało za mało figur, żeby dać mata.']
  if (result === 'd') return ['Będzie remis', 'Przeciwnik potrafi się już obronić.']
  if (result === 'x') return ['Wygrana ucieka', 'Przeciwnik ma teraz szansę się obronić.']
  const more = worth(chess, other) > worth(chess, me)
  return [result === 'l' ? 'Przeciwnik wygrywa' : 'Przeciwnik ma przewagę',
    more ? `Przeciwnik ma ${list(army(chess, other))}, a Ty ${army(chess, me).length ? list(army(chess, me)) : 'tylko króla'}.` : result === 'l' ? 'Tej pozycji nie da się już obronić.' : 'Twoja pozycja jest teraz gorsza.']
}

/** Kadry pokazu: zapowiedź, każdy ruch z `line` i podsumowanie. `fen` to pozycja po złym ruchu. */
export function narrate(fen: string, line: string[], result: string): Frame[] {
  const chess = new Chess(fen)
  const me: Color = chess.turn() === 'w' ? 'b' : 'w'
  const frames: Frame[] = [{ title: 'Zobacz, co się stanie', text: 'Teraz rusza się przeciwnik…', arrows: [], danger: [] }]
  for (const uci of line) {
    const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    frames.push(ply(chess, m, me))
  }
  const [title, text] = ending(chess, me, result)
  const last = frames.at(-1)!
  const king = kingOf(chess, chess.turn())
  const stuck = chess.isStalemate() ? [king, ...around(chess, king)] : last.danger
  return [...frames, { title, text, arrows: last.arrows, danger: stuck }]
}
