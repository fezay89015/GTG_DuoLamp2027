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
import { SCROLL_CONTAINER_ID } from './utils/scrollContainer';

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const navLockTimerRef = useRef<number>(0);

  // Dynamically turn off mandatory snap once the user enters 「為什麼需要點燈？」 so long content & ComparisonSection scroll 100% freely
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const syncSnapMode = () => {
      if (container.dataset.navScrolling === '1') return;
      const whyEl = document.getElementById('section-why-light');
      if (!whyEl) return;
      const whyOffsetTop =
        whyEl.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop;
      const inFreeZone = container.scrollTop >= whyOffsetTop - 18;
      container.classList.toggle('snap-disabled', inFreeZone);
    };

    syncSnapMode();
    container.addEventListener('scroll', syncSnapMode, { passive: true });
    window.addEventListener('resize', syncSnapMode);
    return () => {
      container.removeEventListener('scroll', syncSnapMode);
      window.removeEventListener('resize', syncSnapMode);
      window.clearTimeout(navLockTimerRef.current);
    };
  }, []);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const container = scrollContainerRef.current;
      if (!container) return;

      let targetTop = 0;
      if (sectionId === 'section-artifacts') {
        const wealthEl = document.getElementById('section-wealth');
        if (!wealthEl) return;
        const cRect = container.getBoundingClientRect();
        const wRect = wealthEl.getBoundingClientRect();
        const travel = Math.max(0, wRect.height - container.clientHeight);
        targetTop = Math.round(wRect.top - cRect.top + container.scrollTop + travel);
      } else {
        const target = document.getElementById(sectionId);
        if (!target) return;
        const cRect = container.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        targetTop = Math.round(tRect.top - cRect.top + container.scrollTop);
      }

      // Temporarily pause snap while jumping via nav/CTA so smooth scroll lands accurately
      container.dataset.navScrolling = '1';
      container.classList.add('snap-disabled');
      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });

      window.clearTimeout(navLockTimerRef.current);
      navLockTimerRef.current = window.setTimeout(
        () => {
          delete container.dataset.navScrolling;
          const whyEl = document.getElementById('section-why-light');
          if (whyEl) {
            const whyOffsetTop =
              whyEl.getBoundingClientRect().top -
              container.getBoundingClientRect().top +
              container.scrollTop;
            container.classList.toggle(
              'snap-disabled',
              container.scrollTop >= whyOffsetTop - 18
            );
          }
        },
        reducedMotion ? 60 : 850
      );
    },
    [reducedMotion]
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050203] text-[#faf6f2] selection:bg-[#e04d1f]/35 selection:text-white">
      {/* Background Tapered Firelight & Ember Wisps Accelerated by Scroll Velocity */}
      <EmberBackdropCanvas />

      <Navbar onNavigate={handleNavigate} />

      {/* Single Full-Viewport Scroll Container (Native CSS Scroll-Snap Works on Mobile & Desktop & Netlify) */}
      <div
        id={SCROLL_CONTAINER_ID}
        ref={scrollContainerRef}
        className="snap-scroll-container no-scrollbar relative z-10 flex h-[100dvh] w-full flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain"
      >
        <main className="flex w-full flex-col">
          <HeroSection onJumpCompare={() => handleNavigate('section-compare')} />

          <WealthDouStage />

          <LoveDouStage />

          <ThreeLampsStage />

          <WhyLightSection />

          <ComparisonSection />
        </main>

        <footer className="relative z-10 shrink-0 bg-[#040102]/90 px-[6%] py-12 text-xs text-[#a89993]">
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
    </div>
  );
}
