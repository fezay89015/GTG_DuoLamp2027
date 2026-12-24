import { ArrowUpRight } from 'lucide-react';
import { PointerEvent as ReactPointerEvent, useEffect, useRef } from 'react';
import {
  GTG_LAMP_URL,
  LOVE_DOU_FILTER,
  LOVE_DOU_FRAMES,
} from '../config/scrollytelling';
import { BLESSING_PRODUCTS } from '../data/products';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import {
  buildHollowOutline,
  LOVE_OUTLINE_SPECS,
} from '../utils/contourOutline';

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function drawMainDou(canvas: HTMLCanvasElement | null, img: HTMLImageElement) {
  if (!canvas || !img.complete || img.naturalWidth === 0) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cw = canvas.width;
  const ch = canvas.height;
  ctx.save();
  ctx.clearRect(0, 0, cw, ch);

  const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;

  ctx.filter = LOVE_DOU_FILTER;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.filter = 'none';
  ctx.restore();
}

/**
 * 姻緣斗 — 進場同步 360° 旋轉登場（完整 24 張實拍去背圖 00000 → 00458）：
 * 畫面一開始進場便同步滑入並旋轉，就定位時剛好轉至正面（00458），
 * 背後對稱展開左三右三微發光極細空心輪廓線；亦可直接拖曳旋轉細看。
 */
