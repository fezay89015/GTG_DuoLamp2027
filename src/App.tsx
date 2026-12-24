import { ExternalLink, Instagram, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ComparisonSection } from './components/ComparisonSection';
import { EmberBackdropCanvas } from './components/EmberBackdropCanvas';
import { HeroSection } from './components/HeroSection';
import { LoveDouStage } from './components/LoveDouStage';
import { Navbar } from './components/Navbar';
import { ThreeLampsStage } from './components/ThreeLampsStage';
import { WealthDouStage } from './components/WealthDouStage';
import { WhyLightSection } from './components/WhyLightSection';
import { GTG_LAMP_URL, SITE_META } from './config/scrollytelling';
import { usePrefersReducedMotion } from './hooks/useReducedMotion';

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function App() {
  const [igNoticeOpen, setIgNoticeOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const glideActiveRef = useRef(false);
  const glideRafRef = useRef(0);

  const smoothScrollTo = useCallback(
    (targetY: number, duration = 700) => {
      cancelAnimationFrame(glideRafRef.current);
      if (reducedMotion) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        return;
      }
      const startY = window.scrollY;
      const dist = targetY - startY;
      if (Math.abs(dist) < 4) return;

      glideActiveRef.current = true;
      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        window.scrollTo(0, startY + dist * easeInOutCubic(t));
        if (t < 1) {
          glideRafRef.current = requestAnimationFrame(step);
        } else {
          window.setTimeout(() => {
            glideActiveRef.current = false;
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
    const why = document.getElementById('section-why-light');
    const compare = document.getElementById('section-compare');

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
      topOf(why),
      topOf(compare),
    ].filter((y, idx, arr) => idx === 0 || y > arr[idx - 1] + 80);
  }, []);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      if (sectionId === 'section-artifacts') {
        const wealthEl = document.getElementById('section-wealth');
        if (wealthEl) {
          const rect = wealthEl.getBoundingClientRect();
          const travel = Math.max(0, rect.height - window.innerHeight);
          smoothScrollTo(window.scrollY + rect.top + travel * 0.96, 760);
          return;
        }
      }
      const target = document.getElementById(sectionId);
      if (target) {
        smoothScrollTo(
          Math.round(target.getBoundingClientRect().top + window.scrollY),
          720
        );
      }
    },
    [smoothScrollTo]
  );

  // Desktop one-scroll chapter glide ABOVE #section-compare; 100% free scrolling AT/BELOW #section-compare
  useEffect(() => {
    if (reducedMotion) return;

    const onWheel = (e: WheelEvent) => {
      if (igNoticeOpen) return;
      // Ignore horizontal scroll / zoom pinch gestures
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (Math.abs(e.deltaY) < 16) return;

      const compareEl = document.getElementById('section-compare');
      if (!compareEl) return;
      const compareTop =
        compareEl.getBoundingClientRect().top + window.scrollY;

      const currentY = window.scrollY;
      // Inside or below comparison section: allow completely free native scrolling!
      if (currentY >= compareTop - 10) {
        // Only smoothly step back up to WhyLight if user is right at top edge scrolling upward
        if (e.deltaY < 0 && currentY <= compareTop + 12) {
          e.preventDefault();
          if (!glideActiveRef.current) {
            const stops = getChapterStops();
            const prevStop = [...stops].reverse().find((s) => s < currentY - 40);
            if (prevStop !== undefined) smoothScrollTo(prevStop, 680);
          }
        }
        return;
      }

      // If currently mid-glide, consume trailing inertial ticks smoothly
      if (glideActiveRef.current) {
        e.preventDefault();
        return;
      }

      const stops = getChapterStops();
      if (e.deltaY > 0) {
        const nextStop = stops.find((s) => s > currentY + 45);
        if (nextStop !== undefined) {
          e.preventDefault();
          smoothScrollTo(nextStop, 680);
        }
      } else {
        const prevStop = [...stops].reverse().find((s) => s < currentY - 45);
        if (prevStop !== undefined) {
          e.preventDefault();
          smoothScrollTo(prevStop, 680);
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      cancelAnimationFrame(glideRafRef.current);
    };
  }, [getChapterStops, igNoticeOpen, reducedMotion, smoothScrollTo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && igNoticeOpen) {
        setIgNoticeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [igNoticeOpen]);

  return (
    <div className="relative min-h-screen w-full bg-[#050203] text-[#faf6f2] selection:bg-[#e04d1f]/35 selection:text-white">
      {/* Background Tapered Firelight & Ember Wisps Accelerated by Scroll Velocity */}
      <EmberBackdropCanvas />

      <Navbar onNavigate={handleNavigate} />

      <main className="relative z-10">
        <HeroSection
          onJumpCompare={() => handleNavigate('section-compare')}
          onOpenInstagramPlaceholder={() => setIgNoticeOpen(true)}
        />

        <WealthDouStage />

        <LoveDouStage />

        <ThreeLampsStage />

        <WhyLightSection />

        <ComparisonSection />
      </main>

      <footer className="relative z-10 border-t border-white/[0.08] bg-[#040102]/95 px-[6%] py-12 text-xs text-[#a89993]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-sm font-semibold text-[#faf6f2]">
              {SITE_META.templeName} · {SITE_META.campaignTitle}
            </p>
            <p className="mt-2 text-[#b5a39b]">{SITE_META.subtitle}</p>
            <div className="mt-4 space-y-1 text-[#8f7f78]">
              <p>廟宇地址：{SITE_META.address}</p>
              <p>聯絡方式：{SITE_META.contact}</p>
              <p>服務時間：{SITE_META.serviceHours}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-x-6 gap-y-3 md:col-span-6 md:justify-end">
            <button
              type="button"
              onClick={() => handleNavigate('section-wealth')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              平安財利斗
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-love')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              姻緣斗
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-artifacts')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              九大法器
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-lamps')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              光明燈 / 月老燈
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-taisui')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              太歲燈
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-why-light')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              為什麼點燈
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('section-compare')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              規格比較
            </button>
            <button
              type="button"
              onClick={() => setIgNoticeOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-[#eb7a88] transition-colors hover:text-[#ffb4be]"
            >
              <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              <span>IG 貼文</span>
            </button>
            <a
              href={GTG_LAMP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#f59b4c] transition-colors hover:text-[#ffd299]"
            >
              <span>立即安奉</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {igNoticeOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ig-modal-title"
        >
          <div className="surface-liquid-glass relative w-full max-w-md rounded-3xl p-6 text-[#faf6f2] shadow-2xl">
            <button
              type="button"
              onClick={() => setIgNoticeOpen(false)}
              aria-label="關閉 IG 貼文視窗"
              className="btn-glass-secondary absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#b5a39b] transition-colors hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eb7a88]/15 text-[#eb7a88]">
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#eb7a88]">
                  INSTAGRAM POST · 預留連結按鈕
                </p>
                <h3 id="ig-modal-title" className="text-lg font-bold">
                  廣天宮 IG 官方貼文預留位
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm leading-[1.7] text-[#b5a39b]">
              此「IG 貼文」按鈕已預先設定完成。待您的專屬 Instagram 貼文網址上線後，只要將網址填入即可直接外連跳轉。
            </p>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIgNoticeOpen(false)}
                className="btn-glass-secondary cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-[#faf6f2]"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
