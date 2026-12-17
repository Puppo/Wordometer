import { cosine, type Engine, type Vector } from './embeddings.ts';
export interface Guess {
  word: string;
  score: number;
  attempt: number;
  embedMs: number | null;
  cosineMs: number;
}

export interface RoundState {
  outcome: 'playing' | 'won' | 'revealed';
  guesses: Guess[];
  answer?: string;
}

const normalize = (text: string) => text.trim().normalize('NFC').toLowerCase();

export function makeRound(
  secret: string,
  engine: Engine,
  clock = () => performance.now(),
) {
  const history: Guess[] = [];
  let target: Vector | undefined;
  let latest: Vector | undefined;
  let busy = false;
  let outcome: RoundState['outcome'] = 'playing';

  function state(): RoundState {
    const guesses = history.map((item) => ({ ...item }));
    if (outcome === 'playing') return { outcome, guesses };
    return { outcome, guesses, answer: secret };
  }

  async function guess(text: string) {
    if (busy || outcome !== 'playing')
      throw Error('Round is not accepting guesses.');
    const word = normalize(text);
    if (!/^[\p{L}\p{N}][\p{L}\p{N}+#.-]{0,39}$/u.test(word))
      throw Error('Enter one word of up to 40 characters.');
    if (history.some((g) => g.word === word))
      throw Error('Already tried. Pick another word.');
    busy = true;
    try {
      target ??= await engine.vector(secret);
      const start = clock();
      const vector = word === secret ? target : await engine.vector(word);
      const compared = clock();
      const score = cosine(target, vector);
      const end = clock();
      latest = vector;
      history.push({
        word,
        score,
        attempt: history.length + 1,
        embedMs: word === secret ? null : compared - start,
        cosineMs: end - compared,
      });
      if (word === secret) outcome = 'won';
      return state();
    } finally {
      busy = false;
    }
  }

  function reveal() {
    if (!busy && outcome === 'playing') outcome = 'revealed';
    return state();
  }

  return { state, guess, reveal, inspect: () => ({ target, latest }) };
}
