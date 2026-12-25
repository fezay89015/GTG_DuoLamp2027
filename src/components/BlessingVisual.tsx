import { useState } from 'react';
import {
  LAMP_ASSETS,
  LOVE_DOU_FRAMES,
  WEALTH_DOU_FRAMES,
} from '../config/scrollytelling';
import { BlessingId } from '../data/products';

interface BlessingVisualProps {
  id: BlessingId;
  className?: string;
}

export function BlessingVisual({ id, className = 'h-48' }: BlessingVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (id === 'wealth-dou' && failedSrc !== WEALTH_DOU_FRAMES[0]) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(245,130,41,0.34) 0%, rgba(184,32,26,0.14) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <img
          src={WEALTH_DOU_FRAMES[0]}
          alt="廣天宮 平安財利斗 實體斗燈"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(WEALTH_DOU_FRAMES[0])}
          className="relative z-10 h-full w-auto object-contain drop-shadow-[0_18px_32px_rgba(224,77,31,0.35)]"
        />
      </div>
    );
  }

  if (id === 'love-dou') {
    if (failedSrc !== LOVE_DOU_FRAMES[0]) {
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                'radial-gradient(circle closest-side, rgba(235,122,136,0.34) 0%, rgba(184,32,26,0.14) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
            }}
          />
          <img
            src={LOVE_DOU_FRAMES[0]}
            alt="廣天宮 姻緣斗 實體斗燈"
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(LOVE_DOU_FRAMES[0])}
            className="relative z-10 h-full w-auto object-contain saturate-[1.38] contrast-[1.1] brightness-[1.06] drop-shadow-[0_18px_32px_rgba(235,122,136,0.34)]"
          />
        </div>
      );
    }

    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(235,122,136,0.3) 0%, rgba(184,32,26,0.12) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <svg viewBox="0 0 180 220" className="relative z-10 h-full w-auto" aria-label="姻緣斗 意象光雕">
          <defs>
            <linearGradient id="roseCanopy" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffcfd5" />
              <stop offset="50%" stopColor="#eb7a88" />
              <stop offset="100%" stopColor="#9e1b2d" />
            </linearGradient>
            <linearGradient id="roseBowl" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#461b22" />
              <stop offset="100%" stopColor="#1b080b" />
            </linearGradient>
            <radialGradient id="roseFlame" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7e6" />
              <stop offset="45%" stopColor="#ff8e9e" />
              <stop offset="100%" stopColor="#eb7a88" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="18" r="5" fill="#f1c77d" />
          <path d="M84 26 L96 26 L93 34 L87 34 Z" fill="#f1c77d" />
          <path d="M52 46 Q90 28 128 46 L124 78 Q90 84 56 78 Z" fill="url(#roseCanopy)" />
          <path d="M56 78 L124 78" stroke="#f1c77d" strokeWidth="2.5" />
          <path
            d="M58 79 L58 92 M66 79 L66 93 M74 80 L74 94 M82 80 L82 94 M90 80 L90 95 M98 80 L98 94 M106 80 L106 94 M114 79 L114 93 M122 79 L122 92"
            stroke="#f1c77d"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="76" y="88" width="28" height="58" rx="4" fill="#f7ebe6" opacity="0.92" />
          <text x="90" y="114" textAnchor="middle" fill="#8f2d3c" fontSize="11" fontWeight="700">
            姻
          </text>
          <text x="90" y="130" textAnchor="middle" fill="#8f2d3c" fontSize="11" fontWeight="700">
            緣
          </text>
          <circle cx="80" cy="126" r="22" fill="none" stroke="#f1c77d" strokeWidth="2.2" opacity="0.75" />
          <circle cx="100" cy="126" r="22" fill="none" stroke="#eb7a88" strokeWidth="2.2" opacity="0.85" />
          <circle cx="90" cy="134" r="18" fill="url(#roseFlame)" />
          <path d="M90 120 Q97 132 90 142 Q83 132 90 120 Z" fill="#fff3dc" />
          <path d="M46 150 Q90 144 134 150 Q144 178 124 198 L56 198 Q36 178 46 150 Z" fill="url(#roseBowl)" stroke="#eb7a88" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="48" y="198" width="84" height="10" rx="4" fill="#2d1216" />
          <path d="M74 174 C74 166, 86 166, 90 174 C94 182, 106 182, 106 174 C106 166, 94 166, 90 174 C86 182, 74 182, 74 174 Z" fill="none" stroke="#f1c77d" strokeWidth="2.4" />
        </svg>
      </div>
    );
  }

  if (id === 'bright-lamp' && failedSrc !== LAMP_ASSETS.brightFull) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(245,176,98,0.3) 0%, rgba(224,77,31,0.11) 44%, rgba(224,77,31,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <img
          src={LAMP_ASSETS.brightFull}
          alt="廣天宮 光明燈 實體燈座"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(LAMP_ASSETS.brightFull)}
          className="relative z-10 h-full w-auto object-contain drop-shadow-[0_14px_28px_rgba(245,176,98,0.32)]"
        />
      </div>
    );
  }

  if (id === 'taisui-lamp' && failedSrc !== LAMP_ASSETS.taisui) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(232,184,109,0.28) 0%, rgba(184,32,26,0.14) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <img
          src={LAMP_ASSETS.taisui}
          alt="廣天宮 安奉太歲燈 實體牌位"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(LAMP_ASSETS.taisui)}
          className="relative z-10 h-full w-auto object-contain drop-shadow-[0_14px_28px_rgba(224,77,31,0.34)]"
        />
      </div>
    );
  }

  if (id === 'yuelao-lamp' && failedSrc !== LAMP_ASSETS.yuelaoFull) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(242,158,176,0.3) 0%, rgba(184,32,26,0.11) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <img
          src={LAMP_ASSETS.yuelaoFull}
          alt="廣天宮 月老燈 實體燈座"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(LAMP_ASSETS.yuelaoFull)}
          className="relative z-10 h-full w-auto object-contain drop-shadow-[0_14px_28px_rgba(242,158,176,0.32)]"
        />
      </div>
    );
  }

  if (id === 'wealth-lamp' && failedSrc !== LAMP_ASSETS.wealthLamp) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(245,155,76,0.34) 0%, rgba(184,32,26,0.15) 44%, rgba(184,32,26,0.03) 72%, rgba(5,2,3,0) 100%)',
          }}
        />
        <img
          src={LAMP_ASSETS.wealthLamp}
          alt="廣天宮 財神燈 實體燈座"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(LAMP_ASSETS.wealthLamp)}
          className="relative z-10 h-full w-auto object-contain drop-shadow-[0_14px_28px_rgba(245,130,41,0.36)]"
        />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[145%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            'radial-gradient(circle closest-side, rgba(245,176,98,0.28) 0%, rgba(224,77,31,0.1) 44%, rgba(224,77,31,0.03) 72%, rgba(5,2,3,0) 100%)',
        }}
      />
      <svg viewBox="0 0 180 220" className="relative z-10 h-full w-auto" aria-label="光明燈 意象光雕">
        <defs>
          <radialGradient id="brightCoreFallback" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#ffd494" />
            <stop offset="100%" stopColor="#e04d1f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="64" y="53" width="52" height="106" rx="8" fill="#1c0d07" fillOpacity="0.78" stroke="#f1c77d" strokeWidth="2" />
        <circle cx="90" cy="105" r="34" fill="url(#brightCoreFallback)" />
      </svg>
    </div>
  );
}
