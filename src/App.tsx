import { useCallback, useEffect, useRef } from 'react';
import { ComparisonSection } from './components/ComparisonSection';
import { EmberBackdropCanvas } from './components/EmberBackdropCanvas';
import { HeroSection } from './components/HeroSection';
import { LoveDouStage } from './components/LoveDouStage';
import { Navbar } from './components/Navbar';
import { ThreeLampsStage } from './components/ThreeLampsStage';
import { WealthDouStage } from './components/WealthDouStage';
import { WhyLightSection } from './components/WhyLightSection';
import { BRAND_LOGO_SRC } from './config/scrollytelling';
import { usePrefersReducedMotion } from './hooks/useReducedMotion';

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const glideActiveRef = useRef(false);
  const glideRafRef = useRef(0);

  const smoothScrollTo = useCallback(
    (targetY: number, duration = 740) => {
      cancelAnimationFrame(glideRafRef.current);
      if (reducedMotion) {
        document.documentElement.classList.remove('is-gliding');
        window.scrollTo({ top: targetY, behavior: 'auto' });
        return;
      }
      const startY = window.scrollY;
      const dist = targetY - startY;
      if (Math.abs(dist) < 4) return;

      glideActiveRef.current = true;
      document.documentElement.classList.add('is-gliding');
      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        window.scrollTo({
          top: startY + dist * easeInOutCubic(t),
          behavior: 'instant' as ScrollBehavior,
        });
        if (t < 1) {
          glideRafRef.current = requestAnimationFrame(step);
        } else {
          window.setTimeout(() => {
            glideActiveRef.current = false;
            document.documentElement.classList.remove('is-gliding');
          }, 90);
        }
      };
      glideRafRef.current = requestAnimationFrame(step);
    },
    [reducedMotion]
  );

  const getChapterStops = useCallback((): number[] => {
    const hero = document.getElementById('section-hero');
    const wealth = document.getElementById('section-wealth');
    const love = document.getElementById('section-love');
    const lamps = document.getElementById('section-lamps');

    const topOf = (el: HTMLElement | null) =>
      el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;

    const wealthTop = topOf(wealth);
    const wealthTravel = wealth
      ? Math.max(0, wealth.getBoundingClientRect().height - window.innerHeight)
      : 0;

    return [
      topOf(hero),
      wealthTop,
      Math.round(wealthTop + wealthTravel * 0.96),
      topOf(love),
      topOf(lamps),
    ].filter((y, idx, arr) => idx === 0 || y > arr[idx - 1] + 80);
  }, []);

  const getGlideDuration = useCallback((fromY: number, toY: number): number => {
    const wealth = document.getElementById('section-wealth');
    if (wealth) {
      const wealthTop = Math.round(wealth.getBoundingClientRect().top + window.scrollY);
      const wealthTravel = Math.max(
        0,
        wealth.getBoundingClientRect().height - window.innerHeight
      );
      const wealthArtifacts = Math.round(wealthTop + wealthTravel * 0.96);
      const isWealthToArtifacts =
        Math.abs(fromY - wealthTop) < 120 && Math.abs(toY - wealthArtifacts) < 120;
      const isArtifactsToWealth =
        Math.abs(fromY - wealthArtifacts) < 120 && Math.abs(toY - wealthTop) < 120;
      if (isWealthToArtifacts || isArtifactsToWealth) {
        return 1180;
      }
    }
    return 740;
  }, []);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      if (sectionId === 'section-artifacts') {
        const wealthEl = document.getElementById('section-wealth');
        if (wealthEl) {
          const rect = wealthEl.getBoundingClientRect();
          const travel = Math.max(0, rect.height - window.innerHeight);
          const targetY = window.scrollY + rect.top + travel * 0.96;
          smoothScrollTo(targetY, getGlideDuration(window.scrollY, targetY));
          return;
        }
      }
      const target = document.getElementById(sectionId);
      if (target) {
        smoothScrollTo(
          Math.round(target.getBoundingClientRect().top + window.scrollY),
          740
        );
      }
    },
    [getGlideDuration, smoothScrollTo]
  );

  // One-scroll chapter glide ABOVE #section-why-light; 100% free native scrolling AT/BELOW #section-why-light
  useEffect(() => {
    if (reducedMotion) return;

    const onWheel = (e: WheelEvent) => {
      // Ignore horizontal scroll / zoom pinch gestures
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      // Lowered threshold (6px) so high-precision trackpads & Netlify desktop browsers respond reliably
      if (Math.abs(e.deltaY) < 6) return;

      const whyEl = document.getElementById('section-why-light');
      if (!whyEl) return;
      const whyTop = whyEl.getBoundingClientRect().top + window.scrollY;

      const currentY = window.scrollY;
      // Inside or below 「為什麼需要點燈？」: allow completely free native scrolling!
      if (currentY >= whyTop - 10) {
        if (e.deltaY < 0 && currentY <= whyTop + 14) {
          e.preventDefault();
          if (!glideActiveRef.current) {
            const stops = getChapterStops();
            const prevStop = [...stops].reverse().find((s) => s < currentY - 40);
            if (prevStop !== undefined) smoothScrollTo(prevStop, 740);
          }
        }
        return;
      }

      // If currently mid-glide, consume trailing inertial ticks smoothly
      if (glideActiveRef.current) {
        e.preventDefault();
        return;
      }

      // Check if the user is inside a non-sticky section taller than the viewport; let them scroll freely to view all content
      const vh = window.innerHeight;
      const nonStickyIds = ['section-hero', 'section-love', 'section-lamps'];
      for (const id of nonStickyIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + currentY;
        const bottom = top + el.getBoundingClientRect().height;
        if (currentY >= top - 16 && currentY < bottom - 16) {
          if (e.deltaY > 0 && bottom > currentY + vh + 24) {
            // Still more content below inside this section — allow native scrolling
            return;
          }
          if (e.deltaY < 0 && top < currentY - 24) {
            // Still more content above inside this section — allow native scrolling
            return;
          }
          break;
        }
      }

      const stops = getChapterStops();
      if (e.deltaY > 0) {
        const nextStop = stops.find((s) => s > currentY + 45);
        if (nextStop !== undefined) {
          e.preventDefault();
          smoothScrollTo(nextStop, getGlideDuration(currentY, nextStop));
        } else {
          // Stepping down from lamps section into free-scrolling 「為什麼需要點燈？」
          e.preventDefault();
          smoothScrollTo(Math.round(whyTop), 760);
        }
      } else {
        const prevStop = [...stops].reverse().find((s) => s < currentY - 45);
        if (prevStop !== undefined) {
          e.preventDefault();
          smoothScrollTo(prevStop, getGlideDuration(currentY, prevStop));
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      cancelAnimationFrame(glideRafRef.current);
      document.documentElement.classList.remove('is-gliding');
    };
  }, [getChapterStops, getGlideDuration, reducedMotion, smoothScrollTo]);

  return (
    <div className="relative min-h-screen w-full bg-[#050203] text-[#faf6f2] selection:bg-[#e04d1f]/35 selection:text-white">
      {/* Background Tapered Firelight & Ember Wisps Accelerated by Scroll Velocity */}
      <EmberBackdropCanvas />

      <Navbar onNavigate={handleNavigate} />

      <main className="relative z-10">
        <HeroSection onJumpCompare={() => handleNavigate('section-compare')} />

        <WealthDouStage />

        <LoveDouStage />

        <ThreeLampsStage />

        <WhyLightSection />

        <ComparisonSection />
      </main>

      <footer className="relative z-10 border-t border-white/[0.08] bg-[#040102]/95 px-[6%] py-12 text-xs text-[#a89993]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-6 text-center md:flex-row md:items-end md:justify-between md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <img
              src={BRAND_LOGO_SRC}
              alt="台中廣天宮"
              className="h-8 w-auto object-contain md:h-9"
            />
            <span className="sr-only">台中廣天宮</span>

            <div className="mt-4 space-y-1.5 text-[0.78rem] leading-[1.6] text-[#c7b6ae]">
              <p>Tel. 04-2243 4146 | 0800-221-988</p>
              <p>Fax. 04-2247 6921</p>
              <p>參拜時間 08:00-21:00</p>
              <p>台中市北屯區遼陽五街131號</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 md:items-end">
            <div className="flex items-center gap-3">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/gtg52168"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="台中廣天宮 Instagram"
                className="btn-glass-secondary inline-flex h-10 w-10 items-center justify-center rounded-full text-[#e8dcd6] transition-all hover:border-[#f59b4c]/65 hover:text-white active:scale-[0.95]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-none stroke-current"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" className="fill-current stroke-none" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/gtg52168"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="台中廣天宮 Facebook"
                className="btn-glass-secondary inline-flex h-10 w-10 items-center justify-center rounded-full text-[#e8dcd6] transition-all hover:border-[#f59b4c]/65 hover:text-white active:scale-[0.95]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.3-.1-2.4-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.7v3h2.5V21h3.3z" />
                </svg>
              </a>

              {/* LINE */}
              <a
                href="https://lin.ee/rdvLdYx"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="台中廣天宮 LINE"
                className="btn-glass-secondary inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.72rem] font-bold tracking-wider text-[#e8dcd6] transition-all hover:border-[#f59b4c]/65 hover:text-white active:scale-[0.95]"
              >
                <span>LINE</span>
              </a>
            </div>

            <p className="text-[0.7rem] tracking-wider text-[#8f7f78]">
              © 台中廣天宮 財神開基祖廟 ALL RIGHTS RESERVED
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
