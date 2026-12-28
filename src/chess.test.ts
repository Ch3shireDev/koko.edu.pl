import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { narrate } from './narrate'
import { loadAll, puzzle, subjects } from './content'

await loadAll()
const topics = subjects.find(s => s.id === 'chess')!.topics

test('końcówki: każda pozycja jest poprawna, a rozwiązanie składa się z dozwolonych ruchów', { timeout: 30_000 }, () => {
  const puzzles = topics.flatMap(t => t.puzzles!)
  expect(new Set(puzzles.map(p => p.fen)).size).toBe(puzzles.length)
  for (const p of puzzles) {
    const q = puzzle(p)
    const game = new Chess(p.fen)
    expect(q.question.startsWith(game.turn() === 'w' ? 'Białe' : 'Czarne'), p.id).toBe(true)
    expect(q.moves!.length % 2, `${p.id}: ostatni ruch należy do ucznia`).toBe(1)
    const play = (g: Chess, m: string) => g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }) // rzuca błąd przy złym ruchu
    q.moves!.forEach((m, i) => {
      if (i % 2 === 0) {
        // Każdy możliwy zły ruch ma odpowiedź przeciwnika i skutek.
        const replies = new Map(p.replies[i / 2].split(' ').map(r => [r.split('=')[0], r.split('=').slice(1)]))
        for (const { lan } of game.moves({ verbose: true })) {
          const after = new Chess(game.fen())
          play(after, lan)
          if (lan === m || after.isCheckmate()) continue
          const [reply, result] = replies.get(lan) ?? []
          expect(result, `${p.id} ${lan}`).toMatch(/^[ldax]$/)
          if (reply) for (const r of reply.split(',')) play(after, r)
          else expect(after.isStalemate(), `${p.id} ${lan}`).toBe(true)
          if (after.isCheckmate()) {
            expect(result, `${p.id} ${lan}`).toMatch(/[la]/)
            expect(after.turn(), `${p.id} ${lan}`).toBe(game.turn())
          }
          if (after.isStalemate() || after.isInsufficientMaterial()) expect(result, `${p.id} ${lan}`).toMatch(/[dx]/)
        }
      }
      play(game, m)
    })
    expect(game.isCheckmate(), p.id).toBe(q.question.includes('mata'))
  }
  for (const t of topics.flatMap(t => t.tasks ?? [])) if (t.board) {
    const game = new Chess(t.board)
    expect(game.isStalemate(), t.id).toBe(t.answer === 'Jest pat, czyli remis')
    if (t.question.includes('ruch')) expect(t.question.startsWith(game.turn() === 'w' ? 'Białe' : 'Czarne'), t.id).toBe(true)
  }
})

test('pokaz po błędzie opisuje ruchy zwykłymi słowami', () => {
  const text = (fen: string, line: string[], result = 'l') => narrate(fen, line, result).map(f => `${f.title}: ${f.text}`)
  expect(text('8/q7/3Q2pk/8/2p5/8/8/6K1 b - - 0 1', ['a7a1', 'g1g2', 'a1a2'])).toEqual([
    'Zobacz, co się stanie: Teraz rusza się przeciwnik…',
    'Ruch przeciwnika: Hetman przeciwnika idzie na pole a1. Szach!',
    'Twój ruch: Twój król ucieka przed szachem.',
    'Ruch przeciwnika: Hetman przeciwnika idzie na pole a2. Szach!',
    'Przeciwnik wygrywa: Przeciwnik ma hetmana i 2 piony, a Ty hetmana.',
  ])
  const mate = narrate('6K1/q7/3Q2pk/8/2p5/8/8/8 b - - 0 1', ['a7g7'], 'l')
  expect(mate[1].text).toBe('Hetman przeciwnika idzie na pole g7. Mat! Król nie ma dokąd uciec.')
  expect(mate[1].arrows).toEqual([['g7', 'g8']])
  expect(mate[1].danger.sort()).toEqual(['f7', 'f8', 'g7', 'g8', 'h7', 'h8'])
  expect(text('4k3/8/8/3r4/8/8/1P6/4K3 b - - 0 1', ['d5b5'])[1]).toBe('Ruch przeciwnika: Wieża przeciwnika idzie na pole b5. Atakuje Twojego piona.')
})
