// What stands around the TV in LivingRoom.jsx. All of it is drawing, softer than the TV and the
// man, so that those two stay the first things to look at. The movements are in index.css.

// The wall with its panels, the warm light of the lamp, the floor and the rug
export function Walls() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-2 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(42%_60%_at_9%_74%,rgb(242_165_22/0.3),transparent),linear-gradient(180deg,#0a2f33,#124a48)]" />
      <div className="absolute inset-x-0 bottom-[17%] top-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(11rem-2px),rgb(0_0_0/0.14)_calc(11rem-2px)_calc(11rem-1px),rgb(255_255_255/0.06)_calc(11rem-1px)_11rem)] md:bottom-[14%]" />
      <div className="absolute inset-x-0 bottom-0 h-[17%] bg-[linear-gradient(180deg,#4a3323,#2b1d15)] md:h-[14%]">
        <div className="absolute inset-x-0 top-0 h-2.5 -translate-y-full bg-[#1c5f5b] shadow-[0_-1px_0_rgb(255_255_255/0.14)]" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(100deg,transparent_0_8.900rem,rgb(0_0_0/0.28)_8.900rem_9rem)]" />
        <div className="absolute left-[24%] right-[4%] top-[34%] h-[70%] rounded-[50%] bg-[#8e4532] shadow-[inset_0_0_0_0.5rem_#8e4532,inset_0_0_0_0.65rem_rgb(246_190_110/0.55)] max-md:left-[-10%]" />
      </div>
    </div>
  )
}

