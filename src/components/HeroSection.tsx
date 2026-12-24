import { ExternalLink } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL } from '../config/scrollytelling';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { startStagedPreload } from '../utils/stagedPreloader';

interface HeroSectionProps {
  onJumpCompare: () => void;
}

const SEAL_EMBLEM_SRC = '/assets/aistudio/Gemini_Generated_Image_4eb7dd6bdd1e2ced_7f544aec.jpeg';

export function HeroSection({ onJumpCompare }: HeroSectionProps) {
  const [sealFailed, setSealFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const lineARef = useRef<HTMLDivElement | null>(null);
  const cornerLogoRef = useRef<HTMLDivElement | null>(null);

  // Sequential staged preload: Logo & 平安財利斗 (frame 0 & 17) first -> 姻緣斗 -> 燈座實拍
  useEffect(() => {
    startStagedPreload();
  }, []);

  // Gentle damped scroll parallax via direct DOM refs (zero React re-renders)
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let currentNorm = 0;

    const tick = () => {
      const targetNorm = Math.min(1.15, window.scrollY / Math.max(1, window.innerHeight));
      currentNorm += (targetNorm - currentNorm) * 0.08;
      if (lineARef.current) {
        lineARef.current.style.transform = `translate3d(${currentNorm * -52}px, 0, 0)`;
      }
      if (cornerLogoRef.current) {
        cornerLogoRef.current.style.transform = `translate3d(${currentNorm * 18}px, ${currentNorm * -18}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  return (
    <section
      id="section-hero"
      className="relative z-10 flex min-h-[100svh] w-full items-start overflow-hidden px-[6%] pt-[17svh] pb-12 sm:items-center sm:pt-20 sm:pb-10"
    >
      {/* Dramatic Diagonal Corner-Bleed Glowing "趙" Emblem (Restored Original Poster Aesthetic, Uncovered) */}
      {!sealFailed && (
        <div
          ref={cornerLogoRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3svh] -right-[10vw] z-[2] h-[44svh] w-[44svh] select-none will-change-transform sm:-bottom-[10vh] sm:-right-[6vw] sm:h-[68vh] sm:w-[68vh] lg:-bottom-[12vh] lg:-right-[3vw] lg:h-[84vh] lg:w-[84vh]"
        >
          {/* Warm Amber Back Glow */}
          <div
            className="animate-orb-a absolute inset-[8%] rounded-full opacity-55 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 162, 62, 0.28) 0%, rgba(196, 72, 24, 0.12) 52%, transparent 78%)',
            }}
          />

          {/* Full Unclipped Emblem Blended Into Dark Obsidian */}
          <img
            src={SEAL_EMBLEM_SRC}
            alt="台中廣天宮 五路財神趙公明 聖徽"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setSealFailed(true)}
            className="relative z-10 h-full w-full object-contain mix-blend-screen opacity-95"
          />

          {/* Soft Outer-Edge Black Gradient Blend Only (Keeps Emblem Bright & Clear) */}
          <div
            className="absolute inset-0 z-20"
            style={{
              background:
                'radial-gradient(circle at 46% 45%, transparent 44%, rgba(5, 2, 3, 0.42) 70%, #050203 94%)',
            }}
          />
        </div>
      )}

      {/* Soft Section-Bottom Black Fade For Corner-Bleed Logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-24 bg-gradient-to-t from-[#050203] via-[#050203]/58 to-transparent"
      />

      {/* Subtle Editorial Gradient Hairline */}
      <div
        ref={lineARef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-[28%] z-[3] h-px w-[52vw] will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(245, 185, 92, 0.28) 48%, rgba(241, 199, 125, 0.05) 100%)',
        }}
      />

      {/* Diagonal Upper-Left Editorial Copy (Leaves Bottom-Right Free For Glowing "趙" Seal) */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        <div className="flex max-w-2xl flex-col items-start text-left">
          <p className="mb-3 text-[0.84rem] font-semibold tracking-[0.16em] text-[#f59b4c] md:text-[0.88rem]">
            台中廣天宮 · 年度祈福旗艦發布
          </p>

          <h1 className="text-[clamp(3rem,6.8vw,5.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-keynote-silver [text-wrap:balance]">
            年 <span className="text-keynote-vermilion">Duo</span> 斗燈。
          </h1>

          <p className="mt-3.5 text-[clamp(1.2rem,2.5vw,2rem)] font-semibold tracking-[-0.02em] text-[#f3e5da] [text-wrap:balance]">
            一盞守財，一盞惜緣。
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> </span>
            雙倍光輝，一次圓滿。
          </p>

          {/* Tight Side-by-Side Buttons (Zero Excess Gap, Never Covers Bottom-Right "趙" Seal) */}
          <div className="mt-6 flex flex-row flex-nowrap items-center gap-2.5 sm:mt-9 sm:gap-3.5">
            <a
              href={GTG_LAMP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-5 py-2.5 text-[0.85rem] font-semibold text-white transition-all duration-200 active:scale-[0.98] sm:gap-2 sm:px-7 sm:py-3 sm:text-[0.94rem]"
            >
              <span>立即安奉</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-90 sm:h-4 sm:w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onJumpCompare}
              className="btn-glass-secondary inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer rounded-full px-4 py-2.5 text-[0.83rem] font-medium text-[#faf6f2] transition-all duration-200 active:scale-[0.98] sm:px-6 sm:py-3 sm:text-[0.92rem]"
            >
              比較全系列規格
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
