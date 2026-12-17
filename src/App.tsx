import { useState } from 'react';
import { useChrome, type ChromeSession } from './hooks/useChrome';
import { useRound } from './hooks/useRound';
import { practiceEngine, type Mode } from './practice';
import { Header } from './components/Header';
import { Scene } from './components/Scene';
import { Temperature } from './components/Temperature';
import { GuessControls } from './components/GuessControls';
import { GuessHistory } from './components/GuessHistory';
import { Inspector } from './components/Inspector';

export function App() {
  const [mode, setMode] = useState<Mode>('Random');
  const chrome = useChrome();
  // A new category or embedding space starts a fresh game. Chrome owns the session across rounds.
  return (
    <main>
      <Header />
      <Game
        key={mode + ':' + (chrome.engine?.space ?? 'practice')}
        mode={mode}
        onModeChange={setMode}
        chrome={chrome}
      />
    </main>
  );
}

interface GameProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  chrome: ChromeSession;
}

function Game({ mode, onModeChange, chrome }: GameProps) {
  const [engine] = useState(() => chrome.engine ?? practiceEngine(mode));
  const game = useRound(mode, engine);
  const [comparing, setComparing] = useState(false);
  const busy = game.guessing || chrome.preparing || comparing;
  const { guesses } = game.state;

  return (
    <>
      <section className="game" aria-busy={busy}>
        <div className="modes" aria-label="Word category">
          <button
            id="Random"
            aria-pressed={mode === 'Random'}
            disabled={busy}
            onClick={() => onModeChange('Random')}
          >
            Random
          </button>
          <button
            id="Developer"
            aria-pressed={mode === 'Developer'}
            disabled={busy}
            onClick={() => onModeChange('Developer')}
          >
            &lt;/&gt; Developer
          </button>
        </div>
        <Scene />
        <Temperature state={game.state} practice={!chrome.engine} />
        <GuessControls mode={mode} chrome={chrome} game={game} busy={busy} />
        <GuessHistory guesses={guesses} />
      </section>
      <Inspector
        key={game.roundNumber}
        chrome={chrome}
        space={engine.space}
        vectors={game.vectors}
        lastGuess={guesses.at(-1)}
        busy={busy}
        onComparing={setComparing}
      />
      <footer id="stats">
        {game.wins === null
          ? 'Stats unavailable in this browser'
          : mode +
            ' · ' +
            (chrome.engine ? 'Chrome AI' : 'Practice') +
            ' · ' +
            game.wins +
            (game.wins === 1 ? ' win' : ' wins')}
      </footer>
    </>
  );
}
