import { useState } from 'react';
import { makeRound } from '../game';
import { bank, type Mode } from '../practice';
import type { Engine } from '../embeddings';
import { winsFor } from '../stats';

function newRound(mode: Mode, engine: Engine, previous?: string) {
  const words = bank(mode).filter((word) => word !== previous);
  const secret = words[Math.floor(Math.random() * words.length)];
  return makeRound(secret, engine);
}

export function useRound(mode: Mode, engine: Engine) {
  const stats = winsFor(engine.space, mode);
  const [wins, setWins] = useState(stats.read);
  const [round, setRound] = useState(() => newRound(mode, engine));
  const [roundNumber, setRoundNumber] = useState(1);
  const [state, setState] = useState(round.state);
  const [error, setError] = useState('');
  const [guessing, setGuessing] = useState(false);

  async function guess(word: string) {
    setGuessing(true);
    setError('');
    try {
      const result = await round.guess(word);
      setState(result);
      if (result.outcome === 'won') setWins(stats.increment());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Try again.');
    } finally {
      setGuessing(false);
    }
  }

  function reveal() {
    setError('');
    setState(round.reveal());
  }

  function replay() {
    const next = newRound(mode, engine, state.answer);
    setRound(next);
    setRoundNumber((n) => n + 1);
    setState(next.state());
    setError('');
  }

  return {
    state,
    roundNumber,
    vectors: round.inspect(),
    wins,
    error,
    guessing,
    guess,
    reveal,
    replay,
  };
}

export type RoundControls = ReturnType<typeof useRound>;
