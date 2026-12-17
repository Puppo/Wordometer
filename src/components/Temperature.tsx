import type { RoundState } from '../game';

const headlines = {
  playing: 'Guess the secret word',
  won: 'You got it!',
  revealed: 'Word revealed',
};

function feedback({ answer, guesses }: RoundState, practice: boolean) {
  if (answer) return 'The word was “' + answer + '”.';
  const recent = guesses.at(-1);
  const before = guesses.at(-2);
  if (!recent)
    return practice
      ? 'Pick a word below or type one from the list.'
      : 'Type any word. Follow the temperature.';
  if (!before) return 'First guess · ' + recent.word;
  if (recent.score > before.score) return 'Getting warmer · ' + recent.word;
  if (recent.score < before.score) return 'Getting colder · ' + recent.word;
  return 'Same temperature · ' + recent.word;
}

export function Temperature({
  state,
  practice,
}: {
  state: RoundState;
  practice: boolean;
}) {
  const latest = state.guesses.at(-1);
  return (
    <>
      <h1 id="headline">{headlines[state.outcome]}</h1>
      <p id="message" aria-live="polite">
        {feedback(state, practice)}
      </p>
      <div className="meter">
        {latest && (
          <div
            id="pointer"
            style={{ left: Math.max(0, latest.score) * 100 + '%' }}
          />
        )}
      </div>
      <div className="scale">
        <span>Cold</span>
        <strong id="score">
          {latest ? latest.score.toFixed(3) + ' cosine' : 'Latest guess'}
        </strong>
        <span>Hot</span>
      </div>
    </>
  );
}
