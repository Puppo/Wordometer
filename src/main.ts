import {
  bank,
  cosine,
  makeRound,
  practiceEngine,
  type Engine,
  type Mode,
} from './game.ts';
import { api, chromeEngine, probe } from './chrome.ts';

const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const text = (id: string, value: string) => {
  el(id).textContent = value;
};
const categories: Mode[] = ['Random', 'Developer'];
let mode: Mode = 'Random';
let engine: Engine = practiceEngine(mode);
let round: ReturnType<typeof makeRound>;
let busy = false;
let status = 'checking';
let retirement = 'Unknown';
let previous = '';
const native = () => !engine.space.startsWith('practice-');
const supported = () =>
  ['available', 'downloadable', 'downloading'].includes(status);
const heat = (score: number) => 100 * Math.max(0, score);

function record(won = false) {
  const key = 'wordometer:v1:' + engine.space + ':' + mode;
  try {
    let count = Number(localStorage.getItem(key)) || 0;
    if (won) localStorage.setItem(key, String(++count));
    text(
      'stats',
      mode +
        ' · ' +
        (native() ? 'Chrome AI' : 'Practice') +
        ' · ' +
        count +
        (count === 1 ? ' win' : ' wins'),
    );
  } catch {
    text('stats', 'Stats unavailable in this browser');
  }
}

function start(next: Mode) {
  mode = next;
  if (!native()) engine = practiceEngine(mode);
  const words = bank(mode).filter((w) => w !== previous);
  previous = words[Math.floor(Math.random() * words.length)];
  round = makeRound(previous, engine);
  input('word').value = '';
  text('error', '');
  text('result', '');
  record();
  render();
}

function inspector() {
  const [secret, last] = round.inspect();
  const g = round.state().guesses.at(-1);
  text(
    'info',
    native()
      ? 'Chrome creates both vectors locally. The meter shows positive similarity. Negative scores stay at the cold end.'
      : 'Practice uses hand-written tags. Chrome AI accepts free text and may need a model download. Use an enabled Chrome build on localhost or HTTPS.',
  );
  el('activate').hidden = native() || !supported();
  text(
    'switch',
    native()
      ? 'Switch to practice'
      : supported()
        ? 'Start Chrome AI round'
        : 'Check Chrome again',
  );
  el('lab').hidden = !native();
  const data = {
    'Chrome API': status,
    'Active space': engine.space,
    'Chrome shutdown': retirement,
    Dimensions: secret?.values.length ?? '—',
    'Last embedding': !g
      ? '—'
      : g.embedMs === null
        ? 'Reused secret'
        : g.embedMs.toFixed(2) + ' ms',
    Cosine: g ? g.cosineMs.toFixed(3) + ' ms' : '—',
  };
  el('facts').replaceChildren();
  for (const [label, value] of Object.entries(data)) {
    const dt = document.createElement('dt'),
      dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = String(value);
    el('facts').append(dt, dd);
  }
  el('maps').hidden = !secret || !last;
  if (!secret || !last) return;
  let max = 0;
  for (const vector of [secret, last])
    for (const v of vector.values) max = Math.max(max, Math.abs(v));
  for (const [id, vec] of Object.entries({ secret, latest: last })) {
    const canvas = el(id) as HTMLCanvasElement;
    canvas.width = Math.min(128, vec.values.length);
    canvas.height = Math.ceil(vec.values.length / canvas.width);
    const ctx = canvas.getContext('2d')!;
    vec.values.forEach((v, i) => {
      ctx.fillStyle = v < 0 ? '#2176e2' : '#f45921';
      ctx.globalAlpha = Math.abs(v) / max;
      ctx.fillRect(i % canvas.width, Math.floor(i / canvas.width), 1, 1);
    });
  }
}

