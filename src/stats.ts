import type { Mode } from './practice';

type StatsStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function winsFor(
  space: string,
  mode: Mode,
  storage: () => StatsStorage = () => window.localStorage,
) {
  const key = 'wordometer:v1:' + space + ':' + mode;

  function read() {
    try {
      return Number(storage().getItem(key)) || 0;
    } catch {
      return null;
    }
  }

  function increment() {
    const count = read();
    if (count === null) return null;
    try {
      storage().setItem(key, String(count + 1));
      return count + 1;
    } catch {
      return null;
    }
  }
  return { read, increment };
}
