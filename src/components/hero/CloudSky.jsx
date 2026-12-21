/** Our own painted sky: gradient backdrop + soft drifting SVG clouds. Decorative. */

// Each cloud is a cluster of soft radial-gradient puffs [cx, cy, r].
// Uses radial gradients instead of SVG feTurbulence/feDisplacementMap filters
// so initial mobile paint stays lightweight and never stalls LCP.
const PUFFS = {
  tall: [
    [360, 215, 92],
    [575, 245, 86],
    [255, 285, 84],
    [690, 420, 82],
    [130, 420, 76],
    [300, 330, 145],
    [420, 260, 170],
    [540, 320, 150],
    [200, 390, 118],
    [650, 390, 122],
    [420, 390, 185],
    [480, 170, 110],
  ],
  wide: [
    [190, 330, 102],
    [300, 300, 130],
    [430, 330, 114],
    [540, 355, 86],
    [110, 360, 76],
    [320, 365, 124],
  ],
};

const CLOUDS = [
  { shape: "tall", className: "sky-c1" },
  { shape: "wide", className: "sky-c2" },
  { shape: "wide", className: "sky-c3" },
  { shape: "tall", className: "sky-c4" },
];

export default function CloudSky() {
  return (
    <div className="sky" aria-hidden>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <defs>
          <radialGradient id="skyPuffGrad">
            <stop offset="0%" stopColor="var(--cloud)" stopOpacity="0.92" />
            <stop offset="55%" stopColor="var(--cloud)" stopOpacity="0.58" />
            <stop offset="100%" stopColor="var(--cloud)" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
      {CLOUDS.map((c) => (
        <svg key={c.className} className={`sky-cloud ${c.className}`} viewBox="0 0 800 560" fill="url(#skyPuffGrad)">
          {PUFFS[c.shape].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </svg>
      ))}
      <style>{`
        .sky { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 55%, var(--sky-low) 100%); }
        .sky-cloud { position: absolute; animation: skyDrift 26s ease-in-out infinite alternate; }
        .sky-c1 { width: 62%; right: -12%; top: 6%; opacity: .85; }
        .sky-c2 { width: 36%; left: -6%; top: -2%; opacity: .6; animation-duration: 34s; animation-direction: alternate-reverse; }
        .sky-c3 { width: 54%; left: -18%; bottom: -8%; opacity: .75; animation-duration: 30s; }
        .sky-c4 { width: 52%; left: 30%; bottom: -26%; opacity: .7; animation-duration: 38s; animation-direction: alternate-reverse; }
        @keyframes skyDrift { from { transform: translate3d(-2.5%, 0, 0); } to { transform: translate3d(3.5%, -1.2%, 0); } }
        @media (max-width: 760px) { .sky-c1 { width: 110%; right: -45%; } .sky-c2 { width: 70%; } .sky-c3, .sky-c4 { width: 100%; } }
        @media (prefers-reduced-motion: reduce) { .sky-cloud { animation: none; } }
      `}</style>
    </div>
  );
}
