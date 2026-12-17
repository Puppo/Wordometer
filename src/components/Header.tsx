import { useRef } from 'react';
export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <header>
        <div className="brand">
          <svg viewBox="0 0 34 36" width="32" aria-hidden="true">
            <g transform="rotate(25 17 18)" stroke="#192740" strokeWidth="2.6">
              <path d="M12 20V8a5 5 0 0 1 10 0v12a8 8 0 1 1-10 0" fill="#fff" />
              <path
                d="M17 25V10"
                stroke="#ff6339"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="17" cy="26" r="4.7" fill="#ff6339" stroke="none" />
            </g>
          </svg>
          Wordometer
        </div>
        <button id="help" onClick={() => dialog.current?.showModal()}>
          How to play <span>?</span>
        </button>
      </header>
      <dialog ref={dialog} id="rules">
        <h2>How to play</h2>
        <p>
          Find an English word in as few guesses as you can. Developer mode uses
          programming terms. Changing category starts a fresh round.
        </p>
        <p>
          Higher cosine scores mean closer vectors. Compare your last two
          guesses to see if you’re getting warmer. Only the exact word wins.
        </p>
        <p>
          In practice, choose from the word bank. The score comes from shared
          tags. In Chrome AI mode you can type any word.
        </p>
        <form method="dialog">
          <button className="primary">Got it</button>
        </form>
      </dialog>
    </>
  );
}
