// Fills word slots with words, as a constraint satisfaction problem (CSP):
//   variables   = the slots
//   domains     = words of the right length
//   constraints = crossing slots share a letter, and no word is used twice
// Search: backtracking.
//   - Which slot next? The one with the fewest candidate words ("minimum remaining values").
//   - Which word first? For each candidate, look at the slots it crosses: skip words that leave
//     a crossing slot with no options (forward checking), and try first the words that leave the
//     most options ("least constraining value"). Only the best few are tried, which keeps the
//     search fast; the caller retries with a fresh pattern when a search gives up.
// Candidate sets are bitsets (one bit per word), so narrowing them is fast.
import type { Slot } from './pattern.ts'

interface LengthIndex {
  words: string[]
  all: Uint32Array
  // byLetter[position][letter] = bitset of words with that letter at that position
  byLetter: Uint32Array[][]
}

export type WordIndex = Map<number, LengthIndex>

const A = 'A'.charCodeAt(0)

// Words should be given in order of preference: the search tries earlier words first.
export function buildIndex(words: readonly string[]): WordIndex {
  const groups = new Map<number, string[]>()
  for (const word of words) {
    const group = groups.get(word.length) ?? []
    group.push(word)
    groups.set(word.length, group)
  }

  const index: WordIndex = new Map()
  for (const [length, group] of groups) {
    const size = Math.ceil(group.length / 32)
    const all = new Uint32Array(size)
    const byLetter = Array.from({ length }, () => Array.from({ length: 26 }, () => new Uint32Array(size)))
    group.forEach((word, i) => {
      const bit = 1 << (i & 31)
      all[i >>> 5] |= bit
      for (let p = 0; p < length; p++) byLetter[p][word.charCodeAt(p) - A][i >>> 5] |= bit
    })
    index.set(length, { words: group, all, byLetter })
  }
  return index
}

function popcount(bits: Uint32Array): number {
  let count = 0
  for (let x of bits) {
    x -= (x >>> 1) & 0x55555555
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333)
    count += Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24
  }
  return count
}

class SearchLimitReached extends Error {}

export interface FillOptions {
  // Give up after this many search steps
  maxSteps: number
  // How many candidate words to score at each step
  maxEvaluated: number
  // How many of the best-scoring words to actually try at each step
  maxTried: number
}

export const DEFAULT_FILL_OPTIONS: FillOptions = { maxSteps: 3_000, maxEvaluated: 200, maxTried: 6 }

// Returns one word per slot (same order as slots), or null if no fill was found.
export function fillSlots(
  slots: readonly Slot[],
  index: WordIndex,
  options: FillOptions = DEFAULT_FILL_OPTIONS,
): string[] | null {
  // For each slot, the other slots that share a square with it
  const squareToSlots = new Map<string, number[]>()
  slots.forEach((slot, i) =>
    slot.cells.forEach(([row, col]) => {
      const key = `${row},${col}`
      squareToSlots.set(key, [...(squareToSlots.get(key) ?? []), i])
    }),
  )
  const crossings = slots.map((slot, i) => [
    ...new Set(slot.cells.flatMap(([row, col]) => squareToSlots.get(`${row},${col}`)!.filter((j) => j !== i))),
  ])

  const letters = new Map<string, string>()
  const assigned: (string | null)[] = slots.map(() => null)
  const used = new Map<number, Uint32Array>()
  for (const [length, group] of index) used.set(length, new Uint32Array(group.all.length))
  let steps = 0

  function candidates(slot: Slot): Uint32Array {
    const group = index.get(slot.cells.length)
    if (!group) return new Uint32Array(0)
    const bits = group.all.slice()
    const usedBits = used.get(slot.cells.length)!
    for (let w = 0; w < bits.length; w++) bits[w] &= ~usedBits[w]
    slot.cells.forEach(([row, col], p) => {
      const letter = letters.get(`${row},${col}`)
      if (letter) {
        const mask = group.byLetter[p][letter.charCodeAt(0) - A]
        for (let w = 0; w < bits.length; w++) bits[w] &= mask[w]
      }
    })
    return bits
  }

  // Puts a word in a slot; returns the squares that were empty before, for undoing
  function place(slotIndex: number, word: string): string[] {
    const placed: string[] = []
    slots[slotIndex].cells.forEach(([row, col], p) => {
      const key = `${row},${col}`
      if (!letters.has(key)) {
        letters.set(key, word[p])
        placed.push(key)
      }
    })
    return placed
  }

  // The fewest options left in any unfilled crossing slot (Infinity if there are none)
  function crossingScore(slotIndex: number): number {
    let score = Infinity
    for (const j of crossings[slotIndex]) {
      if (assigned[j] !== null) continue
      score = Math.min(score, popcount(candidates(slots[j])))
      if (score === 0) break
    }
    return score
  }

  function solve(): boolean {
    if (++steps > options.maxSteps) throw new SearchLimitReached()

    // Pick the unfilled slot with the fewest candidates
    let best = -1
    let bestBits: Uint32Array | null = null
    let bestCount = Infinity
    slots.forEach((slot, i) => {
      if (assigned[i] !== null) return
      const bits = candidates(slot)
      const count = popcount(bits)
      if (count < bestCount) {
        best = i
        bestBits = bits
        bestCount = count
      }
    })
    if (best === -1) return true // every slot is filled
    if (bestCount === 0 || !bestBits) return false // dead end: back up

    const slot = slots[best]
    const group = index.get(slot.cells.length)!
    const usedBits = used.get(slot.cells.length)!
    const bits: Uint32Array = bestBits

    // Score up to maxEvaluated candidates (in preference order) by the options they leave
    const scored: { i: number; score: number }[] = []
    for (let w = 0; w < bits.length && scored.length < options.maxEvaluated; w++) {
      let word32 = bits[w]
      while (word32 !== 0 && scored.length < options.maxEvaluated) {
        const low = word32 & -word32
        word32 ^= low
        const i = w * 32 + (31 - Math.clz32(low))

        const placed = place(best, group.words[i])
        assigned[best] = group.words[i]
        usedBits[w] |= low
        const score = crossingScore(best)
        for (const key of placed) letters.delete(key)
        assigned[best] = null
        usedBits[w] &= ~low

        if (score > 0) scored.push({ i, score })
      }
    }
    scored.sort((a, b) => b.score - a.score)

    for (const { i } of scored.slice(0, options.maxTried)) {
      const word = group.words[i]
      const placed = place(best, word)
      assigned[best] = word
      usedBits[i >>> 5] |= 1 << (i & 31)

      if (solve()) return true

      // Undo and try the next word
      for (const key of placed) letters.delete(key)
      assigned[best] = null
      usedBits[i >>> 5] &= ~(1 << (i & 31))
    }
    return false
  }

  try {
    return solve() ? (assigned as string[]) : null
  } catch (error) {
    if (error instanceof SearchLimitReached) return null
    throw error
  }
}
