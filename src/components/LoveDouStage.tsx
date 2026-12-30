import { ArrowUpRight } from 'lucide-react';
import { PointerEvent as ReactPointerEvent, useEffect, useRef } from 'react';
import {
  GTG_LAMP_URLS,
  LOVE_DOU_FILTER,
  LOVE_DOU_FRAMES,
} from '../config/scrollytelling';
import { BLESSING_PRODUCTS } from '../data/products';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import {
  buildHollowOutline,
  LOVE_OUTLINE_SPECS,
} from '../utils/contourOutline';
import {
  getCachedImage,
  loadSingleImage,
  subscribeImageReady,
} from '../utils/stagedPreloader';
import { getScrollContainer } from '../utils/scrollContainer';

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

const LOVE_GHOST_SPECS = [
  { delay: 0.055, baseOpacity: 0.32, blurPx: 1.5, glow: 'rgba(255, 168, 194, 0.5)', z: 39 },
  { delay: 0.11, baseOpacity: 0.2, blurPx: 3, glow: 'rgba(235, 122, 136, 0.38)', z: 38 },
  { delay: 0.165, baseOpacity: 0.11, blurPx: 5, glow: 'rgba(212, 77, 99, 0.26)', z: 37 },
];

function drawMainDou(
  canvas: HTMLCanvasElement | null,
  img: HTMLImageElement,
  blendImg?: HTMLImageElement | null,
  blendAlpha = 0
) {
  if (!canvas || !img.complete || img.naturalWidth === 0) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;

  // Smooth full-range optical crossfade (0.0 -> 1.0) so frames never blink backward before advancing
  const canBlend =
    blendImg && blendImg.complete && blendImg.naturalWidth > 0 && blendAlpha > 0.01;
  if (canBlend && blendAlpha >= 0.99) {
    const bScale = Math.min(cw / blendImg.naturalWidth, ch / blendImg.naturalHeight);
    const bdw = blendImg.naturalWidth * bScale;
    const bdh = blendImg.naturalHeight * bScale;
    ctx.globalAlpha = 1;
    ctx.drawImage(blendImg, (cw - bdw) * 0.5, (ch - bdh) * 0.5, bdw, bdh);
  } else {
    ctx.globalAlpha = 1;
    ctx.drawImage(img, dx, dy, dw, dh);
    if (canBlend) {
      const bScale = Math.min(cw / blendImg.naturalWidth, ch / blendImg.naturalHeight);
      const bdw = blendImg.naturalWidth * bScale;
      const bdh = blendImg.naturalHeight * bScale;
      ctx.globalAlpha = blendAlpha;
      ctx.drawImage(blendImg, (cw - bdw) * 0.5, (ch - bdh) * 0.5, bdw, bdh);
      ctx.globalAlpha = 1;
    }
  }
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
  const bulbGlowRef = useRef<HTMLDivElement | null>(null);
  const ghostWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ghostCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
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

  const renderFrame = (
    frameIndex: number,
    skipOutlines = false,
    blendIdx?: number,
    blendAlpha = 0
  ) => {
    const safeIdx =
      ((frameIndex % LOVE_DOU_FRAMES.length) + LOVE_DOU_FRAMES.length) %
      LOVE_DOU_FRAMES.length;
    let img = imagesRef.current[safeIdx];
    let usedIdx = safeIdx;
    // Never snap back to frame 0 mid-spin when an intermediate frame is still decoding
    if (!img || !img.complete || img.naturalWidth === 0) {
      if (lastFrameRef.current !== -1) return;
      const firstReady = imagesRef.current.findIndex(
        (i) => i && i.complete && i.naturalWidth > 0
      );
      if (firstReady === -1) return;
      img = imagesRef.current[firstReady]!;
      usedIdx = firstReady;
    }

    const blendImg =
      blendIdx !== undefined ? imagesRef.current[blendIdx] : null;
    lastFrameRef.current = usedIdx;
    const mainCanvas = mainCanvasRef.current;
    drawMainDou(mainCanvas, img, blendImg, blendAlpha);

    // Update lit red bulb glow based on how close 姻緣斗 is facing front (idx 0 or idx 23)
    if (bulbGlowRef.current) {
      const distFromFront = Math.min(usedIdx, LOVE_DOU_FRAMES.length - 1 - usedIdx);
      bulbGlowRef.current.style.opacity = `${clamp01(1 - distFromFront / 4.5) * 0.94}`;
    }

    if (mainCanvas) {
      ghostCanvasRefs.current.forEach((gc) => {
        if (!gc) return;
        const gctx = gc.getContext('2d');
        if (!gctx) return;
        gctx.clearRect(0, 0, gc.width, gc.height);
        gctx.drawImage(mainCanvas, 0, 0, gc.width, gc.height);
      });
    }

    if (skipOutlines) return;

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
      douRef.current.style.zIndex = '20';
      douRef.current.style.opacity = '1';
    }
    ghostWrapRefs.current.forEach((el) => {
      if (el) el.style.opacity = '0';
    });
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
    // Reverse direction (23 -> 0), seamless monotonic settle onto front frame 0 with zero end-of-spin twitch
    const duration = 1280;
    const maxIdx = LOVE_DOU_FRAMES.length - 1;
    let lockedFinal = false;

    const tick = (now: number) => {
      const rawT = clamp01((now - startTime) / duration);
      // Entrance glide finishes cleanly at rawT = 0.88; rotation settles gently slightly before so frame 0 is locked before arrival stops
      const entry = easeOutCubic(clamp01(rawT / 0.88));
      const turnT = easeOutCubic(clamp01(rawT / 0.84));
      const floatIdx = maxIdx * (1 - turnT);
      const turnDone = rawT >= 0.84 || floatIdx <= 0.03;

      if (turnDone) {
        if (!lockedFinal) {
          lockedFinal = true;
          renderFrame(0, false);
        }
      } else {
        const frameBase = Math.ceil(floatIdx);
        const frameNext = Math.max(0, frameBase - 1);
        const frac = frameBase - floatIdx;

        if (!imagesRef.current[frameBase]) {
          loadSingleImage(LOVE_DOU_FRAMES[frameBase]);
        }
        if (!imagesRef.current[frameNext]) {
          loadSingleImage(LOVE_DOU_FRAMES[frameNext]);
        }
        // Keep outlines stable until final lock to avoid tail jitter/flicker
        const frameChanged = frameBase !== lastFrameRef.current;
        const shouldSkipOutlines =
          !frameChanged || frameBase < 2 || (frameBase !== maxIdx && frameBase % 3 !== 0);
        renderFrame(frameBase, shouldSkipOutlines, frameNext, frac);
      }

      const isMobile = window.innerWidth < 768;
      const fanScale = isMobile ? 0.62 : 1;
      const startOffsetX = isMobile ? 0 : Math.min(window.innerWidth * 0.38, 420);
      // Mobile ONLY first-time entrance: dramatic sweep UP from below (185px -> 0) & shrink (2.05 -> 1.0)
      const startOffsetY = isMobile ? 185 : 0;
      const glideX = (1 - entry) * startOffsetX;
      const glideY = (1 - entry) * startOffsetY;
      const scaleVal = isMobile ? 2.05 - entry * 1.05 : 0.88 + entry * 0.12;

      if (douRef.current) {
        douRef.current.style.transform = `translate3d(${glideX}px, ${glideY}px, 0) scale(${scaleVal})`;
        // Keep z-index consistent above outlines; drop smoothly only once entrance & ghosts are finished
        douRef.current.style.zIndex = isMobile && rawT < 0.99 ? '40' : '20';
        douRef.current.style.opacity = `${Math.max(0.28, entry)}`;
      }

      // Sacred rose-gold ghost afterimage trails (mobile first-time entrance only)
      const showGhosts = isMobile && rawT < 0.96;
      const ghostFadeOut = showGhosts
        ? 1 - easeOutCubic(clamp01((rawT - 0.54) / 0.36))
        : 0;
      LOVE_GHOST_SPECS.forEach((spec, idx) => {
        const el = ghostWrapRefs.current[idx];
        if (!el) return;
        if (!showGhosts || ghostFadeOut <= 0.01) {
          el.style.opacity = '0';
          return;
        }
        const delayedRaw = clamp01(rawT - spec.delay);
        const delayedEntry = easeOutCubic(clamp01(delayedRaw / 0.88));
        const gY = (1 - delayedEntry) * 185;
        const gScale = 2.05 - delayedEntry * 1.05;
        const gOpacity =
          delayedRaw > 0.005
            ? spec.baseOpacity * ghostFadeOut * clamp01(delayedRaw / 0.1)
            : 0;
        el.style.transform = `translate3d(0px, ${gY}px, 0) scale(${gScale})`;
        el.style.opacity = `${gOpacity}`;
      });

      if (textRef.current) {
        const textP = isMobile
          ? easeOutCubic(clamp01((rawT - 0.44) / 0.36))
          : entry;
        const tx = isMobile ? 0 : (1 - textP) * -42;
        const ty = isMobile ? (1 - textP) * 20 : 0;
        textRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        textRef.current.style.opacity = `${textP}`;
      }

      LOVE_OUTLINE_SPECS.forEach((spec, idx) => {
        const el = outlineWrapRefs.current[idx];
        if (!el) return;
        const p = easeOutCubic(clamp01((rawT - 0.1 - spec.delay) / 0.4));
        el.style.transform = `translate3d(${glideX + spec.offsetX * fanScale * p}px, ${glideY + spec.offsetY * fanScale * p}px, 0) scale(${spec.scale})`;
        el.style.opacity = `${p * spec.opacity}`;
      });

      if (rawT < 1) {
        animRafRef.current = requestAnimationFrame(tick);
      } else {
        ghostWrapRefs.current.forEach((el) => {
          if (el) el.style.opacity = '0';
        });
      }
    };

    animRafRef.current = requestAnimationFrame(tick);
  };

  // Reuse shared stagedPreloader cache (and gracefully load on demand if user jumps straight here)
  useEffect(() => {
    const srcToIdx = new Map<string, number>();
    LOVE_DOU_FRAMES.forEach((src, idx) => srcToIdx.set(src, idx));

    imagesRef.current = LOVE_DOU_FRAMES.map((src) => getCachedImage(src));
    if (imagesRef.current[0]?.complete && imagesRef.current[0].naturalWidth > 0) {
      renderFrame(Math.max(0, lastFrameRef.current));
    }

    const unsubscribe = subscribeImageReady((src, img) => {
      const idx = srcToIdx.get(src);
      if (idx === undefined) return;
      imagesRef.current[idx] = img;
      if (idx === Math.max(0, lastFrameRef.current) || lastFrameRef.current === -1) {
        renderFrame(Math.max(0, lastFrameRef.current));
      }
    });

    return () => {
      unsubscribe();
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
        c.width = 240;
        c.height = 426;
      });
      ghostCanvasRefs.current.forEach((gc) => {
        if (!gc) return;
        gc.width = 200;
        gc.height = 356;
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
        // Kick off on-demand loading for frames if Stage 2 hasn't finished yet
        LOVE_DOU_FRAMES.forEach((src) => {
          if (!getCachedImage(src)) loadSingleImage(src);
        });
        playFullTurn();
      }
    };

    const scrollTarget: EventTarget = getScrollContainer() ?? window;
    onScrollCheck();
    scrollTarget.addEventListener('scroll', onScrollCheck, { passive: true });

    return () => {
      scrollTarget.removeEventListener('scroll', onScrollCheck);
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
    LOVE_DOU_FRAMES.forEach((src) => {
      if (!getCachedImage(src)) loadSingleImage(src);
    });
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    const frameStep = Math.round(deltaX / 10);
    // Intuitive opposite drag direction
    const nextIdx =
      (((dragStateRef.current.startFrame - frameStep) % LOVE_DOU_FRAMES.length) +
        LOVE_DOU_FRAMES.length) %
      LOVE_DOU_FRAMES.length;
    if (!imagesRef.current[nextIdx]) {
      loadSingleImage(LOVE_DOU_FRAMES[nextIdx]);
    }
    renderFrame(nextIdx);
  };

  const onPointerUp = () => {
    dragStateRef.current.active = false;
  };

  return (
    <section
      id="section-love"
      ref={sectionRef}
      className="relative z-10 flex h-[100dvh] w-full shrink-0 snap-start snap-always items-center overflow-hidden px-[6%] pt-[58px] pb-6 md:py-20"
    >
      {/* Soft Blurred Dou Photo Backdrop + Rose Pink Light Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <img
          src={LOVE_DOU_FRAMES[0]}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-[115svh] w-auto max-w-none translate-x-[12%] scale-[1.35] object-contain opacity-20 blur-3xl saturate-[1.38] contrast-[1.1] brightness-[1.06] [mask-image:radial-gradient(ellipse_closest-side,black_36%,rgba(0,0,0,0)_100%)] lg:h-[120vh] lg:translate-x-[22%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse closest-side at 72% 50%, rgba(255, 148, 180, 0.26) 0%, rgba(235, 102, 134, 0.14) 48%, rgba(5, 2, 3, 0) 100%)',
          }}
        />
      </div>

      {/* Drifting Rose-Amber Ambient Orbs (Seamless Zero-Alpha Edge, Zero Box Boundary) */}
      <div
        aria-hidden="true"
        className="animate-orb-a pointer-events-none absolute right-[2%] top-[8%] h-[58svh] w-[58svh] opacity-70 lg:h-[66vh] lg:w-[66vh]"
        style={{
          background:
            'radial-gradient(circle closest-side, rgba(235, 122, 136, 0.24) 0%, rgba(168, 28, 48, 0.11) 46%, rgba(168, 28, 48, 0.03) 74%, rgba(5, 2, 3, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-orb-b pointer-events-none absolute right-[16%] bottom-[8%] h-[42svh] w-[42svh] opacity-55 lg:h-[48vh] lg:w-[48vh]"
        style={{
          background:
            'radial-gradient(circle closest-side, rgba(241, 199, 125, 0.16) 0%, rgba(241, 199, 125, 0.05) 54%, rgba(5, 2, 3, 0) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-12">
        {/* Copy */}
        <div
          ref={textRef}
          style={reducedMotion ? undefined : { opacity: 0 }}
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
              href={GTG_LAMP_URLS['love-dou']}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#fbcfe8]/65 bg-gradient-to-br from-[#f472b6] via-[#ec4899] to-[#db2777] px-6 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,240,248,0.55),0_10px_28px_-6px_rgba(236,72,153,0.55)] backdrop-blur-xl transition-all hover:from-[#f9a8d4] hover:via-[#f472b6] hover:to-[#ec4899] hover:shadow-[inset_0_1px_1px_rgba(255,245,250,0.7),0_14px_34px_-6px_rgba(244,114,182,0.65)] active:scale-[0.98]"
            >
              <span>安奉姻緣斗</span>
              <ArrowUpRight className="h-4 w-4 text-[#fff1f2]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Full 24-frame 360° Canvas + Left-3/Right-3 Thin Glowing Outlines */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="order-1 relative flex h-[40dvh] touch-pan-y cursor-grab select-none items-center justify-center active:cursor-grabbing sm:h-[46dvh] md:order-2 md:col-span-6 md:h-[60vh] lg:h-[68vh]"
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

              {/* Sacred Rose-Gold Ghost Afterimage Layers (Mobile First-Time Entrance Only) */}
              {LOVE_GHOST_SPECS.map((spec, idx) => (
                <div
                  key={`love-ghost-${idx}`}
                  ref={(el) => {
                    ghostWrapRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  style={{
                    opacity: 0,
                    zIndex: spec.z,
                    filter: `blur(${spec.blurPx}px) drop-shadow(0 0 18px ${spec.glow})`,
                  }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform md:hidden"
                >
                  <canvas
                    ref={(el) => {
                      ghostCanvasRefs.current[idx] = el;
                    }}
                    style={{ filter: LOVE_DOU_FILTER }}
                    className="aspect-[9/16] h-full w-auto object-contain"
                  />
                </div>
              ))}

              <div
                ref={douRef}
                style={{ opacity: 0 }}
                className="relative z-20 flex h-full items-center justify-center will-change-transform"
              >
                <div className="relative aspect-[9/16] h-full">
                  <canvas
                    ref={mainCanvasRef}
                    role="img"
                    aria-label="廣天宮 姻緣斗 實體斗燈"
                    style={{ filter: LOVE_DOU_FILTER }}
                    className="h-full w-full object-contain drop-shadow-[0_24px_54px_rgba(235,122,136,0.34)]"
                  />
                  {/* Breathing Sacred Glow Overlay on the Lit Red Dou Lamp Bulb */}
                  <div
                    ref={bulbGlowRef}
                    aria-hidden="true"
                    style={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                  >
                    <div
                      className="animate-lamp-glow absolute left-[48%] top-[55%] aspect-square w-[68%]"
                      style={{
                        background:
                          'radial-gradient(circle closest-side, rgba(255, 224, 150, 0.88) 0%, rgba(255, 86, 48, 0.56) 36%, rgba(224, 48, 42, 0.18) 66%, rgba(224, 48, 42, 0) 100%)',
                      }}
                    />
                    <div
                      className="animate-lamp-glow absolute left-[48%] top-[55%] aspect-square w-[32%]"
                      style={{
                        background:
                          'radial-gradient(circle closest-side, rgba(255, 248, 220, 0.94) 0%, rgba(255, 138, 72, 0.52) 48%, rgba(255, 138, 72, 0) 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
