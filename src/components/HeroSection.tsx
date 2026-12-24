import { ExternalLink, Instagram } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL, WEALTH_DOU_FRAMES } from '../config/scrollytelling';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

interface HeroSectionProps {
  onJumpCompare: () => void;
  onOpenInstagramPlaceholder: () => void;
}

const SEAL_EMBLEM_SRC = '/assets/aistudio/Gemini_Generated_Image_4eb7dd6bdd1e2ced_7f544aec.jpeg';

export function HeroSection({
  onJumpCompare,
  onOpenInstagramPlaceholder,
}: HeroSectionProps) {
  const [sealFailed, setSealFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const lineARef = useRef<HTMLDivElement | null>(null);
  const cornerLogoRef = useRef<HTMLDivElement | null>(null);

  // Preload & pre-decode all 360° frames so scrolling is instant without decode stutter
  useEffect(() => {
    const timers: number[] = [];
    WEALTH_DOU_FRAMES.forEach((src, index) => {
      const t = window.setTimeout(() => {
        const img = new Image();
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      }, index * 14);
      timers.push(t);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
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
      className="relative z-10 flex min-h-[100svh] w-full items-center overflow-hidden px-[6%] pt-20 pb-10"
    >
      {/* Upright Corner-Bleed Glowing "趙" Logo With Soft Black Gradient Overlay */}
      {!sealFailed && (
        <div
          ref={cornerLogoRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[7svh] -right-[16vw] z-[2] h-[42svh] w-[42svh] select-none will-change-transform sm:-bottom-[12vh] sm:-right-[8vw] sm:h-[68vh] sm:w-[68vh] lg:-bottom-[14vh] lg:-right-[5vw] lg:h-[82vh] lg:w-[82vh]"
        >
          {/* Warm Amber Back Glow */}
          <div
            className="animate-orb-a absolute inset-[10%] rounded-full opacity-50 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 162, 62, 0.24) 0%, rgba(196, 72, 24, 0.12) 52%, transparent 78%)',
            }}
          />

          {/* Full Unclipped Emblem Blended Into Dark Obsidian */}
          <img
            src={SEAL_EMBLEM_SRC}
            alt="台中廣天宮 五路財神趙公明 聖徽"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setSealFailed(true)}
            className="relative z-10 h-full w-full object-contain mix-blend-screen opacity-90"
          />

          {/* Soft Black Gradient Fade Covering Bottom & Outer Edges */}
          <div
            className="absolute inset-0 z-20"
            style={{
              background:
                'radial-gradient(circle at 46% 44%, transparent 34%, rgba(5, 2, 3, 0.48) 64%, #050203 90%)',
            }}
          />
        </div>
      )}

      {/* Soft Section-Bottom Black Fade For Corner-Bleed Logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-28 bg-gradient-to-t from-[#050203] via-[#050203]/65 to-transparent"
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

      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        <div className="flex max-w-2xl flex-col items-start text-left">
          <p className="mb-3 text-[0.86rem] font-semibold tracking-[0.16em] text-[#f59b4c]">
            台中廣天宮 · 年度祈福旗艦發布
          </p>

          <h1 className="text-[clamp(3.2rem,6.8vw,5.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-keynote-silver [text-wrap:balance]">
            年 <span className="text-keynote-vermilion">Duo</span> 斗燈。
          </h1>

          <p className="mt-4 text-[clamp(1.32rem,2.5vw,2rem)] font-semibold tracking-[-0.02em] text-[#f3e5da] [text-wrap:balance]">
            一盞守財，一盞惜緣。雙倍光輝，一次圓滿。
          </p>

          <p className="mt-5 max-w-xl text-[0.98rem] leading-[1.82] text-[#c2b0a8] md:text-[1.05rem]">
            由「平安財利斗」領銜登場，攜手「姻緣斗」、「光明燈」、「月老燈」與「安奉太歲燈」，庇祐新歲財氣匯聚、流年平安順遂。
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href={GTG_LAMP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-primary inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full px-7 py-3 text-[0.94rem] font-semibold text-white transition-all duration-200 active:scale-[0.98]"
            >
              <span>立即安奉</span>
              <ExternalLink className="h-4 w-4 opacity-90" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onJumpCompare}
              className="btn-glass-secondary whitespace-nowrap shrink-0 cursor-pointer rounded-full px-6 py-3 text-[0.92rem] font-medium text-[#faf6f2] transition-all duration-200 active:scale-[0.98]"
            >
              比較全系列規格
            </button>

            <button
              type="button"
              onClick={onOpenInstagramPlaceholder}
              className="btn-glass-secondary inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer rounded-full px-5 py-3 text-[0.92rem] font-medium text-[#faf6f2] transition-all duration-200 active:scale-[0.98]"
            >
              <Instagram className="h-4 w-4 text-[#eb7a88]" aria-hidden="true" />
              <span>IG 貼文</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
