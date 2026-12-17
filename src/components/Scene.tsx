export function Scene() {
  return (
    <div className="scene">
      <svg
        viewBox="0 0 720 148"
        role="img"
        aria-label="A snowy mountain and an erupting volcano"
        preserveAspectRatio="xMidYMax meet"
      >
        <g
          stroke="#192740"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path fill="#c6edff" d="M9 125 55 60Q60 54 65 60L113 125Z" />
          <path fill="#62b8fe" d="M51 125 118 26Q124 17 130 26L200 125Z" />
          <path fill="#317adc" stroke="none" d="M125 29 128 122 195 123Z" />
          <path
            fill="white"
            d="M86 74 118 26Q124 17 130 26L164 74 138 61 125 78 110 62Z"
          />
          <path
            fill="#fff"
            d="M31 125Q26 111 42 110Q50 93 66 105Q79 101 85 115Q100 110 108 125Z"
          />
          <path d="M8 125H221M27 137H84M176 136H193" fill="none" />
          <g stroke="#3586ca">
            <path d="M35 29v23M25 35l20 11M25 46l20-11M178 37v20M170 42l16 10M170 52l16-10" />
          </g>
          <circle cx="653" cy="67" r="37" fill="#ffd34c" />
          <path d="M653 15v-7M686 31l6-6M700 62h10M682 105l7 6" fill="none" />
          <path d="M505 125q45-25 65-70h48q22 50 68 70Z" fill="#e58a68" />
          <path
            d="M597 63 586 122H676Q644 102 616 59"
            stroke="none"
            fill="#b65a4a"
          />
          <path
            fill="#ff613b"
            d="M546 93Q562 73 570 55Q595 46 618 55L641 94Q632 102 624 88L616 75 611 85Q605 92 599 82L593 72 583 100Q574 110 571 99L572 78 557 96Q548 102 546 93Z"
          />
          <path
            d="M579 44Q557 40 565 25Q574 14 586 24Q595 2 611 14Q621 24 609 30Q615 43 601 44"
            fill="#ffe4c5"
          />
          <path
            d="M550 48l-9-7M631 40l6-9M495 125h218M525 137h37M636 137h51"
            fill="none"
          />
        </g>
      </svg>
      <div className="tiles" aria-hidden="true">
        <i>?</i>
        <i>?</i>
        <i>?</i>
      </div>
    </div>
  );
}
