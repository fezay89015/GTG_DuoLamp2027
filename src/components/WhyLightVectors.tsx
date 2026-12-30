/**
 * Fine-line sacred vector illustrations matching each secondary card's copy in WhyLightSection.
 */

export function WealthAndLoveVector() {
  return (
    <svg
      viewBox="0 0 220 132"
      className="h-32 w-full max-w-[220px] overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wl-both-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5c36d" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#f29eb0" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wl-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe7b0" />
          <stop offset="100%" stopColor="#e58d35" />
        </linearGradient>
        <linearGradient id="wl-rose" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd1dc" />
          <stop offset="100%" stopColor="#e26d85" />
        </linearGradient>
      </defs>

      <circle cx="110" cy="66" r="58" fill="url(#wl-both-glow)" />

      {/* Interlocking sacred halo rings */}
      <circle cx="84" cy="66" r="36" stroke="url(#wl-gold)" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="84" cy="66" r="29" stroke="#f5c36d" strokeOpacity="0.18" strokeDasharray="3 4" strokeWidth="1" />

      <circle cx="136" cy="66" r="36" stroke="url(#wl-rose)" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="136" cy="66" r="29" stroke="#f29eb0" strokeOpacity="0.18" strokeDasharray="3 4" strokeWidth="1" />

      {/* Left: Ingot / Fortune Coin (財神爺 / 麵包) */}
      <g transform="translate(80, 66)">
        <circle cx="0" cy="0" r="17" stroke="url(#wl-gold)" strokeWidth="1.6" fill="#160904" fillOpacity="0.55" />
        <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.2" stroke="url(#wl-gold)" strokeWidth="1.4" />
        <path d="M-21 15C-14 21 14 21 21 15" stroke="url(#wl-gold)" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Right: Red-Thread Heart Knot (月老 / 愛情) */}
      <g transform="translate(140, 66)">
        <path
          d="M0 14C-14 4 -18 -5 -18 -10C-18 -16 -13 -20 -8 -20C-3.5 -20 -1 -17 0 -14C1 -17 3.5 -20 8 -20C13 -20 18 -16 18 -10C18 -5 14 4 0 14Z"
          stroke="url(#wl-rose)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill="#1b080e"
          fillOpacity="0.55"
        />
        <path d="M-6 -4C-2 1 2 1 6 -4" stroke="url(#wl-rose)" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.85" />
      </g>

      {/* Center sparkling union star */}
      <path
        d="M110 53L112.2 63.8L123 66L112.2 68.2L110 79L107.8 68.2L97 66L107.8 63.8L110 53Z"
        fill="#fff5dc"
        fillOpacity="0.92"
      />
    </svg>
  );
}

const NINE_GLYPHS = ['燈', '斗', '籤', '劍', '尺', '剪', '秤', '鏡', '傘'];

