// Answers that get a picture clue. Each id must have an illustration in web/src/art/pictureArt.tsx
// (a web test checks this). Only concrete, instantly recognisable things belong here.
export const PICTURE_WORDS: ReadonlySet<string> = new Set([
  'SUN', 'MOON', 'STAR', 'TREE', 'LEAF', 'FISH', 'BIRD', 'CAT', 'KEY', 'HAT',
  'BOAT', 'EGG', 'BEE', 'BELL', 'BOOK', 'CUP', 'APPLE', 'KITE', 'CAKE', 'HOUSE',
])

export function pictureFor(answer: string): string | undefined {
  return PICTURE_WORDS.has(answer) ? answer.toLowerCase() : undefined
}
