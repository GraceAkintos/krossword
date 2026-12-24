// Downloads Open English WordNet (CC-BY 4.0) and writes data/words.json.
// Usage: npm run import-wordnet
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { unzipSync, strFromU8 } from 'fflate'
import { extractWords } from './wordnet.ts'

// Pinned to one release, so the word list is reproducible.
const RELEASE_URL =
  'https://github.com/globalwordnet/english-wordnet/releases/download/2026-edition/english-wordnet-2026-json.zip'

const dataDir = fileURLToPath(new URL('../data/', import.meta.url))
const zipPath = `${dataDir}raw/english-wordnet-2026-json.zip`
const outPath = `${dataDir}words.json`

async function download(): Promise<Uint8Array> {
  if (existsSync(zipPath)) {
    console.log(`Using cached ${zipPath}`)
    return readFileSync(zipPath)
  }
  console.log(`Downloading ${RELEASE_URL}`)
  const response = await fetch(RELEASE_URL)
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`)
  }
  const bytes = new Uint8Array(await response.arrayBuffer())
  mkdirSync(`${dataDir}raw`, { recursive: true })
  writeFileSync(zipPath, bytes)
  return bytes
}

const files = unzipSync(await download())
const entries: Record<string, never> = {}
const synsets: Record<string, never> = {}

for (const [name, bytes] of Object.entries(files)) {
  const fileName = name.split('/').pop() ?? ''
  if (!fileName.endsWith('.json') || fileName === 'frames.json') continue
  const target = fileName.startsWith('entries-') ? entries : synsets
  Object.assign(target, JSON.parse(strFromU8(bytes)))
}

const words = extractWords(entries, synsets)
writeFileSync(outPath, `${JSON.stringify(words, null, 0).replaceAll('},{', '},\n{')}\n`)

const byLength = new Map<number, number>()
for (const { word } of words) byLength.set(word.length, (byLength.get(word.length) ?? 0) + 1)
console.log(`Wrote ${words.length} words to ${outPath}`)
console.log([...byLength].sort(([a], [b]) => a - b).map(([len, n]) => `${len} letters: ${n}`).join('\n'))
