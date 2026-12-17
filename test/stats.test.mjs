import test from 'node:test';
import assert from 'node:assert/strict';
import { winsFor } from '../src/stats.ts';

test('wins stay separate by category and engine and preserve the original keys', () => {
  const data = new Map([['wordometer:v1:practice-Random:Random', '2']]);
  const storage = () => ({
    getItem: (key) => data.get(key),
    setItem: (key, value) => data.set(key, value),
  });
  const stats = winsFor('practice-Random', 'Random', storage);
  assert.equal(stats.increment(), 3);
  assert.equal(stats.read(), 3);
  assert.equal(winsFor('embeddinggemma-300m', 'Random', storage).read(), 0);
  assert.equal(winsFor('practice-Random', 'Developer', storage).read(), 0);
});
test('blocked storage does not prevent a win', () => {
  const stats = winsFor('test', 'Random', () => {
    throw Error('disabled');
  });
  assert.equal(stats.read(), null);
  assert.equal(stats.increment(), null);
});
