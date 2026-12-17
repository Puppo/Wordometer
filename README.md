# Wordometer

Guess a secret English word. Try **Random** for everyday words or **Developer** for programming terms. The thermometer follows your latest guess, while the history keeps your best guess at the top.

## Run locally

Use Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Choose **Play with Chrome AI** if it appears. Chrome may need to download the model. Open **Under the hood** to inspect availability, the active space, the scheduled shutdown date if reported, timings and both vectors.

The Semantic Embedder API is experimental. Use a compatible Chrome build with the feature enabled, in a secure context. A build number alone does not guarantee access. Check the [Chrome early preview guide](https://docs.google.com/document/d/1ZB6MW8UDczm4V6ej5MorZWqFCYWwLhUs5HKxEdjP35c/edit?tab=t.0) if you have access. The [Chromium interface](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/modules/ai/semantic_embedder.idl) defines the shapes used in this demo.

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

## Source

- `src/game.ts` owns the word banks, practice vectors, cosine and round rules.
- `src/chrome.ts` isolates the experimental browser contract.
- `src/main.ts` connects the game to the UI. A future WebMCP adapter should expose only the public round state and guesses. Keep the inspector and reveal action out of the tool surface.