export function NineArtifactsVector() {
  return (
    <svg
      viewBox="0 0 220 132"
      className="h-32 w-full max-w-[220px] overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wl-nine-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5c36d" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wl-nine-line" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe5ad" />
          <stop offset="100%" stopColor="#df842c" />
        </linearGradient>
      </defs>

      <circle cx="110" cy="66" r="62" fill="url(#wl-nine-glow)" />
      <circle cx="110" cy="66" r="56" stroke="url(#wl-nine-line)" strokeOpacity="0.3" strokeWidth="1" />
      <circle cx="110" cy="66" r="60" stroke="#f5c36d" strokeOpacity="0.14" strokeDasharray="2 5" strokeWidth="1" />

      {NINE_GLYPHS.map((char, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 76 + col * 34;
        const y = 32 + row * 34;
        return (
          <g key={char} transform={`translate(${x}, ${y})`}>
            <rect
              x="-13"
              y="-13"
              width="26"
              height="26"
              rx="7"
              fill="#160a06"
              fillOpacity="0.78"
              stroke="#e5c185"
              strokeOpacity="0.46"
              strokeWidth="1.15"
            />
            <text
              x="0"
              y="4.5"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#f3dfc4"
            >
              {char}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function YearlyProtectionVector() {
  return (
    <svg
      viewBox="0 0 220 132"
      className="h-32 w-full max-w-[220px] overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wl-shield-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59b4c" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#b8201a" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wl-shield-line" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe8ba" />
          <stop offset="55%" stopColor="#f59b4c" />
          <stop offset="100%" stopColor="#c93828" />
        </linearGradient>
      </defs>

      <circle cx="110" cy="66" r="58" fill="url(#wl-shield-glow)" />

      {/* Yearly cycle orbital arc */}
      <circle cx="110" cy="66" r="46" stroke="url(#wl-shield-line)" strokeOpacity="0.28" strokeDasharray="6 4" strokeWidth="1.2" />
      <circle cx="110" cy="20" r="3" fill="#ffe2a4" />
      <circle cx="156" cy="66" r="2.2" fill="#f59b4c" fillOpacity="0.7" />
      <circle cx="110" cy="112" r="2.2" fill="#f59b4c" fillOpacity="0.55" />
      <circle cx="64" cy="66" r="2.2" fill="#f59b4c" fillOpacity="0.7" />

      {/* Sacred Shield */}
      <path
        d="M110 30L138 41V66C138 83 125.5 96.5 110 103C94.5 96.5 82 83 82 66V41L110 30Z"
        fill="#1a0706"
        fillOpacity="0.7"
        stroke="url(#wl-shield-line)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M110 38L130 46V65C130 77.5 121 88 110 93.5C99 88 90 77.5 90 65V46L110 38Z"
        stroke="#f5c36d"
        strokeOpacity="0.28"
        strokeWidth="1"
      />

      {/* Checkmark for 平安順心 */}
      <path
        d="M99 65.5L106.5 73L122 57"
        stroke="#fff3d2"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ThreeDeitiesVector() {
  return (
    <svg
      viewBox="0 0 240 132"
      className="h-32 w-full max-w-[240px] overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wl-tri-gold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5c36d" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wl-tri-amber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59b4c" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wl-tri-rose" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f29eb0" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft harmonious connecting arc behind the 3 guardian emblems */}
      <path
        d="M46 66Q120 28 194 66"
        stroke="#f5c36d"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="3 4"
      />

      {/* Left Medallion: 財神爺 (Golden Coin) */}
      <g transform="translate(46, 62)">
        <circle cx="0" cy="0" r="32" fill="url(#wl-tri-gold)" />
        <circle cx="0" cy="0" r="22" fill="#170c06" fillOpacity="0.88" stroke="#f5c36d" strokeOpacity="0.72" strokeWidth="1.25" />
        <circle cx="0" cy="0" r="17" stroke="#f5c36d" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="0" cy="0" r="9.5" stroke="#ffe4a4" strokeWidth="1.4" />
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="0.8" stroke="#ffe4a4" strokeWidth="1.15" />
        <text x="0" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f5deb3">財神爺</text>
      </g>

      {/* Center Medallion: 太歲星君 (Protective Shield Crest, elevated) */}
      <g transform="translate(120, 48)">
        <circle cx="0" cy="0" r="36" fill="url(#wl-tri-amber)" />
        <circle cx="0" cy="0" r="25" fill="#1a0906" fillOpacity="0.92" stroke="#f5b062" strokeOpacity="0.86" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="19.5" stroke="#f5c36d" strokeOpacity="0.24" strokeWidth="1" />
        <path
          d="M0 -11.5L9.5 -7.5V1C9.5 7 5.4 11.2 0 13.5C-5.4 11.2 -9.5 7 -9.5 1V-7.5L0 -11.5Z"
          stroke="#fff0cb"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="0" r="2.1" fill="#ffe2a4" />
        <text x="0" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff0c8">太歲星君</text>
      </g>

      {/* Right Medallion: 月下老人 (Heart & Red Thread) */}
      <g transform="translate(194, 62)">
        <circle cx="0" cy="0" r="32" fill="url(#wl-tri-rose)" />
        <circle cx="0" cy="0" r="22" fill="#1a080d" fillOpacity="0.88" stroke="#f29eb0" strokeOpacity="0.76" strokeWidth="1.25" />
        <circle cx="0" cy="0" r="17" stroke="#f29eb0" strokeOpacity="0.22" strokeWidth="1" />
        <path
          d="M0 8.5C-7.2 3.4 -9.5 -1.4 -9.5 -4.6C-9.5 -7.9 -7 -10.2 -4.1 -10.2C-1.8 -10.2 -0.6 -8.6 0 -7.2C0.6 -8.6 1.8 -10.2 4.1 -10.2C7 -10.2 9.5 -7.9 9.5 -4.6C9.5 -1.4 7.2 3.4 0 8.5Z"
          stroke="#ffd1dc"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <text x="0" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f6c7d3">月下老人</text>
      </g>
    </svg>
  );
}

const DIAL_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

export function LunarCareVector() {
  return (
    <svg
      viewBox="0 0 260 190"
      className="h-[164px] w-full max-w-[260px] overflow-visible sm:h-[178px] sm:max-w-[270px]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wl-dial-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe5a0" stopOpacity="0.42" />
          <stop offset="42%" stopColor="#f59b4c" stopOpacity="0.16" />
          <stop offset="74%" stopColor="#b84a1e" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#050203" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wl-dial-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe8b8" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#f59b4c" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffe8b8" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="wl-flame-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff4d1" />
          <stop offset="55%" stopColor="#f5a248" />
          <stop offset="100%" stopColor="#cf4b1e" />
        </linearGradient>
      </defs>

      {/* Soft ambient sanctuary aura */}
      <circle cx="130" cy="95" r="90" fill="url(#wl-dial-halo)" />

      {/* Outer concentric watch-style lunar cycle ring */}
      <circle cx="130" cy="95" r="76" stroke="url(#wl-dial-ring)" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="130" cy="95" r="64" stroke="url(#wl-dial-ring)" strokeOpacity="0.7" strokeWidth="1.2" />
      <circle cx="130" cy="95" r="44" stroke="#f5c36d" strokeOpacity="0.22" strokeDasharray="2 4" strokeWidth="1" />

      {/* Subtle 24 radial calendar tick marks */}
      {DIAL_TICKS.map((deg) => {
        const isMajor = deg === 0 || deg === 90 || deg === 180 || deg === 270;
        const r1 = isMajor ? 68 : 71;
        const r2 = 76;
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={130 + Math.cos(rad) * r1}
            y1={95 + Math.sin(rad) * r1}
            x2={130 + Math.cos(rad) * r2}
            y2={95 + Math.sin(rad) * r2}
            stroke="#f5c36d"
            strokeOpacity={isMajor ? '0.85' : '0.28'}
            strokeWidth={isMajor ? '1.5' : '0.9'}
            strokeLinecap="round"
          />
        );
      })}

      {/* Center Sanctuary Oil Lamp */}
      <g transform="translate(130, 95)">
        <circle cx="0" cy="0" r="32" fill="#180a05" fillOpacity="0.88" stroke="#f5c36d" strokeOpacity="0.5" strokeWidth="1.1" />
        {/* Delicate oil-lamp vessel */}
        <path
          d="M-16 11C-12 19 -6 22 0 22C6 22 12 19 16 11H-16Z"
          fill="#261108"
          stroke="#f5c36d"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <line x1="-18" y1="11" x2="18" y2="11" stroke="#ffe1a0" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="-7" y1="22" x2="7" y2="22" stroke="#f5c36d" strokeWidth="1.2" strokeLinecap="round" />
        {/* Inner radiant flame */}
        <path
          d="M0 -18C6.5 -9 10.5 -2.5 10.5 2.8C10.5 7.4 6 10.5 0 10.5C-6 10.5 -10.5 7.4 -10.5 2.8C-10.5 -2.5 -6.5 -9 0 -18Z"
          fill="url(#wl-flame-outer)"
        />
        <path
          d="M0 -7C2.8 -2.4 4.5 0.6 4.5 3.4C4.5 6.1 2.5 8 0 8C-2.5 8 -4.5 6.1 -4.5 3.4C-4.5 0.6 -2.8 -2.4 0 -7Z"
          fill="#fff9e8"
        />
      </g>

      {/* Left Orbital Node: 農曆初一 (Crescent Moon at 9 o'clock) */}
      <g transform="translate(66, 95)">
        <circle cx="0" cy="0" r="16" fill="#140905" stroke="#f5c36d" strokeOpacity="0.8" strokeWidth="1.25" />
        <path d="M2 -7A7 7 0 1 0 2 7A5.3 5.3 0 1 1 2 -7Z" fill="#ffe5a3" />
        <text x="-38" y="4" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f5deb3">初一</text>
      </g>

      {/* Right Orbital Node: 農曆十五 (Full Moon at 3 o'clock) */}
      <g transform="translate(194, 95)">
        <circle cx="0" cy="0" r="16" fill="#140905" stroke="#f5c36d" strokeOpacity="0.8" strokeWidth="1.25" />
        <circle cx="0" cy="0" r="7" fill="#ffe7ad" />
        <circle cx="0" cy="0" r="10.5" stroke="#ffe7ad" strokeOpacity="0.32" strokeDasharray="1.8 2.4" strokeWidth="0.9" />
        <text x="38" y="4" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f5deb3">十五</text>
      </g>

      {/* Top & Bottom subtle dial annotations */}
      <text x="130" y="10" textAnchor="middle" fontSize="9.5" letterSpacing="2" fill="#e8cba0" fillOpacity="0.85">
        高功道長加持
      </text>
      <text x="130" y="186" textAnchor="middle" fontSize="9.5" letterSpacing="2" fill="#f5c36d" fillOpacity="0.9">
        全年長明不斷
      </text>
    </svg>
  );
}
