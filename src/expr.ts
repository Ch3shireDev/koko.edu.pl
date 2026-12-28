/** Liczy wyrażenie z yml: liczby, zmienne, + - * /, nawiasy oraz sin i sqrt do wykresów. */
export function evaluate(expr: string, vars: Record<string, number | string>): number {
  const tokens = expr.match(/\d+(\.\d+)?|\w+|\S/g) ?? []
  let i = 0
  const sum = (): number => {
    let v = product()
    while (tokens[i] === '+' || tokens[i] === '-') v = tokens[i++] === '+' ? v + product() : v - product()
    return v
  }
  const product = (): number => {
    let v = atom()
    while (tokens[i] === '*' || tokens[i] === '/') v = tokens[i++] === '*' ? v * atom() : v / atom()
    return v
  }
  const atom = (): number => {
    const t = tokens[i++]
    if (t === '-') return -atom()
    if (t === 'sin' || t === 'sqrt') return Math[t](atom())
    if (t === '(') {
      const v = sum()
      if (tokens[i++] !== ')') throw new Error(`Brak nawiasu: ${expr}`)
      return v
    }
    const v = Number(t in vars ? vars[t] : t)
    if (Number.isNaN(v)) throw new Error(`Nieznany symbol „${t}”: ${expr}`)
    return v
  }
  const result = sum()
  if (i < tokens.length) throw new Error(`Błędne wyrażenie: ${expr}`)
  return result
}
