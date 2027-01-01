import { expect, test } from 'vitest'
import { subjects } from './content'
import { SCENES } from './Scene'

test('każdy przedmiot ma co najmniej dwie własne scenki Koko', () => {
  for (const id of [...subjects.map(s => s.id), 'biases']) expect(new Set(SCENES[id]?.map(a => a.name)).size, id).toBeGreaterThan(1)
})
