/** Długość tekstu widoczna na ekranie, bez składni LaTeX. */
export const visibleLength = (text: string) =>
  text.replace(/\\(pi|sqrt|cdot|rightarrow)/g, '*').replace(/\\[a-z]+|\\,|[${}^_\\]/g, '').trim().length