export function LoveDouStage() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const douRef = useRef<HTMLDivElement | null>(null);
  const outlineWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const outlineCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const scratchRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastFrameRef = useRef<number>(-1);
  const animRafRef = useRef<number>(0);
  const hasAutoPlayedRef = useRef<boolean>(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; startFrame: number }>({
    active: false,
    startX: 0,
    startFrame: 0,
  });

  const loveDou = BLESSING_PRODUCTS.find((item) => item.id === 'love-dou')!;

  const renderFrame = (frameIndex: number) => {
    const safeIdx =
      ((frameIndex % LOVE_DOU_FRAMES.length) + LOVE_DOU_FRAMES.length) %
      LOVE_DOU_FRAMES.length;
    const img = imagesRef.current[safeIdx] ?? imagesRef.current[0];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    lastFrameRef.current = safeIdx;
    drawMainDou(mainCanvasRef.current, img);

    if (!scratchRef.current) {
      scratchRef.current = document.createElement('canvas');
    }
    const scratch = scratchRef.current;

    LOVE_OUTLINE_SPECS.forEach((spec, i) => {
      buildHollowOutline(
        outlineCanvasRefs.current[i],
        img,
        spec.color,
        scratch,
        1.1
      );
    });
  };

  const applyRestTransforms = () => {
    const isMobile = window.innerWidth < 768;
    const fanScale = isMobile ? 0.62 : 1;

    if (douRef.current) {
      douRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      douRef.current.style.opacity = '1';
    }
    if (textRef.current) {
      textRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      textRef.current.style.opacity = '1';
    }
    LOVE_OUTLINE_SPECS.forEach((spec, idx) => {
      const el = outlineWrapRefs.current[idx];
      if (!el) return;
      el.style.transform = `translate3d(${spec.offsetX * fanScale}px, ${spec.offsetY * fanScale}px, 0) scale(${spec.scale})`;
      el.style.opacity = `${spec.opacity}`;
    });
  };

  const playFullTurn = () => {
    if (reducedMotion) return;
    cancelAnimationFrame(animRafRef.current);

    const startTime = performance.now();
    // Plays full 24-frame 360° turn right as the section glides into view, landing squarely on front (00458)
    const duration = 1750;
    const totalFrames = LOVE_DOU_FRAMES.length;

    const tick = (now: number) => {
      const rawT = clamp01((now - startTime) / duration);
      const entry = easeOutCubic(clamp01(rawT / 0.58));
      const spinP = easeOutCubic(rawT);
      const frameIdx = Math.min(
        totalFrames - 1,
        Math.round(spinP * (totalFrames - 1))
      );

      if (frameIdx !== lastFrameRef.current) {
        renderFrame(frameIdx);
      }

      const isMobile = window.innerWidth < 768;
      const fanScale = isMobile ? 0.62 : 1;

      if (douRef.current) {
        const dx = isMobile ? 0 : (1 - entry) * 90;
        const dy = isMobile ? (1 - entry) * 32 : 0;
        douRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${0.9 + entry * 0.1})`;
        douRef.current.style.opacity = `${Math.max(0.25, entry)}`;
      }
      if (textRef.current) {
        const tx = isMobile ? 0 : (1 - entry) * -36;
        const ty = isMobile ? (1 - entry) * 20 : 0;
        textRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        textRef.current.style.opacity = `${entry}`;
      }

      LOVE_OUTLINE_SPECS.forEach((spec, idx) => {
        const el = outlineWrapRefs.current[idx];
        if (!el) return;
        const p = easeOutCubic(clamp01((rawT - spec.delay) / 0.45));
        el.style.transform = `translate3d(${(isMobile ? 0 : (1 - entry) * 90) + spec.offsetX * fanScale * p}px, ${(isMobile ? (1 - entry) * 32 : 0) + spec.offsetY * fanScale * p}px, 0) scale(${spec.scale})`;
        el.style.opacity = `${p * spec.opacity}`;
      });

      if (rawT < 1) {
        animRafRef.current = requestAnimationFrame(tick);
      }
    };

    animRafRef.current = requestAnimationFrame(tick);
  };

  // Preload & decode all 24 clean RGBA frames
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = new Array(LOVE_DOU_FRAMES.length).fill(null);

    LOVE_DOU_FRAMES.forEach((src, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[idx] = img;
        if (idx === Math.max(0, lastFrameRef.current)) {
          renderFrame(idx);
        }
      };
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      imagesRef.current[idx] = img;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const sizeCanvases = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (mainCanvasRef.current) {
        mainCanvasRef.current.width = Math.floor(540 * dpr);
        mainCanvasRef.current.height = Math.floor(960 * dpr);
      }
      outlineCanvasRefs.current.forEach((c) => {
        if (!c) return;
        c.width = 360;
        c.height = 640;
      });
      renderFrame(Math.max(0, lastFrameRef.current));
    };

    sizeCanvases();
    window.addEventListener('resize', sizeCanvases);

    // Trigger IMMEDIATELY as the section starts gliding into view (matches 平安財利斗 entry timing)
    const onScrollCheck = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const entering = rect.top < vh * 0.94 && rect.bottom > vh * 0.08;

      if (entering && !hasAutoPlayedRef.current) {
        hasAutoPlayedRef.current = true;
        playFullTurn();
      } else if (!entering && hasAutoPlayedRef.current) {
        hasAutoPlayedRef.current = false;
        cancelAnimationFrame(animRafRef.current);
        lastFrameRef.current = -1;
      }
    };

    onScrollCheck();
    window.addEventListener('scroll', onScrollCheck, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollCheck);
      cancelAnimationFrame(animRafRef.current);
      window.removeEventListener('resize', sizeCanvases);
    };
  }, [reducedMotion]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    cancelAnimationFrame(animRafRef.current);
    applyRestTransforms();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startFrame: Math.max(0, lastFrameRef.current),
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    const frameStep = Math.round(deltaX / 10);
    renderFrame(dragStateRef.current.startFrame + frameStep);
  };

  const onPointerUp = () => {
    dragStateRef.current.active = false;
  };

  return (
    <section
      id="section-love"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] items-center overflow-hidden border-b border-white/[0.08] px-[6%] py-20 md:py-24"
    >
      {/* Drifting Rose-Amber Ambient Orbs */}
      <div
        aria-hidden="true"
        className="animate-orb-a pointer-events-none absolute right-[8%] top-[14%] h-[42svh] w-[42svh] rounded-full opacity-60 blur-3xl lg:h-[48vh] lg:w-[48vh]"
        style={{
          background:
            'radial-gradient(circle, rgba(235, 122, 136, 0.24) 0%, rgba(168, 28, 48, 0.12) 52%, transparent 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-orb-b pointer-events-none absolute right-[24%] bottom-[14%] h-[30svh] w-[30svh] rounded-full opacity-40 blur-3xl lg:h-[34vh] lg:w-[34vh]"
        style={{
          background:
            'radial-gradient(circle, rgba(241, 199, 125, 0.16) 0%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-12">
        {/* Copy */}
        <div
          ref={textRef}
          className="order-2 flex flex-col items-center text-center will-change-transform md:order-1 md:col-span-6 md:items-start md:text-left"
        >
          <div
            aria-hidden="true"
            className="mb-3.5 h-px w-12 bg-gradient-to-r from-[#eb7a88] to-transparent md:mb-5 md:w-14"
          />
          <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-keynote-rose [text-wrap:balance]">
            姻緣斗。
          </h2>
          <p className="mt-2 text-base font-semibold text-[#f5e3e6] md:mt-3 md:text-xl">
            {loveDou.tagline}
          </p>
          <p className="mt-2.5 max-w-md text-[0.88rem] leading-[1.72] text-[#d2b8bc] md:mt-4 md:max-w-lg md:text-[1rem] md:leading-[1.85]">
            {loveDou.shortDesc}
            <br className="hidden sm:inline" />
            <span className="sm:hidden"> </span>
            {loveDou.targetAudience}，祈求良緣和合與貴人助力。
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:mt-8 md:justify-start">
            <a
              href={GTG_LAMP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-secondary inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full border-[#eb7a88]/50 px-6 py-2.5 text-sm font-semibold text-[#ffe3e7] transition-all hover:border-[#eb7a88]/85 active:scale-[0.98]"
            >
              <span>安奉姻緣斗</span>
              <ArrowUpRight className="h-4 w-4 text-[#eb7a88]" aria-hidden="true" />
            </a>
          </div>
          {!reducedMotion && (
            <p className="mt-3 text-[0.72rem] text-[#9e868a]">
              左右拖曳斗燈可自由轉圈檢視每一面細節
            </p>
          )}
        </div>

        {/* Full 24-frame 360° Canvas + Left-3/Right-3 Thin Glowing Outlines */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="order-1 relative flex h-[43svh] touch-pan-y cursor-grab select-none items-center justify-center active:cursor-grabbing sm:h-[50svh] md:order-2 md:col-span-6 md:h-[60vh] lg:h-[68vh]"
        >
          {reducedMotion ? (
            <img
              src={LOVE_DOU_FRAMES[0]}
              alt="廣天宮 姻緣斗 實體斗燈"
              className="relative z-10 aspect-[9/16] h-full w-auto object-contain saturate-[1.38] contrast-[1.1] brightness-[1.06] drop-shadow-[0_24px_48px_rgba(235,122,136,0.34)]"
            />
          ) : (
            <>
              {LOVE_OUTLINE_SPECS.map((spec, idx) => (
                <div
                  key={`${spec.dir}-${idx}`}
                  ref={(el) => {
                    outlineWrapRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: 0,
                    filter: `drop-shadow(0 0 6px ${spec.glow})`,
                  }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
                >
                  <canvas
                    ref={(el) => {
                      outlineCanvasRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="aspect-[9/16] h-full w-auto object-contain"
                  />
                </div>
              ))}

              <div
                ref={douRef}
                className="relative z-10 flex h-full items-center justify-center will-change-transform"
              >
                <canvas
                  ref={mainCanvasRef}
                  role="img"
                  aria-label="廣天宮 姻緣斗 實體斗燈"
                  className="aspect-[9/16] h-full w-auto object-contain drop-shadow-[0_24px_54px_rgba(235,122,136,0.34)]"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
