import { useState, type FormEvent } from 'react';
import { cosine, type Engine } from '../embeddings';

interface Props {
  engine: Engine;
  busy: boolean;
  onComparing: (value: boolean) => void;
}

export function WordComparison({ engine, busy, onComparing }: Props) {
  const [result, setResult] = useState('');
  async function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onComparing(true);
    setResult('Comparing…');
    try {
      const first = await engine.vector(String(data.get('left')).trim());
      const second = await engine.vector(String(data.get('right')).trim());
      setResult('Cosine similarity · ' + cosine(first, second).toFixed(5));
    } catch (reason) {
      setResult(String(reason));
    } finally {
      onComparing(false);
    }
  }

  return (
    <div id="lab">
      <h3>Compare two words</h3>
      <form id="pair" onSubmit={compare}>
        <input
          id="left"
          name="left"
          defaultValue="hot"
          maxLength={40}
          required
          aria-label="First word"
          disabled={busy}
        />
        <input
          id="right"
          name="right"
          defaultValue="cold"
          maxLength={40}
          required
          aria-label="Second word"
          disabled={busy}
        />
        <button disabled={busy}>Compare</button>
      </form>
      <p id="result" aria-live="polite">
        {result}
      </p>
    </div>
  );
}
