import { TopBar } from '../ui/TopBar'

export default function Credits() {
  return (
    <main className="screen screen-surface">
      <TopBar title="Credits" back={{ name: 'home' }} />
      <article className="screen-content prose panel">
        <h2>Krossworld!</h2>
        <p>
          Game design, code, characters, worlds and illustrations were made for Krossworld!. No artwork from other
          games is used.
        </p>

        <h2>Word data</h2>
        <p>
          Puzzle words and dictionary-based clues come from <b>Open English WordNet</b> (2026 edition), Copyright
          (c) 2019-present, The Open English WordNet Team, licensed under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
          . It is derived from Princeton WordNet (WordNet 3.1 Copyright 2011 by Princeton University) under the
          WordNet License. We changed it: words were filtered,
          shortened into clues and arranged into puzzles. Source:{' '}
          <a href="https://github.com/globalwordnet/english-wordnet" target="_blank" rel="noreferrer">
            github.com/globalwordnet/english-wordnet
          </a>
          .
        </p>

        <h2>Clues</h2>
        <p>
          Some clues and trivia hints were drafted with Anthropic's Claude AI model, then checked automatically for
          accuracy, length and giveaways before being included.
        </p>

        <h2>Font</h2>
        <p>
          <b>Rubik</b> © 2015 The Rubik Project Authors, licensed under the{' '}
          <a href="https://openfontlicense.org" target="_blank" rel="noreferrer">
            SIL Open Font License 1.1
          </a>
          .
        </p>

        <h2>Software</h2>
        <p>Krossworld! is built with these open-source libraries, used under their licences:</p>
        <ul>
          <li>React and React DOM: MIT licence, © Meta Platforms, Inc. and affiliates</li>
          <li>Workbox (offline support): MIT licence, © Google LLC</li>
          <li>Vite and vite-plugin-pwa (build tools): MIT licence</li>
        </ul>
        <p className="note">
          Full licence texts and notices:{' '}
          <a href="/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noreferrer">
            third-party notices
          </a>
          .
        </p>
      </article>
    </main>
  )
}
