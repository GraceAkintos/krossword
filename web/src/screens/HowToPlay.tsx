import { TopBar } from '../ui/TopBar'
import { Icon } from '../ui/icons'

export default function HowToPlay() {
  return (
    <main className="screen screen-surface">
      <TopBar title="How to play" back={{ name: 'home' }} />
      <article className="screen-content prose panel">
        <h2>The grid</h2>
        <p>
          Krossworld! is an <b>arrow-word</b> crossword. Clues sit inside the green squares of the grid, and the
          arrow (▸ across or ▾ down) shows where that answer goes. Some squares hold two clues. Some clues are
          pictures. Tap any clue to see it bigger.
        </p>
        <h2>Your turn</h2>
        <ul>
          <li>You and your opponent share one grid and one bag of letter tiles. You each have your own rack of 5.</li>
          <li>
            Tap a tile, then tap a square to place it. You can also drag tiles onto the grid. Tap a placed tile to
            take it back.
          </li>
          <li>
            Press <b>Submit</b> to check your letters. Right letters stay on the board. Wrong ones come back to
            your rack.
          </li>
          <li>Your rack refills from the bag after you submit, and the turn passes to your opponent.</li>
        </ul>
        <h2>Scoring</h2>
        <ul>
          <li>1 point for every correct letter.</li>
          <li>Finish a word and get a bonus equal to its length (a 5-letter word adds 5).</li>
          <li>
            The <b>★ joker</b> always counts as the right letter.
          </li>
        </ul>
        <h2>When you're stuck</h2>
        <ul>
          <li>
            <Icon name="swap" className="inline-icon" /> <b>New tiles</b> swaps the tiles in your rack for fresh
            ones, 3 times per game. Tiles already on the board stay.
          </li>
          <li>
            <Icon name="pass" className="inline-icon" /> <b>Pass</b> hands the turn over.
          </li>
          <li>
            <Icon name="hint" className="inline-icon" /> <b>Hints</b>: tap a clue and use a hint to see a trivia
            line about the answer. You start with 3, and finishing a level earns another.
          </li>
        </ul>
        <h2>Winning and the adventure</h2>
        <ul>
          <li>The game ends when the grid is full. The higher score wins, and equal scores are a draw.</li>
          <li>Giving up ends the game and the other player wins, but the level isn't completed.</li>
          <li>
            Finishing a level (whoever wins) opens the next one. The last level of each world holds a key that
            unlocks the next world.
          </li>
        </ul>
      </article>
    </main>
  )
}
