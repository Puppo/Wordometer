# Wordometer

🎮 **[Play Wordometer in your browser](https://puppo.github.io/Wordometer/)**

Can you guess the secret English word? **Practice** starts as soon as you open the link. You can play without an account, an installation or an API key.

1. Choose **Random** for everyday words or **Developer** for programming terms.
2. Pick a word from the list, then try another. The thermometer shows whether your latest guess is warmer 🔥 or colder 🧊 than the previous one.
3. Use your best guess at the top of the history to choose your next word. Guess the exact word to win.

## Try Chrome AI

If you see **Play with Chrome AI**, select it to start a new round with free-text guesses. Chrome may need to download the model first. Once you see **Chrome AI · on device**, open **Under the hood** → **Compare two words**. Try *hot / cold* and *hot / warm*. Which pair scores higher?

If the button is missing, you can keep playing in **Practice**. Open **Under the hood** to check availability.

## Run locally

Use Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. The same game modes and browser requirements apply locally.

## How it works

The Semantic Embedder API is experimental. Use a compatible Chrome build with the feature enabled, in a secure context. A build number alone does not guarantee access. The [Chromium interface](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/modules/ai/semantic_embedder.idl) defines the shapes used in this demo.

- **Chrome AI** accepts free guesses and uses `embeddinggemma-300m` with `semantic-similarity`. The inspector shows the active space, the scheduled shutdown date if reported, timings and both vectors. Comparing two words there leaves your score unchanged.
- **Practice** starts immediately with 24 choices per category. Each word has five manually assigned tags. Cosine similarity measures their overlap. Practice scores are independent of Chrome. The word bank appears only in practice.

A higher score means a closer vector. Negative values display at the cold end of the meter. The numeric value retains the sign. Guesses ignore case and surrounding whitespace. Ties are possible. Changing category or engine starts another round.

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
