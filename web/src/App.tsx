import { GridView } from './game/GridView'
import { samplePuzzle } from './game/samplePuzzle'

export default function App() {
  return (
    <main className="app">
      <h1 className="title">Krossworld!</h1>
      <GridView puzzle={samplePuzzle} />
    </main>
  )
}
