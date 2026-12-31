// The drawings for pages that have nothing to show yet. They all share one window, one line
// width, and one light: marigold is always the thing that glows. The backend's pages have the
// same ones in public/images/icons.svg over there.
const LAGOON = "var(--color-drawing)"
const MARIGOLD = "#f2a516"

function Scene({ children }) {
  return (
    <svg
      viewBox="0 0 240 192"
      className="h-40 w-auto sm:h-48"
      fill="none"
      stroke={LAGOON}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M58 168V80a62 62 0 0 1 124 0v88z" fill="var(--color-drawing-window)" stroke="none" />
      {children}
      <path d="M20 168h200" />
    </svg>
  )
}

const Waves = () => <path d="M38 179q6-5 12 0t12 0M104 182q6-5 12 0t12 0M168 179q6-5 12 0t12 0" opacity=".55" />

// Nothing found: a lighthouse that keeps looking
export function Lighthouse() {
  return (
    <Scene>
      <path d="M128 64l96-30v66L128 74z" fill={MARIGOLD} opacity=".34" stroke="none" />
      <path d="M112 64L52 48v36l60-10z" fill={MARIGOLD} opacity=".2" stroke="none" />
      <path d="M105 168l7-86h16l7 86z" fill="var(--color-drawing-paper)" />
      <path d="M109.7 111h20.6l1.7 21h-24zM106.500 150h27l1.500 18h-30z" fill={LAGOON} stroke="none" />
      <path d="M105 82h30M113 82V62h14v20z" fill={MARIGOLD} />
      <path d="M109 62h22l-11-11zM120 51v-6" fill={LAGOON} />
      <path d="M82 168c3-11 13-15 22-11M136 157c10-4 20 0 23 11" fill="var(--color-drawing-paper)" />
      <Waves />
    </Scene>
  )
}

// Nothing saved: a balloon that hasn't left yet
export function Balloon() {
  return (
    <Scene>
      <circle cx="163" cy="54" r="13" fill={MARIGOLD} stroke="none" />
      <path d="M120 24c-25 0-42 18-42 41 0 24 24 38 33 53h18c9-15 33-29 33-53 0-23-17-41-42-41z" fill="var(--color-drawing-paper)" />
      <path d="M120 24c-11 10-16 24-16 41 0 22 6 38 11 53M120 24c11 10 16 24 16 41 0 22-6 38-11 53" opacity=".35" />
      <path d="M120 86c-10-7-17-13-17-21a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 8-7 14-17 21z" fill="var(--color-heart)" stroke="none" />
      <path d="M112 118l2 14M128 118l-2 14" />
      <path d="M110 132h20l-2 14a3 3 0 0 1-3 2.500h-10a3 3 0 0 1-3-2.500z" fill={MARIGOLD} />
      <path d="M26 118h34a9 9 0 0 0-3-17 13 13 0 0 0-25-2 10 10 0 0 0-6 19zM180 138h34a8 8 0 0 0-3-15 11 11 0 0 0-21-2 9 9 0 0 0-10 17z" fill="var(--color-drawing-paper)" />
    </Scene>
  )
}

// No stays yet: a tent with the lamp already on
export function Tent() {
  return (
    <Scene>
      <path d="M150 38a15 15 0 1 0 15 21 12 12 0 0 1-15-21z" fill={MARIGOLD} stroke="none" />
      <path d="M52 168v-10M52 92l-15 24h8l-13 22h7l-11 20h48l-11-20h7l-13-22h8z" fill={LAGOON} />
      <path d="M196 168v-8M196 116l-10 17h5l-9 14h5l-8 13h34l-8-13h5l-9-14h5z" fill={LAGOON} />
      <path d="M122 84L70 168h104z" fill="var(--color-drawing-paper)" />
      <path d="M122 104l-19 64h38z" fill={MARIGOLD} />
      <path d="M122 104v64" opacity=".5" />
      <path d="M122 84l-5-9M122 84l5-9M70 168l-10 0M174 168h10" />
      <path d="M92 56v7M88.500 59.500h7M112 40v5M109.500 42.500h5" />
    </Scene>
  )
}

// Something went wrong on the way: a bridge that needs mending
export function Bridge() {
  return (
    <Scene>
      <circle cx="120" cy="78" r="17" fill={MARIGOLD} stroke="none" />
      <path d="M20 168v-58h50l5 13-5 14 7 13-4 18zM220 168v-58h-50l-5 13 5 14-7 13 4 18z" fill="var(--color-drawing-paper)" />
      <path d="M58 110V88M66 110V88M174 110V88M182 110V88" />
      <path d="M62 91c14 6 21 21 23 41M62 108c10 3 15 14 17 30M178 91c-14 6-21 19-24 36M178 108c-10 3-15 12-18 26" />
      <path d="M71 109l7-6M77 121l8-4M79 133l7-2M169 108l-7-6M162 119l-8-4M160 130l-7-2" strokeWidth="3" />
      <path d="M96 168q6-6 12 0t12 0 12 0 12 0M112 152l8 5" opacity=".6" />
      <path d="M112 150l16 5" strokeWidth="3" />
    </Scene>
  )
}

// This page doesn't exist: a signpost with too many answers
export function Signpost() {
  return (
    <Scene>
      <circle cx="152" cy="58" r="14" fill={MARIGOLD} stroke="none" />
      <path d="M34 168c12-30 34-42 54-28 12-20 34-24 50-6 18-12 42-2 58 34z" fill="var(--color-drawing-paper)" />
      <path d="M117 168V46h6v122z" fill="var(--color-drawing-paper)" />
      <path d="M113 58h52l11 10-11 10h-52z" fill="var(--color-drawing-paper)" />
      <path d="M127 88H76l-11 10 11 10h51z" fill={MARIGOLD} />
      <path d="M113 118h38l9 8-9 8h-38z" fill="var(--color-drawing-paper)" />
      <path d="M124 68h30M86 98h30M124 126h18" opacity=".5" />
    </Scene>
  )
}

// No reviews yet: a postcard that is still blank
export function Postcard() {
  return (
    <Scene>
      <g transform="rotate(-7 120 106)">
        <rect x="62" y="70" width="116" height="76" rx="5" fill="var(--color-drawing-paper)" />
        <path d="M120 78v60" opacity=".4" />
        <path d="M70 130c10-16 18-18 26-8 6-8 12-6 17 8z" fill={LAGOON} stroke="none" />
        <circle cx="100" cy="94" r="9" fill={MARIGOLD} stroke="none" />
        <rect x="153" y="78" width="17" height="20" rx="1.500" />
        <path d="M161.500 92v-6a3 3 0 0 1 0 0" />
        <path d="M128 112h42M128 122h42M128 132h26" opacity=".4" />
      </g>
      <path className="turn-once" d="M176 40l3 7 7.500.6-5.700 5 1.700 7.400-6.500-4-6.500 4 1.700-7.400-5.700-5 7.500-.6z" fill={MARIGOLD} stroke="none" />
    </Scene>
  )
}
