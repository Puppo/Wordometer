# Wordometer

Guess a secret English word. Try **Random** for everyday words or **Developer** for programming terms. The thermometer follows your latest guess, while the history keeps your best guess at the top.

## Run locally

Use Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Choose **Play with Chrome AI** if it appears. Chrome may need to download the model. Open **Under the hood** to inspect availability, the active space, the scheduled shutdown date if reported, timings and both vectors.

The Semantic Embedder API is experimental. Use a compatible Chrome build with the feature enabled, in a secure context. A build number alone does not guarantee access. The [Chromium interface](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/modules/ai/semantic_embedder.idl) defines the shapes used in this demo.

- **Chrome AI** accepts free guesses and uses `embeddinggemma-300m` with `semantic-similarity`. Compare two extra words in the inspector without changing your score. Try *hot / cold*, *hot / warm* and *hot / keyboard*.
- **Practice** starts immediately with 24 choices per category. Each word has five manually assigned tags. Cosine similarity measures their overlap. Practice scores are independent of Chrome. The word bank appears only in practice.

A higher score means a closer vector. Negative values display at the cold end of the meter. The numeric value retains the sign. Only the exact word after case and whitespace normalization wins. Ties are possible. Changing category or engine starts another round.

The app keeps vectors in memory for the round and saves only win counts per category and engine in local storage. No backend or API key is required. The answer is local, so this is a casual game with no anti-cheat guarantees.

## Build and test

```sh
npm test
npm run build
npm run preview
```

Serve `dist/` on localhost or HTTPS for the Chrome experiment. You can also open `dist/wordometer.html` directly for a quick practice round. The build uses relative asset URLs so it can run under a GitHub Pages project path.

The Node tests cover the game and a simulated browser contract. For a live check, confirm **Chrome AI · on device**, enter a word, and check the reported dimensions and embedding space. Compare two words in the inspector and verify that the attempt count stays unchanged. Record the browser build and results before drawing conclusions about the model.

## Deployment and updates

Pull requests targeting `main` run a clean install, the tests and the production build. A successful push to `main` publishes only `dist/` to [GitHub Pages](https://puppo.github.io/Wordometer/). To redeploy, run the Pages workflow manually from `main`.

Dependabot checks npm and GitHub Actions every Monday at 09:00 Europe/Rome. React, React DOM and their type packages share one update PR.

## Reading the code

Start with [App.tsx](src/App.tsx). It puts the board and inspector together. Choosing another category or embedding space resets the board. The Chrome session stays open across rounds until you switch back to practice or unmount the app.

To follow a guess from the keyboard to the thermometer, read these files in order.

1. [GuessControls](src/components/GuessControls.tsx) submits a typed word or a practice choice.
2. [useRound](src/hooks/useRound.ts) sends it to the round, updates the snapshot and records a win when appropriate.
3. [game.ts](src/game.ts) checks the guess, reuses the secret vector and calls [cosine](src/embeddings.ts). These modules have no React or DOM dependencies.
4. [Temperature](src/components/Temperature.tsx) compares the last two guesses. [GuessHistory](src/components/GuessHistory.tsx) sorts a copy, so the original order stays intact.

[useChrome](src/hooks/useChrome.ts) handles availability and session lifetime. The native [Chrome adapter](src/chrome.ts) and the [practice vocabulary](src/practice.ts) implement the same engine interface. [WordComparison](src/components/WordComparison.tsx) uses that engine directly, so an experiment never counts as a guess.

A future WebMCP adapter should expose only the public round state and guesses. Keep the inspector and reveal action out of the tool surface.
