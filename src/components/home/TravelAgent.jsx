import { cn } from "../../lib/utils"

// The travel agent who shows what is on. With every new "turn" he throws a paper plane at the TV,
// see LivingRoom.jsx, and in between he breathes and blinks. "data-fingertip" is where it starts.
// The movements are in index.css, under ".room".
export default function TravelAgent({ turn, className }) {
  return (
    <svg viewBox="0 0 305 518" preserveAspectRatio="xMidYMax meet" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("overflow-visible", className)}>
      <ellipse cx="140" cy="508" rx="104" ry="8" fill="#031413" opacity=".6" />
      {/* suitcase */}
      <g className="agent-case"><path d="M34 398v-62h34v62" stroke="#8fa9a4" strokeWidth="5" /><path d="M31 335h40" stroke="#dfe9e4" strokeWidth="8" />
      <circle cx="29" cy="501" r="7" fill="#081f1e" /><circle cx="75" cy="501" r="7" fill="#081f1e" />
      <rect x="12" y="394" width="80" height="104" rx="13" fill="#c8583a" /><path d="M12 410q0-16 13-16h14v104H25q-13 0-13-13z" fill="#b0482d" /><path d="M52 402v88M66 402v88" stroke="#a5412a" strokeWidth="3" />
      <g transform="rotate(-9 62 424)"><rect x="46" y="412" width="32" height="22" rx="3" fill="#fff6e4" /><path d="M56 431v-6a6 6 0 0 1 12 0v6z" fill="#f2a516" /></g>
      <circle cx="60" cy="462" r="12" fill="#1c5a58" /><path d="M53 465l5-9 4 5 3-3 4 7z" fill="#fff6e4" /></g>
      {/* legs */}
      <path d="M126 262l46 0q6 58 0 118l6 100h-30l-14-104z" fill="#265f66" />
      <path d="M84 262l60 0q-2 60-14 118l-6 100H90l0-104q-8-56-6-114z" fill="#347a82" /><path d="M106 290q2 90-1 182" stroke="#2b6a71" strokeWidth="2.500" />
      <path d="M146 478h34q8 13 26 16 9 2 9 11h-69z" fill="#8a4f28" /><path d="M88 478h38q8 13 26 16 9 2 9 11H88z" fill="#b06a37" /><path d="M89 505h71M163 505h51" stroke="#f6ecd6" strokeWidth="4" strokeLinecap="butt" />
      <g className="agent-breath">
      {/* shirt, tie, far side of the blazer */}
      <path d="M112 104l50 0 8 160h-52z" fill="#fffaf0" />
      <path d="M142 117h13l-2 11 9 72-9 15-12-14 3-73z" fill="#f2a516" /><path d="M142 117h13l-2 11h-9z" fill="#d48b0a" />
      <path d="M160 105c16 5 22 20 22 48l4 114q-14 6-28 4l-3-62 9-60z" fill="#dccfae" /><path d="M160 105l12 34-9 6 3 6-9 40 3-48z" fill="#cbbb94" />
      {/* far arm with the passport */}
      <path d="M172 136q18 34 16 66l28 22" stroke="#cbbb94" strokeWidth="27" /><path d="M172 136q18 34 16 66l28 22" stroke="#dccfae" strokeWidth="24" />
      <g transform="rotate(14 236 208)"><path d="M224 180l26-5 3 34-24 4z" fill="#fff6e4" /><path d="M229 186l14-3M230 193l8-1.500" stroke="#c8583a" strokeWidth="2.500" /><rect x="219" y="191" width="34" height="44" rx="4" fill="#7c2f3c" /><circle cx="236" cy="208" r="6.500" stroke="#f2a516" strokeWidth="2" /><path d="M229 224h14" stroke="#f2a516" strokeWidth="2" /></g>
      <path d="M219 225l5 2" stroke="#fffaf0" strokeWidth="23" strokeLinecap="butt" /><path d="M227 229l7 2" stroke="#b97545" strokeWidth="17" /><path d="M231 221l13 3M232 229l13 2M230 237l11 1" stroke="#c98455" strokeWidth="6.500" />
      {/* near side of the blazer */}
      <path d="M114 103c-26 6-37 24-38 54l-5 108q36 14 73 6l-5-62-14-60z" fill="#f6ecd6" />
      <path d="M114 103l-8 6 12 32-9 8 28 60 2-2-12-56z" fill="#e4d6b9" /><path d="M84 236l30 3" stroke="#d9caa6" strokeWidth="4" /><circle cx="131" cy="222" r="3" fill="#b99b5e" />
      {/* badge */}
      <path d="M121 112l14 84M157 112l-20 84" stroke="#1c5a58" strokeWidth="4" /><rect x="122" y="194" width="28" height="36" rx="4" fill="#fff" /><path d="M129 213v-7a7 7 0 0 1 14 0v7z" fill="#f2a516" /><path d="M128 219h16M130 224h11" stroke="#1c5a58" strokeWidth="2.500" />
      {/* head */}
      <g className="agent-look">
      <g key={`head-${turn}`} className={turn > 0 ? "agent-nod" : undefined}><path d="M120 84l-3 24q18 16 40 0l-2-22z" fill="#a9683f" />
      <path d="M117 97l-6 8 20 20 9-10zM156 98l6 7-13 19-9-9z" fill="#fff" />
      <ellipse cx="112" cy="62" rx="8" ry="10" fill="#b97545" /><path d="M111 58q-4 4 0 9" stroke="#9a5a33" strokeWidth="2" />
      <path d="M113 42c-2 30 6 56 30 57 20 0 31-17 32-40 1-26-12-40-32-40-18 0-29 8-30 23z" fill="#c98455" />
      <path d="M113 62c2 22 11 37 30 37 18 0 28-13 31-30-4 9-8 11-11 9-6-3-17-3-23 1-10 4-20-4-22-17z" fill="#142322" opacity=".2" />
      <path d="M110 62c-14-30 2-58 34-57 9-6 38 2 34 27-1 8-3 11-5 15-1-9-5-14-12-17-12 5-26 4-35 1-3 8-4 14-5 25z" fill="#142322" /><path d="M124 18q14-9 32-5" stroke="#3b5450" strokeWidth="3" />
      <g className="agent-blink"><ellipse cx="146" cy="55" rx="3" ry="4" fill="#142322" /><ellipse cx="166" cy="54" rx="2.800" ry="4" fill="#142322" /></g>
      <path d="M139 46q6-4 12-1M161 45q5-3 9 0" stroke="#142322" strokeWidth="3" /><path d="M158 56q6 8 2 12-2 1-5 0" stroke="#9a5a33" strokeWidth="2.500" />
      <path d="M143 77q12 4 23-2-2 12-11 13-9 0-12-11z" fill="#fff" stroke="#7c3a25" strokeWidth="1.500" /><circle cx="135" cy="71" r="5" fill="#d9774f" opacity=".45" /></g>
      </g>
      {/* arm */}
      <g className="agent-aim">
      <g key={`arm-${turn}`} className={turn > 0 ? "agent-throw" : "agent-raise"}><path d="M106 143l66 26 68-43" stroke="#d2c298" strokeWidth="36" /><path d="M106 140l66 26 68-43" stroke="#f6ecd6" strokeWidth="33" /><path d="M160 172l10-4M166 176l9-6" stroke="#dccfae" strokeWidth="2.500" />
      <path d="M240 123l10-6" stroke="#fffaf0" strokeWidth="27" strokeLinecap="butt" /><path d="M251 116l5-3" stroke="#f2a516" strokeWidth="24" strokeLinecap="butt" />
      {/* An open hand, palm up, with the thumb on top */}
        <g transform="translate(257 112) rotate(-31)">
          <path d="M9-5q6-6 8-16" stroke="#b97545" strokeWidth="8.500" />
          <path data-fingertip="" d="M-3-9q17-2 31 0l20 3q6 1 5 5-1 5-7 6l-17 3q-16 4-32 1z" fill="#c98455" />
          <path d="M31-3l19 1M30 3l17-1" stroke="#a9683f" strokeWidth="1.500" />
        </g></g>
      </g>
      </g>
    </svg>
  )
}
