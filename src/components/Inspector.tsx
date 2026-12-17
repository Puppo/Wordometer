import { Fragment } from 'react';
import type { ChromeSession } from '../hooks/useChrome';
import type { Vector } from '../embeddings';
import type { Guess } from '../game';
import { VectorMaps } from './VectorMaps';
import { WordComparison } from './WordComparison';

interface Props {
  chrome: ChromeSession;
  space: string;
  vectors: { target?: Vector; latest?: Vector };
  lastGuess?: Guess;
  busy: boolean;
  onComparing: (value: boolean) => void;
}

function switchLabel(chrome: ChromeSession) {
  if (chrome.preparing) return 'Preparing Chrome AI…';
  if (chrome.engine) return 'Switch to practice';
  if (chrome.supported) return 'Start Chrome AI round';
  return 'Check Chrome again';
}

export function Inspector({
  chrome,
  space,
  vectors,
  lastGuess,
  busy,
  onComparing,
}: Props) {
  const { target, latest } = vectors;
  const facts = {
    'Chrome API': chrome.status,
    'Active space': space,
    'Chrome shutdown': chrome.retirement,
    Dimensions: target?.values.length ?? '—',
    'Last embedding':
      lastGuess?.embedMs === null
        ? 'Reused secret'
        : lastGuess
          ? lastGuess.embedMs.toFixed(2) + ' ms'
          : '—',
    Cosine: lastGuess ? lastGuess.cosineMs.toFixed(3) + ' ms' : '—',
  };

  return (
    <details id="inspector">
      <summary>Under the hood</summary>
      <p id="info">
        {chrome.engine
          ? 'Chrome creates both vectors locally. The meter shows positive similarity. Negative scores stay at the cold end.'
          : 'Practice uses hand-written tags. Chrome AI accepts free text and may need a model download. Use an enabled Chrome build on localhost or HTTPS.'}
      </p>
      <button
        id="switch"
        onClick={chrome.switchEngine}
        disabled={busy || chrome.status === 'checking'}
      >
        {switchLabel(chrome)}
      </button>
      <dl id="facts">
        {Object.entries(facts).map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      {target && latest && <VectorMaps target={target} latest={latest} />}
      {chrome.engine && (
        <WordComparison
          engine={chrome.engine}
          busy={busy}
          onComparing={onComparing}
        />
      )}
    </details>
  );
}
