import { useEffect, useRef, useState } from 'react';
import { bank, type Mode } from '../practice';
import type { RoundControls } from '../hooks/useRound';
import type { ChromeSession } from '../hooks/useChrome';

interface Props {
  mode: Mode;
  chrome: ChromeSession;
  game: RoundControls;
  busy: boolean;
}

export function GuessControls({ mode, chrome, game, busy }: Props) {
  const { state } = game;
  const [word, setWord] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const playing = state.outcome === 'playing';
  const practice = !chrome.engine;

  useEffect(() => {
    setWord('');
    if (!playing) action.current?.focus({ preventScroll: true });
  }, [state]);

  async function submit(value: string) {
    await game.guess(value);
    if (!practice || window.matchMedia('(pointer: fine)').matches) {
      requestAnimationFrame(() =>
        input.current?.focus({ preventScroll: true }),
      );
    }
  }

  return (
    <>
      {playing && (
        <form
          id="play"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(word);
          }}
        >
          <input
            id="word"
            ref={input}
            value={word}
            onChange={(event) => setWord(event.target.value)}
            maxLength={40}
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Your guess"
            placeholder="Type a word…"
            required
            disabled={busy}
          />
          <button className="primary" id="submit" disabled={busy}>
            Guess →
          </button>
        </form>
      )}
      <p id="error" role="alert">
        {game.error || chrome.error}
      </p>
      <div className="bar">
        <span id="engine">
          {practice ? 'Practice · local tags' : 'Chrome AI · on device'}
        </span>
        <button
          id="action"
          ref={action}
          disabled={busy}
          onClick={playing ? game.reveal : game.replay}
        >
          {playing ? 'Give up' : 'Play again'}
        </button>
      </div>
      {practice && chrome.supported && (
        <button id="activate" disabled={busy} onClick={chrome.switchEngine}>
          {chrome.preparing ? 'Preparing model…' : 'Play with Chrome AI'}
        </button>
      )}
      {practice && playing && (
        <div id="choices" aria-label="Practice words">
          {bank(mode).map((choice) => (
            <button
              key={choice}
              disabled={busy || state.guesses.some((g) => g.word === choice)}
              onClick={() => submit(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
