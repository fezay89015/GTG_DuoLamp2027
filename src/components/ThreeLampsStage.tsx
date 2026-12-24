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
 * 經典三燈主舞台＋左上懸掛財神燈＋時尚神聖平面圓形舞台地板（進場僅播一次）：
 * 左光明燈、中太歲燈（視覺主軸）、右月老燈；財神燈懸掛於光明燈與太歲燈之間的上方。
 */
export function ThreeLampsStage() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const animRafRef = useRef<number>(0);
  const hasPlayedRef = useRef<boolean>(false);

  const brightLamp = BLESSING_PRODUCTS.find((p) => p.id === 'bright-lamp')!;
  const taisuiLamp = BLESSING_PRODUCTS.find((p) => p.id === 'taisui-lamp')!;
  const wealthLamp = BLESSING_PRODUCTS.find((p) => p.id === 'wealth-lamp')!;
  const yuelaoLamp = BLESSING_PRODUCTS.find((p) => p.id === 'yuelao-lamp')!;

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      hasPlayedRef.current = true;
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const startPlayback = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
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
        if (entry.isIntersecting && !hasPlayedRef.current) {
          startPlayback();
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animRafRef.current);
    };
  }, [reducedMotion]);

  // Step 1: Side lamp bases (光明燈 & 月老燈) slide inward
  const sideEnter = easeOutCubic(clamp01(progress / 0.34));
  const leftX = (1 - sideEnter) * -44;
  const rightX = (1 - sideEnter) * 44;

  // Step 2: 光明燈神 & 月老燈神 emerge EARLY (before center 太歲燈)
  const deityEnter = easeOutCubic(clamp01((progress - 0.16) / 0.32));
  const deityY = (1 - deityEnter) * 14;
  const deityScale = 0.92 + deityEnter * 0.08;

  // Step 3: Center 太歲燈 emerges majestically
  const centerEnter = easeOutCubic(clamp01((progress - 0.4) / 0.4));
  const centerScale = 0.5 + centerEnter * 0.5;
  const centerY = (1 - centerEnter) * -18;
  const centerBlur = (1 - centerEnter) * 7;
  const centerOpacity = clamp01(centerEnter * 1.25);

  // Step 4: Hanging 財神燈 gently descends from above between 光明燈 & 太歲燈
  const hangEnter = easeOutCubic(clamp01((progress - 0.48) / 0.38));
  const hangY = (1 - hangEnter) * -36;

  // Step 5: Titles & CTAs reveal crisply
  const labelOpacity = clamp01((progress - 0.66) / 0.26);

  return (
    <section
      id="section-lamps"
      ref={sectionRef}
      className="relative z-10 flex min-h-0 flex-col justify-start overflow-hidden border-b border-white/[0.08] px-[3%] pt-[68px] pb-12 sm:min-h-[100svh] sm:justify-center sm:px-[5%] sm:pt-[72px] sm:pb-10"
    >
      <span id="section-taisui" className="sr-only" aria-hidden="true" />

      {/* Concentric Hairline Aura Behind Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[54%] h-[44vh] w-[44vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f59b4c]/16 will-change-transform md:h-[58vh] md:w-[58vh]"
        style={{
          transform: `translate(-50%, -50%) scale(${0.84 + centerEnter * 0.2})`,
          opacity: 0.25 + centerEnter * 0.48,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[54%] h-[68vh] w-[68vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b8201a]/18 will-change-transform md:h-[82vh] md:w-[82vh]"
        style={{
          transform: `translate(-50%, -50%) scale(${0.92 + sideEnter * 0.1})`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 58% at 50% 54%, rgba(184, 32, 26, 0.2) 0%, rgba(224, 77, 31, 0.09) 42%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1260px]">
        <div className="mx-auto max-w-3xl px-2 text-center">
          <h2 className="text-[clamp(1.38rem,3.1vw,2.55rem)] font-bold leading-[1.2] tracking-[-0.025em] text-[#faf6f2]">
            光明燈 / 財神燈 / 太歲燈 / 月老燈
          </h2>
          <p className="mt-1.5 text-[0.78rem] leading-[1.55] text-[#c2b0a8] md:mt-2 md:text-[0.94rem] md:leading-[1.65]">
            照見前途、招聚財氣、平穩流年、牽起良緣。
          </p>
        </div>

        {/* Dedicated Ceremonial Stage: Hanging 財神燈 (Full Same Scale, Suspended Cleanly in Upper-Left Gap) + Classic 3-Lamp Trio + Flat Sacred Circular Floor */}
        <div className="relative mx-auto mt-2 pt-[180px] sm:mt-3 sm:pt-[220px] md:mt-5 md:pt-[118px] lg:pt-[132px]">
          {/* Hanging 財神燈 (Upper-Left Gap Between 光明燈 & 太歲燈) */}
          <div
            style={{
              opacity: hangEnter,
              transform: `translate3d(-50%, ${hangY}px, 0)`,
            }}
            className="absolute left-[33%] top-0 z-30 flex flex-col items-center will-change-transform"
          >
            <div className="animate-lamp-sway flex flex-col items-center">
              {/* Slender Gold-Gradient Hanging Cord */}
              <div
                aria-hidden="true"
                className="h-5 w-px bg-gradient-to-b from-[#f5c36d]/0 via-[#f5c36d]/55 to-[#f5c36d]/95 md:h-6"
              />
              {/* Tiny brass hanging ring dot */}
              <div
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#f5c36d] shadow-[0_0_8px_rgba(245,195,109,0.9)]"
              />
              <div className="relative -mt-0.5 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-24%] rounded-full blur-2xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 192, 86, 0.4) 0%, rgba(212, 54, 28, 0.16) 56%, transparent 78%)',
                  }}
                />
                <img
                  src={LAMP_ASSETS.wealthLamp}
                  alt="廣天宮 財神燈 實體懸掛燈座"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[116px] w-auto object-contain drop-shadow-[0_16px_30px_rgba(245,130,41,0.48)] sm:h-[150px] md:h-[168px] lg:h-[188px]"
                />
              </div>
            </div>

            {/* Compact label + CTA neatly anchored beside/under the hanging lamp */}
            <div
              style={{ opacity: labelOpacity }}
              className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f5c36d]/30 bg-[#120605]/80 px-2.5 py-0.5 backdrop-blur-md sm:gap-2 sm:px-3 sm:py-1"
            >
              <span className="text-[0.68rem] font-bold tracking-wide text-keynote-gold sm:text-xs">
                {wealthLamp.name}
              </span>
              <span aria-hidden="true" className="h-2.5 w-px bg-[#f5c36d]/30" />
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[0.64rem] font-semibold text-[#ffe5bf] transition-colors hover:text-white sm:text-[0.7rem]"
              >
                <span>點亮</span>
                <ArrowUpRight className="h-2.5 w-2.5 text-[#f5c36d] sm:h-3 sm:w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 3-Lamp Trio + Flat Sacred Circular Floor (Exact Base Alignment Across All Screens) */}
          <div>
            {/* Row 1: Lamp Visuals Grounded Directly on the Flat Sacred Circular Floor */}
            <div className="relative pb-2 sm:pb-3">
              {/* Flat, Stylish, Sacred Monotone Gradient Circular Stage Floor (NO 3D Block) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-5 left-1/2 z-0 h-[56px] w-[100%] max-w-[1060px] -translate-x-1/2 sm:-bottom-7 sm:h-[78px] md:-bottom-10 md:h-[108px] lg:-bottom-11 lg:h-[120px]"
              >
                {/* Soft monotone warm-gold/obsidian floor glow disc */}
                <div
                  className="absolute inset-0 rounded-[50%]"
                  style={{
                    background:
                      'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(245, 195, 109, 0.22) 0%, rgba(196, 128, 58, 0.1) 46%, rgba(120, 48, 22, 0.03) 68%, transparent 78%)',
                  }}
                />
                {/* Outer ultra-fine hairline elliptical ring */}
                <div className="absolute inset-x-[4%] inset-y-[10%] rounded-[50%] border border-[#f1c77d]/22" />
                {/* Inner ultra-fine concentric hairline ring */}
                <div className="absolute inset-x-[18%] inset-y-[26%] rounded-[50%] border border-[#f1c77d]/15" />
                {/* Subtle horizontal light reflection line */}
                <div className="absolute left-1/2 top-1/2 h-px w-[46%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#f5c36d]/24 to-transparent" />
              </div>

              <div className="relative z-10 grid grid-cols-3 items-end gap-1.5 sm:gap-4 md:gap-8 lg:gap-12">
                {/* Left Lamp Visual: 光明燈 */}
                <div
                  style={{
                    transform: `translate3d(${leftX}px, 0, 0)`,
                    opacity: sideEnter,
                  }}
                  className="relative flex h-[116px] w-full items-end justify-center will-change-transform sm:h-[150px] md:h-[172px] lg:h-[192px]"
                >
                  <div
                    aria-hidden="true"
                    style={{ opacity: deityEnter }}
                    className="pointer-events-none absolute inset-[-10%] rounded-full blur-2xl"
                  >
                    <div
                      className="h-full w-full rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255, 224, 150, 0.38) 0%, rgba(245, 130, 41, 0.12) 55%, transparent 78%)',
                      }}
                    />
                  </div>
                  <div className="relative flex aspect-[947/720] h-[94%] max-w-full items-center justify-center">
                    <img
                      src={LAMP_ASSETS.base}
                      alt="廣天宮 光明燈 燈座"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
                    />
                    <img
                      src={LAMP_ASSETS.brightDeity}
                      alt="廣天宮 光明燈 五路財神聖像"
                      referrerPolicy="no-referrer"
                      style={{
                        opacity: deityEnter,
                        transform: `translate3d(0, ${deityY}px, 0) scale(${deityScale})`,
                      }}
                      className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain drop-shadow-[0_0_16px_rgba(255,214,128,0.45)] will-change-transform"
                    />
                  </div>
                </div>

                {/* Center Hero Lamp Visual: 太歲燈 */}
                <div
                  style={{
                    transform: `translate3d(0, ${centerY}px, 0) scale(${centerScale})`,
                    opacity: centerOpacity,
                    filter: centerBlur > 0.2 ? `blur(${centerBlur.toFixed(1)}px)` : 'none',
                  }}
                  className="relative flex h-[132px] w-full items-end justify-center will-change-transform sm:h-[172px] md:h-[198px] lg:h-[222px]"
                >
                  <div
                    aria-hidden="true"
                    style={{ opacity: centerOpacity }}
                    className="pointer-events-none absolute inset-[-12%] rounded-full blur-3xl"
                  >
                    <div
                      className="h-full w-full rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(245, 130, 41, 0.42) 0%, rgba(184, 32, 26, 0.22) 55%, transparent 78%)',
                      }}
                    />
                  </div>
                  <img
                    src={LAMP_ASSETS.taisui}
                    alt="廣天宮 安奉太歲燈 實體牌位"
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-full w-auto max-w-full object-contain drop-shadow-[0_18px_34px_rgba(224,77,31,0.42)]"
                  />
                </div>

                {/* Right Lamp Visual: 月老燈 */}
                <div
                  style={{
                    transform: `translate3d(${rightX}px, 0, 0)`,
                    opacity: sideEnter,
                  }}
                  className="relative flex h-[116px] w-full items-end justify-center will-change-transform sm:h-[150px] md:h-[172px] lg:h-[192px]"
                >
                  <div
                    aria-hidden="true"
                    style={{ opacity: deityEnter }}
                    className="pointer-events-none absolute inset-[-10%] rounded-full blur-2xl"
                  >
                    <div
                      className="h-full w-full rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255, 198, 212, 0.38) 0%, rgba(235, 122, 136, 0.12) 55%, transparent 78%)',
                      }}
                    />
                  </div>
                  <div className="relative flex aspect-[947/720] h-[94%] max-w-full items-center justify-center">
                    <img
                      src={LAMP_ASSETS.base}
                      alt="廣天宮 月老燈 燈座"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
                    />
                    <img
                      src={LAMP_ASSETS.yuelaoDeity}
                      alt="廣天宮 月老燈 月老星君聖像"
                      referrerPolicy="no-referrer"
                      style={{
                        opacity: deityEnter,
                        transform: `translate3d(0, ${deityY}px, 0) scale(${deityScale})`,
                      }}
                      className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain drop-shadow-[0_0_16px_rgba(242,158,176,0.45)] will-change-transform"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Synchronized Titles, Descriptions & CTAs */}
            <div
              style={{ opacity: labelOpacity }}
              className="relative z-20 mt-4 grid grid-cols-3 items-stretch gap-1.5 text-center sm:mt-6 sm:gap-4 md:mt-7 md:gap-8 lg:gap-12"
            >
              <article className="flex h-full flex-col items-center">
                <h3 className="text-[0.95rem] font-bold text-[#faf6f2] sm:text-lg md:text-[1.45rem] lg:text-[1.6rem]">
                  {brightLamp.name}
                </h3>
                <p className="mt-1 hidden max-w-[240px] text-xs leading-[1.65] text-[#c7b6ae] md:block">
                  {brightLamp.guardianDirection}。
                </p>
                <a
                  href={GTG_LAMP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-secondary mt-2.5 inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 rounded-full border-[#f5b062]/45 px-2.5 py-1.5 text-[0.66rem] font-semibold text-[#ffe5bf] transition-all active:scale-[0.98] sm:gap-1 sm:px-4 sm:py-2 sm:text-xs md:mt-auto"
                >
                  <span className="sm:hidden">點亮</span>
                  <span className="hidden sm:inline">點亮光明燈</span>
                  <ArrowUpRight className="h-3 w-3 text-[#f5b062] md:h-3.5 md:w-3.5" aria-hidden="true" />
                </a>
              </article>

              <article className="flex h-full flex-col items-center">
                <h3 className="text-[1.02rem] font-bold text-keynote-gold sm:text-xl md:text-[1.55rem] lg:text-[1.75rem]">
                  <span className="md:hidden">太歲燈</span>
                  <span className="hidden md:inline">{taisuiLamp.name}</span>
                </h3>
                <p className="mt-1 hidden max-w-[260px] text-xs leading-[1.65] text-[#d4c3bb] md:block">
                  {taisuiLamp.guardianDirection}。
                </p>
                <a
                  href={GTG_LAMP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-primary mt-2.5 inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-[0.68rem] font-semibold text-white transition-all active:scale-[0.98] sm:gap-1 sm:px-5 sm:py-2 sm:text-xs md:mt-auto"
                >
                  <span className="sm:hidden">安奉</span>
                  <span className="hidden sm:inline">安奉太歲</span>
                  <ArrowUpRight className="h-3 w-3 md:h-3.5 md:w-3.5" aria-hidden="true" />
                </a>
              </article>

              <article className="flex h-full flex-col items-center">
                <h3 className="text-[0.95rem] font-bold text-[#faf6f2] sm:text-lg md:text-[1.45rem] lg:text-[1.6rem]">
                  {yuelaoLamp.name}
                </h3>
                <p className="mt-1 hidden max-w-[240px] text-xs leading-[1.65] text-[#c7b6ae] md:block">
                  {yuelaoLamp.guardianDirection}。
                </p>
                <a
                  href={GTG_LAMP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-secondary mt-2.5 inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 rounded-full border-[#f29eb0]/45 px-2.5 py-1.5 text-[0.66rem] font-semibold text-[#ffe0e8] transition-all active:scale-[0.98] sm:gap-1 sm:px-4 sm:py-2 sm:text-xs md:mt-auto"
                >
                  <span className="sm:hidden">點亮</span>
                  <span className="hidden sm:inline">點亮月老燈</span>
                  <ArrowUpRight className="h-3 w-3 text-[#f29eb0] md:h-3.5 md:w-3.5" aria-hidden="true" />
                </a>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