// An evening by the sea, with a plane that comes by every now and then
export function DuskWindow({ className }) {
  return (
    <div aria-hidden="true" className={className}>
      <div className="relative size-full overflow-hidden rounded-t-full border-[0.5rem] border-b-0 border-[#d9caa6] bg-[#36406f] shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_0_4rem_rgb(248_170_110/0.28)] max-sm:border-[0.3rem] max-sm:border-b-0">
        <svg viewBox="0 0 300 440" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="dusk" x2="0" y2="1">
              <stop stopColor="#2b3566" /><stop offset=".4" stopColor="#7d5a8c" /><stop offset=".7" stopColor="#ec8a6c" /><stop offset="1" stopColor="#fbc877" />
            </linearGradient>
            <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#d9816a" /><stop offset=".35" stopColor="#6b5a83" /><stop offset="1" stopColor="#24385f" /></linearGradient>
          </defs>
          <path d="M0 0h300v300H0z" fill="url(#dusk)" />
          <g fill="#fff"><circle cx="86" cy="70" r="1.600" /><circle cx="140" cy="38" r="1.300" /><circle cx="206" cy="64" r="1.700" /><circle cx="176" cy="104" r="1.200" /><circle cx="112" cy="118" r="1.200" /></g>
          <circle cx="196" cy="292" r="58" fill="#fde3a0" opacity=".28" /><circle cx="196" cy="292" r="36" fill="#fff0c4" />
          <g className="room-cloud" fill="#f7b59b" opacity=".75"><path d="M30 196q8-14 24-9 12-17 31-6 17-3 19 15z" /><path d="M196 162q6-10 18-6 9-12 23-4 12-2 14 10z" opacity=".7" /></g>
          <g className="room-plane"><path d="M-96 0H-8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".5" /><path d="M-8-2h20q7 1 9 3-2 2-9 2H2l-8 9h-4l4-9h-5l-3 4h-3l2-6-2-6h3l3 3z" fill="#fff" /></g>
          <path d="M0 300h300v140H0z" fill="url(#sea)" />
          <path d="M0 300q30-34 66-24 26-22 54 2 18 6 26 22z" fill="#54476f" /><path d="M236 300q18-20 36-13 14-8 28-3v16z" fill="#5d4a72" />
          <g className="room-shine" stroke="#ffe0a3" strokeWidth="3" strokeLinecap="round"><path d="M172 312h50M180 324h32M168 337h42M184 351h30M176 367h24" /></g>
          <path d="M0 440v-46q60-30 128-10 84 26 172 4v52z" fill="#122b3a" />
          <path d="M62 402q-4-70 14-128" stroke="#122b3a" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path className="room-palm" d="M76 276q-34-26-58 2 28-12 58-2zm0 0q-24-42-60-34 36 6 60 34zm0 0q2-46 42-48-34 16-42 48zm0 0q34-30 62-4-32-8-62 4zm0 0q34-2 46 34-18-26-46-34zm0 0q-26 8-30 36 8-24 30-36z" fill="#122b3a" />
        </svg>
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-[#d9caa6] max-sm:w-1" />
        <span className="absolute inset-x-0 top-[46%] h-1.5 bg-[#d9caa6] max-sm:h-1" />
      </div>
      <span className="absolute -inset-x-3 bottom-0 h-3 translate-y-full rounded-[3px] bg-[#eadcbb] shadow-[0_0.4rem_0.8rem_rgb(0_0_0/0.35)]" />
    </div>
  )
}

// The cabinet with the globe, the lamp and the books, and a plant next to it
export function Cabinet({ className }) {
  return (
    <svg viewBox="0 0 330 250" preserveAspectRatio="xMinYMax meet" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <defs>
        <clipPath id="globe"><circle cx="206" cy="92" r="35" /></clipPath>
        <radialGradient id="lamp"><stop stopColor="#ffd98a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="108" cy="80" r="88" fill="url(#lamp)" />
      {/* Lamp */}
      <path d="M108 82v64M92 148h32" stroke="#d9caa6" strokeWidth="5" /><path d="M86 42h44l16 44H70z" fill="#ffdf9a" /><path d="M70 86h76" stroke="#f2a516" strokeWidth="4" />
      {/* Globe */}
      <path d="M176 60a45 45 0 1 0 66 62" stroke="#c99a4a" strokeWidth="4" /><path d="M206 138v10M186 149h40" stroke="#c99a4a" strokeWidth="6" />
      <circle cx="206" cy="92" r="35" fill="#4fa3a8" />
      <g clipPath="url(#globe)">
        <g className="room-globe" fill="#f3e4bd">
          {[0, 110].map((x) => <path key={x} transform={`translate(${x} 0)`} d="M172 72q12-14 26-8 8 8-4 16-2 12-12 10-10-6-10-18zm22 32q12-2 12 8-4 16-10 14-8-10-2-22zm34-38q18-8 32 2 8 12-8 14-4 14-14 10-14-14-10-26zm10 38q10 0 10 9-6 14-11 9-5-10 1-18z" />)}
        </g>
        <path d="M206 57a35 35 0 0 1 0 70 44 44 0 0 0 0-70z" fill="#0b3231" opacity=".28" />
      </g>
      {/* Books */}
      <path d="M252 136h56v12h-56z" fill="#c8583a" /><path d="M256 125h48v11h-48z" fill="#f3e4bd" /><path d="M250 115h50v10h-50z" fill="#2f8380" /><path d="M262 142h16M262 120h12" stroke="#fff6e4" strokeWidth="2" />
      {/* Cabinet */}
      <path d="M66 152h252v84H66z" fill="#8a5a38" /><path d="M60 148h264v8H60z" fill="#a87148" /><path d="M76 166h112v60H76zM198 166h110v60H198z" fill="#7a4d2f" /><path d="M176 190v12M210 190v12" stroke="#f2c36b" strokeWidth="4" /><path d="M82 236v12M302 236v12" stroke="#5e3a23" strokeWidth="7" />
      {/* Plant */}
      <g className="room-plant" fill="#3f9a72"><path d="M32 196q-40-40-22-92 26 38 22 92z" /><path d="M32 196q-6-70 30-104 8 58-30 104z" fill="#57b184" /><path d="M32 196Q-4 180-2 148q30 14 34 48zM34 196q14-40 42-42-6 34-42 42z" fill="#2f7f5e" /></g>
      <path d="M12 196h42l-6 52H18z" fill="#f3e4bd" /><path d="M14 212h38" stroke="#c8583a" strokeWidth="5" />
    </svg>
  )
}
