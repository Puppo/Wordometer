import { useEffect, useState } from 'react';
import { api, chromeEngine, probe } from '../chrome';
import type { Engine } from '../embeddings';

async function checkAvailability() {
  try {
    return await probe(api);
  } catch {
    return { status: 'blocked or unavailable', retirement: 'Unknown' };
  }
}

export function useChrome() {
  const [info, setInfo] = useState({
    status: 'checking',
    retirement: 'Unknown',
  });
  const [engine, setEngine] = useState<Engine>();
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState('');
  const supported = ['available', 'downloadable', 'downloading'].includes(
    info.status,
  );

  useEffect(() => {
    let cancelled = false;
    checkAvailability().then((result) => {
      if (!cancelled) setInfo(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => engine?.close?.(), [engine]);

  async function switchEngine() {
    setError('');
    if (engine) {
      setEngine(undefined);
      return;
    }
    if (!api || !supported) {
      setInfo({ status: 'checking', retirement: 'Unknown' });
      setInfo(await checkAvailability());
      return;
    }

    // Keep creation in the click handler so Chrome can use the user gesture.
    setPreparing(true);
    try {
      setEngine(await chromeEngine(api));
      setInfo({ ...info, status: 'available' });
    } catch (reason) {
      setError('Chrome could not start. ' + String(reason));
    } finally {
      setPreparing(false);
    }
  }

  return { ...info, engine, preparing, error, supported, switchEngine };
}
export type ChromeSession = ReturnType<typeof useChrome>;
