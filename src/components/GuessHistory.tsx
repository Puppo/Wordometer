import type { Guess } from '../game';

export function GuessHistory({ guesses }: { guesses: Guess[] }) {
  const ranked = [...guesses].sort((a, b) => b.score - a.score);
  return (
    <>
      <div className="bar history">
        <h2>
          Guesses <b id="count">{guesses.length}</b>
        </h2>
        <span id="best">
          {ranked.length ? 'Best · ' + ranked[0].word : 'Closest first'}
        </span>
      </div>
      <ol id="list">
        {ranked.map(({ word, score, attempt }) => {
          const heat = Math.max(0, score);
          return (
            <li key={word}>
              <span>#{attempt}</span>
              <strong>{word}</strong>
              <i>
                <b
                  style={{
                    width: heat * 100 + '%',
                    background: 'hsl(' + (210 - 200 * heat) + ' 82% 55%)',
                  }}
                />
              </i>
              {score.toFixed(3)}
            </li>
          );
        })}
      </ol>
    </>
  );
}
