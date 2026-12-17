export const decks = {
  Random: [
    'volcano land mountain rock heat eruption',
    'lava liquid mountain rock heat eruption',
    'glacier land mountain ice cold water',
    'snowflake sky ice cold water winter',
    'iceberg ocean ice cold water floating',
    'whale ocean animal water mammal swimming',
    'dolphin ocean animal water mammal jumping',
    'penguin animal ice cold bird swimming',
    'eagle animal mountain sky bird flying',
    'airplane travel sky flying engine metal',
    'rocket travel sky space engine metal',
    'planet space rock sky orbit world',
    'sun space sky heat light star',
    'torch heat light fire portable flame',
    'candle heat light fire wax flame',
    'coffee drink liquid heat breakfast beans',
    'tea drink liquid heat breakfast leaves',
    'juice drink liquid cold breakfast fruit',
    'orange fruit food tree citrus round',
    'lemon fruit food tree citrus sour',
    'apple fruit food tree round sweet',
    'cake food sweet baking dessert flour',
    'bread food baking breakfast flour crust',
    'pizza food baking flour cheese crust',
  ],
  Developer: [
    'javascript language web browser runtime scripting',
    'typescript language web browser compiler types',
    'python language runtime scripting backend server',
    'node runtime server backend javascript async',
    'promise javascript async result then chaining',
    'observable javascript async stream events subscription',
    'react javascript ui components web rendering',
    'angular typescript ui components web rendering',
    'browser web rendering client http tabs',
    'cookie browser client http storage session',
    'cache storage performance client memory speed',
    'redis storage database memory speed backend',
    'postgres storage database sql backend relational',
    'query database sql search data result',
    'index database search performance structure speed',
    'array data structure memory list ordered',
    'queue data structure list ordered async',
    'stack data structure list ordered lifo',
    'git version history repository branch commit',
    'merge git history branch commit conflict',
    'rebase git history branch commit rewrite',
    'debugger runtime breakpoint inspection error tools',
    'test error quality automation assertion tools',
    'compiler language types error tools build',
  ],
};

export type Mode = keyof typeof decks;
export interface Vector {
  embeddingSpace: string;
  values: Float32Array;
}
export interface Engine {
  space: string;
  vector(word: string): Promise<Vector>;
  close?(): void;
}
export interface Guess {
  word: string;
  score: number;
  attempt: number;
  embedMs: number | null;
  cosineMs: number;
}
export function bank(mode: Mode) {
  return decks[mode].map((row) => row.split(' ')[0]).sort();
}

export function practiceEngine(mode: Mode): Engine {
  const rows = decks[mode].map((row) => row.split(' '));
  const tags = [...new Set(rows.flatMap((row) => row.slice(1)))];
  return {
    space: 'practice-' + mode,
    async vector(word) {
      const row = rows.find((row) => row[0] === word);
      if (!row) throw Error('In practice, pick a word from the list.');
      return {
        embeddingSpace: this.space,
        values: Float32Array.from(tags, (tag) =>
          Number(row.slice(1).includes(tag)),
        ),
      };
    },
  };
}

export function cosine(a: Vector, b: Vector) {
  if (!a.embeddingSpace || a.embeddingSpace !== b.embeddingSpace)
    throw Error('Incompatible embedding spaces. Start a new round.');
  const x = a.values,
    y = b.values;
  if (!x.length || x.length !== y.length) throw Error('Invalid dimensions.');
  let dot = 0,
    xx = 0,
    yy = 0;
  for (let i = 0; i < x.length; i++) {
    dot += x[i] * y[i];
    xx += x[i] * x[i];
    yy += y[i] * y[i];
  }
  const score = dot / Math.sqrt(xx * yy);
  if (!Number.isFinite(score)) throw Error('Invalid vector.');
  return Math.max(-1, Math.min(1, score));
}

const normalize = (text: string) => text.trim().normalize('NFC').toLowerCase();

export function makeRound(
  secret: string,
  engine: Engine,
  clock = () => performance.now(),
) {
  const history: Guess[] = [];
  let target: Vector | undefined,
    latest: Vector | undefined,
    busy = false,
    outcome = 'playing';
  function state() {
    return {
      outcome,
      guesses: history.map((item) => ({ ...item })),
      ...(outcome === 'playing' ? {} : { answer: secret }),
    };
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
  return { state, guess, reveal, inspect: () => [target, latest] };
}
