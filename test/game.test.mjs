import test from 'node:test';
import assert from 'node:assert/strict';
import { bank, practiceEngine } from '../src/practice.ts';
import { makeRound } from '../src/game.ts';
import { cosine } from '../src/embeddings.ts';
import { chromeEngine, probe, options } from '../src/chrome.ts';

const v = (...x) => ({
  embeddingSpace: options.embeddingSpace,
  values: Float32Array.from(x),
});
test('cosine handles parallel, orthogonal and opposite vectors', () => {
  assert.equal(cosine(v(2, 0), v(1, 0)), 1);
  assert.equal(cosine(v(2, 0), v(0, 1)), 0);
  assert.equal(cosine(v(2, 0), v(-1, 0)), -1);
});
test('rejects mismatched spaces, lengths and degenerate inputs', () => {
  for (const other of [
    { ...v(1), embeddingSpace: 'other' },
    v(1, 2),
    v(0),
    v(NaN),
  ])
    assert.throws(() => cosine(v(1), other));
});
for (const mode of ['Random', 'Developer'])
  test(mode + ' has 24 distinct playable targets', async () => {
    const words = bank(mode);
    assert.equal(new Set(words).size, 24);
    for (const word of words) {
      const game = makeRound(word, practiceEngine(mode));
      assert.equal(
        (await game.guess(' ' + word.toUpperCase() + ' ')).outcome,
        'won',
      );
      await assert.rejects(game.guess(word));
    }
  });
test('the public state keeps the answer private during play', async () => {
  const round = makeRound('lava', practiceEngine('Random'));
  const r = await round.guess('volcano');
  assert.equal('answer' in r, false);
  assert.equal(r.guesses[0].score, 0.8);
  r.guesses[0].word = 'x';
  assert.equal(round.state().guesses[0].word, 'volcano');
  assert.equal(round.reveal().answer, 'lava');
  await assert.rejects(round.guess('lava'));
});
test('duplicates, empty, unsupported and multiple words do not count', async () => {
  const game = makeRound('javascript', practiceEngine('Developer'));
  await game.guess('react');
  for (const word of [' REACT ', '', 'nope', 'two words'])
    await assert.rejects(game.guess(word));
  assert.equal(game.state().guesses.length, 1);
});
test('a perfect cosine does not win, target is embedded once', async () => {
  const calls = [];
  const game = makeRound('apple', {
    async vector(w) {
      calls.push(w);
      return v(1);
    },
  });
  assert.equal((await game.guess('orange')).outcome, 'playing');
  assert.equal((await game.guess('lemon')).outcome, 'playing');
  assert.equal((await game.guess('apple')).outcome, 'won');
  assert.deepEqual(calls, ['apple', 'orange', 'lemon']);
});
test('rejects an overlapping guess and recovers after failure', async () => {
  const game = makeRound('secret', {
    async vector(w) {
      if (w === 'no') throw Error('offline');
      return v(1);
    },
  });
  const first = game.guess('hi');
  await assert.rejects(game.guess('secret'));
  await first;
  await assert.rejects(game.guess('no'));
  assert.equal((await game.guess('secret')).guesses.length, 2);
});
test('availability, params, session and per-vector space follow Chromium IDL', async () => {
  let closed = false;
  const api = {
    async availability(opts) {
      assert.deepEqual(opts, { embeddingSpace: 'embeddinggemma-300m' });
      return 'available';
    },
    async params() {
      return {
        supportedSpaces: [{ ...options, shutdownDate: Date.UTC(2030, 0, 1) }],
      };
    },
    async create(opts) {
      assert.deepEqual(opts, options);
      return {
        async embed(w, hint) {
          assert.equal(hint.taskType, 'semantic-similarity');
          return {
            embeddings: [
              w === 'x' ? v(2) : { ...v(1), embeddingSpace: 'changed' },
            ],
          };
        },
        destroy() {
          closed = true;
        },
      };
    },
  };
  assert.deepEqual(await probe(api), {
    status: 'available',
    retirement: '2030-01-01',
  });
  const engine = await chromeEngine(api);
  assert.deepEqual(await engine.vector('x'), v(2));
  await assert.rejects(engine.vector('wrong'));
  engine.close();
  assert.ok(closed);
});
test('missing API, missing params and null shutdown date', async () => {
  assert.equal((await probe()).status, 'not exposed');
  const api = { availability: async () => 'downloadable' };
  assert.equal((await probe(api)).retirement, 'Unknown');
  api.params = async () => ({
    supportedSpaces: [{ ...options, shutdownDate: null }],
  });
  assert.equal((await probe(api)).retirement, 'None scheduled');
});

test('inspection exposes the latest successful vector without changing the public history', async () => {
  const engine = practiceEngine('Random');
  const round = makeRound('volcano', engine);
  assert.deepEqual(round.inspect(), { target: undefined, latest: undefined });
  await round.guess('coffee');
  const first = round.inspect();
  const result = await round.guess('lava');
  const { target, latest } = round.inspect();
  assert.equal(target, first.target);
  assert.deepEqual(latest, await engine.vector('lava'));
  assert.deepEqual(
    result.guesses.map((g) => g.score),
    [0.2, 0.8],
  );
  assert.deepEqual(Object.keys(result).sort(), ['guesses', 'outcome']);
  await assert.rejects(round.guess('notinthebank'));
  assert.equal(round.inspect().latest, latest);
  assert.deepEqual(round.state(), result);
});
