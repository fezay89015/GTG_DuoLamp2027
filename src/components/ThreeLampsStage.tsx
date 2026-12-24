import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL, LAMP_ASSETS } from '../config/scrollytelling';
import { BLESSING_PRODUCTS } from '../data/products';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 經典三燈同場演出（實拍燈底＋燈神先浮現＋太歲星君牌位壓軸現身）：
 * 進入畫面即自動流暢播完完整演出（約 1.85 秒），不需卡卡手動硬捲。
 * 1. 光明燈底／月老燈底自左右兩側滑入
 * 2. 光明燈神／月老燈神先行於金色拱框內浮現並點亮光暈
 * 3. 太歲星君牌位最後自後方深處（縮小＋柔焦）浮出至前景中央
 */
export function ThreeLampsStage() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const animRafRef = useRef<number>(0);

  const brightLamp = BLESSING_PRODUCTS.find((p) => p.id === 'bright-lamp')!;
  const taisuiLamp = BLESSING_PRODUCTS.find((p) => p.id === 'taisui-lamp')!;
  const yuelaoLamp = BLESSING_PRODUCTS.find((p) => p.id === 'yuelao-lamp')!;

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const startPlayback = () => {
      cancelAnimationFrame(animRafRef.current);
      const startTime = performance.now();
      const duration = 1850;
      const tick = (now: number) => {
        const t = clamp01((now - startTime) / duration);
        setProgress(t);
        if (t < 1) {
          animRafRef.current = requestAnimationFrame(tick);
        }
      };
      animRafRef.current = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startPlayback();
        } else {
          cancelAnimationFrame(animRafRef.current);
          setProgress(0);
        }
      },
      { threshold: 0.28 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animRafRef.current);
    };
  }, [reducedMotion]);

  // Step 1: Side lamp bases slide inward cleanly
  const sideEnter = easeOutCubic(clamp01(progress / 0.34));
  const leftX = (1 - sideEnter) * -90;
  const rightX = (1 - sideEnter) * 90;

  // Step 2: 光明燈神 & 月老燈神 emerge & illuminate EARLY (before 太歲燈 appears)
  const deityEnter = easeOutCubic(clamp01((progress - 0.16) / 0.32));
  const deityY = (1 - deityEnter) * 16;
  const deityScale = 0.92 + deityEnter * 0.08;

  // Step 3: Center 安奉太歲燈 emerges AFTER both side deities are visible
  const centerEnter = easeOutCubic(clamp01((progress - 0.44) / 0.42));
  const centerScale = 0.34 + centerEnter * 0.66;
  const centerY = (1 - centerEnter) * -28;
  const centerBlur = (1 - centerEnter) * 10;
  const centerOpacity = clamp01(centerEnter * 1.25);

  // Step 4: Titles & CTAs reveal crisply
  const labelOpacity = clamp01((progress - 0.68) / 0.26);

  return (
    <section
      id="section-lamps"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] items-center overflow-hidden border-b border-white/[0.08] px-[3%] py-20 md:px-[5%] md:py-24"
    >
      <span id="section-taisui" className="sr-only" aria-hidden="true" />

      {/* Concentric Hairline Rings Behind Triad */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[50vh] w-[50vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f59b4c]/18 will-change-transform md:h-[58vh] md:w-[58vh]"
        style={{
          transform: `translate(-50%, -50%) scale(${0.82 + centerEnter * 0.24})`,
          opacity: 0.25 + centerEnter * 0.52,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[72vh] w-[72vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b8201a]/20 will-change-transform md:h-[82vh] md:w-[82vh]"
        style={{
          transform: `translate(-50%, -50%) scale(${0.92 + sideEnter * 0.12})`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(184, 32, 26, 0.22) 0%, rgba(224, 77, 31, 0.1) 42%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px]">
        <div className="mx-auto max-w-2xl px-2 text-center">
          <h2 className="text-[clamp(1.65rem,4vw,3.15rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#faf6f2]">
            光明燈、太歲與月老燈
          </h2>
          <p className="mt-2 text-[0.8rem] leading-[1.6] text-[#c2b0a8] md:mt-2.5 md:text-[0.96rem] md:leading-[1.7]">
            一盞照見前途、一盞平穩流年、一盞牽起良緣。
          </p>
        </div>

        {/* 3-Column Triad side-by-side on both Mobile & Desktop */}
        <div className="mt-8 grid grid-cols-3 items-end gap-2 sm:gap-4 md:mt-12 md:gap-8">
          {/* LEFT: 光明燈 — Real Base + Emerging 光明燈神 */}
          <div
            style={{
              transform: `translate3d(${leftX}px, 0, 0)`,
              opacity: sideEnter,
            }}
            className="relative z-20 flex flex-col items-center text-center will-change-transform"
          >
            <div className="relative flex aspect-[947/720] w-full max-w-[260px] items-center justify-center md:max-w-[300px]">
              {/* Warm Golden Back Halo Lighting Up With Deity */}
              <div
                aria-hidden="true"
                style={{ opacity: deityEnter }}
                className="pointer-events-none absolute inset-[-14%] rounded-full blur-2xl"
              >
                <div
                  className="h-full w-full rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 224, 150, 0.42) 0%, rgba(245, 130, 41, 0.16) 52%, transparent 76%)',
                  }}
                />
              </div>

              {/* Shared Real 燈底 Base */}
              <img
                src={LAMP_ASSETS.base}
                alt="廣天宮 光明燈 燈座"
                referrerPolicy="no-referrer"
                className="absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_36px_rgba(245,152,56,0.28)]"
              />

              {/* 光明燈神 Emerging Inside Golden Arch */}
              <img
                src={LAMP_ASSETS.brightDeity}
                alt="廣天宮 光明燈 五路財神聖像"
                referrerPolicy="no-referrer"
                style={{
                  opacity: deityEnter,
                  transform: `translate3d(0, ${deityY}px, 0) scale(${deityScale})`,
                }}
                className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain drop-shadow-[0_0_18px_rgba(255,214,128,0.45)] will-change-transform"
              />
            </div>

            <div style={{ opacity: labelOpacity }} className="mt-3 flex flex-col items-center md:mt-4">
              <h3 className="text-[0.95rem] font-bold text-[#faf6f2] sm:text-xl md:text-[1.75rem]">
                {brightLamp.name}
              </h3>
              <p className="mt-1 hidden max-w-xs text-xs leading-[1.7] text-[#c7b6ae] md:block md:text-sm">
                {brightLamp.guardianDirection}。
              </p>
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-secondary mt-2.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full border-[#f5b062]/45 px-2.5 py-1.5 text-[0.68rem] font-semibold text-[#ffe5bf] transition-all active:scale-[0.98] md:mt-4 md:gap-1.5 md:px-5 md:py-2 md:text-xs"
              >
                <span className="md:hidden">點亮</span>
                <span className="hidden md:inline">點亮光明燈</span>
                <ArrowUpRight className="h-3 w-3 text-[#f5b062] md:h-3.5 md:w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* CENTER: 安奉太歲燈 — Real 4x Cutout Plaque Emerging From Depth */}
          <div
            style={{
              transform: `translate3d(0, ${centerY}px, 0) scale(${centerScale})`,
              opacity: centerOpacity,
              filter: centerBlur > 0.2 ? `blur(${centerBlur.toFixed(1)}px)` : 'none',
            }}
            className="relative z-10 flex flex-col items-center text-center will-change-transform md:pb-2"
          >
            <div className="relative flex aspect-[1010/1146] w-full max-w-[180px] items-center justify-center sm:max-w-[230px] md:max-w-[270px]">
              <div
                aria-hidden="true"
                style={{ opacity: centerOpacity }}
                className="pointer-events-none absolute inset-[-18%] rounded-full blur-3xl"
              >
                <div
                  className="h-full w-full rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(245, 130, 41, 0.45) 0%, rgba(184, 32, 26, 0.26) 52%, transparent 78%)',
                  }}
                />
              </div>

              <img
                src={LAMP_ASSETS.taisui}
                alt="廣天宮 安奉太歲燈 實體牌位"
                referrerPolicy="no-referrer"
                className="relative z-10 h-full w-full object-contain drop-shadow-[0_20px_42px_rgba(224,77,31,0.4)]"
              />
            </div>

            <div style={{ opacity: labelOpacity }} className="mt-3 flex flex-col items-center md:mt-4">
              <h3 className="text-[1rem] font-bold text-keynote-gold sm:text-xl md:text-[1.75rem]">
                <span className="md:hidden">太歲燈</span>
                <span className="hidden md:inline">{taisuiLamp.name}</span>
              </h3>
              <p className="mt-1 hidden max-w-xs text-xs leading-[1.7] text-[#d4c3bb] md:block md:text-sm">
                {taisuiLamp.guardianDirection}。合併平安財利斗贈「財源管進」。
              </p>
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-primary mt-2.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-[0.68rem] font-semibold text-white transition-all active:scale-[0.98] md:mt-4 md:gap-1.5 md:px-6 md:py-2 md:text-xs"
              >
                <span className="md:hidden">安奉</span>
                <span className="hidden md:inline">立即安奉太歲</span>
                <ArrowUpRight className="h-3 w-3 md:h-3.5 md:w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* RIGHT: 月老燈 — Real Base + Emerging 月老燈神 */}
          <div
            style={{
              transform: `translate3d(${rightX}px, 0, 0)`,
              opacity: sideEnter,
            }}
            className="relative z-20 flex flex-col items-center text-center will-change-transform"
          >
            <div className="relative flex aspect-[947/720] w-full max-w-[260px] items-center justify-center md:max-w-[300px]">
              {/* Warm Rose-Gold Back Halo Lighting Up With Deity */}
              <div
                aria-hidden="true"
                style={{ opacity: deityEnter }}
                className="pointer-events-none absolute inset-[-14%] rounded-full blur-2xl"
              >
                <div
                  className="h-full w-full rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 198, 212, 0.42) 0%, rgba(235, 122, 136, 0.16) 52%, transparent 76%)',
                  }}
                />
              </div>

              {/* Shared Real 燈底 Base */}
              <img
                src={LAMP_ASSETS.base}
                alt="廣天宮 月老燈 燈座"
                referrerPolicy="no-referrer"
                className="absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_18px_36px_rgba(235,122,136,0.28)]"
              />

              {/* 月老燈神 Emerging Inside Golden Arch */}
              <img
                src={LAMP_ASSETS.yuelaoDeity}
                alt="廣天宮 月老燈 月老星君聖像"
                referrerPolicy="no-referrer"
                style={{
                  opacity: deityEnter,
                  transform: `translate3d(0, ${deityY}px, 0) scale(${deityScale})`,
                }}
                className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain drop-shadow-[0_0_18px_rgba(242,158,176,0.45)] will-change-transform"
              />
            </div>

            <div style={{ opacity: labelOpacity }} className="mt-3 flex flex-col items-center md:mt-4">
              <h3 className="text-[0.95rem] font-bold text-[#faf6f2] sm:text-xl md:text-[1.75rem]">
                {yuelaoLamp.name}
              </h3>
              <p className="mt-1 hidden max-w-xs text-xs leading-[1.7] text-[#c7b6ae] md:block md:text-sm">
                {yuelaoLamp.guardianDirection}。
              </p>
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-secondary mt-2.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full border-[#f29eb0]/45 px-2.5 py-1.5 text-[0.68rem] font-semibold text-[#ffe0e8] transition-all active:scale-[0.98] md:mt-4 md:gap-1.5 md:px-5 md:py-2 md:text-xs"
              >
                <span className="md:hidden">點亮</span>
                <span className="hidden md:inline">點亮月老燈</span>
                <ArrowUpRight className="h-3 w-3 text-[#f29eb0] md:h-3.5 md:w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