function render() {
  const { outcome, guesses, answer } = round.state();
  const playing = outcome === 'playing';
  const recent = guesses.at(-1),
    before = guesses.at(-2);
  const ranked = [...guesses].sort((a, b) => b.score - a.score);
  const direction =
    !before || !recent
      ? 'First guess'
      : recent.score > before.score
        ? 'Getting warmer'
        : recent.score < before.score
          ? 'Getting colder'
          : 'Same temperature';
  text(
    'headline',
    playing
      ? 'Guess the secret word'
      : outcome === 'won'
        ? 'You got it!'
        : 'Word revealed',
  );
  text(
    'message',
    !playing
      ? 'The word was “' + answer + '”.'
      : recent
        ? direction + ' · ' + recent.word
        : native()
          ? 'Type any word. Follow the temperature.'
          : 'Pick a word below or type one from the list.',
  );
  text('engine', native() ? 'Chrome AI · on device' : 'Practice · local tags');
  text('action', playing ? 'Give up' : 'Play again');
  text('score', recent ? recent.score.toFixed(3) + ' cosine' : 'Latest guess');
  text('count', String(guesses.length));
  text('best', ranked.length ? 'Best · ' + ranked[0].word : 'Closest first');
  el('pointer').hidden = !recent;
  el('pointer').style.left = heat(recent?.score ?? 0) + '%';
  el('play').hidden = !playing;
  el('choices').replaceChildren();
  for (const category of categories)
    el(category).setAttribute('aria-pressed', String(mode === category));
  if (!native() && playing)
    for (const word of bank(mode)) {
      const button = document.createElement('button');
      button.textContent = word;
      button.disabled = guesses.some((g) => g.word === word);
      button.onclick = () => submit(word);
      el('choices').append(button);
    }
  el('list').replaceChildren();
  for (const g of ranked) {
    const row = document.createElement('li');
    const order = document.createElement('span'),
      name = document.createElement('strong');
    order.textContent = '#' + g.attempt;
    name.textContent = g.word;
    const track = document.createElement('i'),
      bar = document.createElement('b');
    bar.style.width = heat(g.score) + '%';
    bar.style.background =
      'hsl(' + (210 - (200 * heat(g.score)) / 100) + ' 82% 55%)';
    track.append(bar);
    row.append(order, name, track, g.score.toFixed(3));
    el('list').append(row);
  }
  inspector();
}

async function task(run: () => Promise<void>) {
  if (busy) return;
  busy = true;
  const controls = Array.from(
    document.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
      'main button:enabled, main input:enabled',
    ),
  );
  controls.forEach((c) => (c.disabled = true));
  text('error', '');
  try {
    await run();
  } catch (e) {
    text('error', e instanceof Error ? e.message : 'Try again.');
  } finally {
    controls.forEach((c) => (c.disabled = false));
    busy = false;
  }
}

async function submit(word: string) {
  if (busy) return;
  await task(async () => {
    const s = await round.guess(word);
    if (s.outcome === 'won') record(true);
    input('word').value = '';
    render();
  });
  if (
    !el('play').hidden &&
    (native() || window.matchMedia('(pointer: fine)').matches)
  )
    input('word').focus({ preventScroll: true });
  else if (el('play').hidden) el('action').focus({ preventScroll: true });
}

async function check() {
  try {
    ({ status, retirement } = await probe(api));
  } catch {
    status = 'blocked or unavailable';
    retirement = 'Unknown';
  }
  inspector();
  if (supported() && !native()) {
    text('engine', 'Practice · local tags');
  }
}
el('help').onclick = () => (el('rules') as HTMLDialogElement).showModal();
el('play').onsubmit = (e) => {
  e.preventDefault();
  void submit(input('word').value);
};
el('action').onclick = () => {
  if (round.state().outcome === 'playing') {
    round.reveal();
    text('error', '');
    render();
  } else start(mode);
};
for (const name of categories)
  el(name).onclick = () => {
    if (mode !== name) start(name);
  };
el('activate').onclick = () => el('switch').click();
el('switch').onclick = () =>
  task(async () => {
    if (native()) {
      engine.close?.();
      engine = practiceEngine(mode);
    } else if (api && supported()) {
      text('switch', 'Preparing Chrome AI…');
      text('activate', 'Preparing model…');
      try {
        engine = await chromeEngine(api);
      } catch (e) {
        text('switch', 'Retry Chrome AI');
        text('error', 'Chrome could not start. ' + String(e));
        return;
      } finally {
        text('activate', 'Play with Chrome AI');
      }
      status = 'available';
    } else {
      await check();
      return;
    }
    start(mode);
    el('headline').scrollIntoView({ block: 'nearest' });
  });
el('pair').onsubmit = (e) => {
  e.preventDefault();
  void task(async () => {
    text('result', 'Comparing…');
    try {
      const a = await engine.vector(input('left').value.trim());
      const b = await engine.vector(input('right').value.trim());
      text('result', 'Cosine similarity · ' + cosine(a, b).toFixed(5));
    } catch (err) {
      text('result', String(err));
    }
  });
};
start(mode);
void check();
