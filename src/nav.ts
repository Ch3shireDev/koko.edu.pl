import type { MouseEvent } from 'react'
import { log } from './debug'

let previous = ''
globalThis.addEventListener?.('hashchange', e => {
  previous = new URL(e.oldURL).hash
  log('przejście', { z: previous, do: location.hash })
})

/** Wyjście z lekcji. Zakończona lekcja znika z historii, więc „Wstecz” nie uruchomi jej od nowa. */
export const leaveTo = (href: string) => (e: MouseEvent) => {
  e.preventDefault()
  if (previous === href) history.back()
  else location.replace(href)
}
