/* Inspirado em clerk-bento (meteor.js) e vercel-hero (reanimate):
   Feixes de luz discretos percorrendo linhas de fluxo vetoriais atrás da abertura,
   materializando a frase "Eu desenho o fluxo antes da tela." */

export function FlowBeams() {
  return (
    <svg
      className="flow-beams"
      viewBox="0 0 1440 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="beam-green" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#287a55" stopOpacity="0" />
          <stop offset="50%" stopColor="#287a55" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#2f7fc4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beam-blue" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2f7fc4" stopOpacity="0" />
          <stop offset="55%" stopColor="#2f7fc4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#77679a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Trilhos base sutis */}
      <path
        className="beam-track"
        d="M-60 220 C 260 220, 320 420, 620 420 S 1020 200, 1500 240"
      />
      <path
        className="beam-track"
        d="M-60 660 C 240 620, 420 500, 740 520 S 1140 700, 1500 620"
      />
      <path
        className="beam-track"
        d="M180 -40 C 240 240, 420 320, 440 560 S 360 820, 390 960"
      />
      <path
        className="beam-track"
        d="M1260 -40 C 1200 240, 1020 340, 1040 580 S 1140 820, 1100 960"
      />

      {/* Meteoros luminosos viajando nos trilhos */}
      <path
        className="beam-meteor m1"
        stroke="url(#beam-green)"
        d="M-60 220 C 260 220, 320 420, 620 420 S 1020 200, 1500 240"
      />
      <path
        className="beam-meteor m2"
        stroke="url(#beam-blue)"
        d="M-60 660 C 240 620, 420 500, 740 520 S 1140 700, 1500 620"
      />
      <path
        className="beam-meteor m3"
        stroke="url(#beam-green)"
        d="M180 -40 C 240 240, 420 320, 440 560 S 360 820, 390 960"
      />
      <path
        className="beam-meteor m4"
        stroke="url(#beam-blue)"
        d="M1260 -40 C 1200 240, 1020 340, 1040 580 S 1140 820, 1100 960"
      />
    </svg>
  );
}
