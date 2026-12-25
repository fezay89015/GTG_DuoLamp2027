import { ExternalLink, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL, WEALTH_DOU_FRAMES } from '../config/scrollytelling';
import { DOU_ARTIFACTS } from '../data/products';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import {
  buildHollowOutline,
  WEALTH_OUTLINE_SPECS,
} from '../utils/contourOutline';
import {
  getCachedImage,
  loadSingleImage,
  subscribeImageReady,
} from '../utils/stagedPreloader';

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// Exact back frame (00346 = 八卦陰陽面) -> calm, monotonic turn to front (00000 = 三重金元寶)
const WEALTH_BACK_START_IDX = 21;
const WEALTH_TURN_STEPS = WEALTH_DOU_FRAMES.length - WEALTH_BACK_START_IDX; // 17 steps -> lands cleanly on 0

const WEALTH_GHOST_SPECS = [
  { delay: 0.055, baseOpacity: 0.32, blurPx: 1.5, glow: 'rgba(245, 195, 109, 0.5)', z: 39 },
  { delay: 0.11, baseOpacity: 0.2, blurPx: 3, glow: 'rgba(245, 155, 76, 0.38)', z: 38 },
  { delay: 0.165, baseOpacity: 0.11, blurPx: 5, glow: 'rgba(224, 108, 42, 0.26)', z: 37 },
];

/**
 * 平安財利斗 — 兩段式流暢演出（自動 360° 旋轉登場 + 一滾直達十大法器互動）：
 * 1. 進入畫面自動播完 38 幀 360°（背面 17 → 37 → 正面 0），背後六條微發光極細金線對稱散開；
 * 2. 往下滾動進入第二段：介紹文字收起、斗燈滑移右側並解鎖兩列五項十大法器選單。
 */
export function WealthDouStage() {
  const reducedMotion = usePrefersReducedMotion();
  const trackRef = useRef<HTMLElement | null>(null);
  const douLayerRef = useRef<HTMLDivElement | null>(null);
  const douCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ghostWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ghostCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const outlineWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const outlineCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const pinHaloRef = useRef<HTMLDivElement | null>(null);
  const bulbGlowRef = useRef<HTMLDivElement | null>(null);
  const pinsLayerRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const artifactsPanelRef = useRef<HTMLDivElement | null>(null);

  const scratchRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastFrameRef = useRef<number>(-1);
  const lastDrawnFrameRef = useRef<number>(-1);
  const interactiveRef = useRef<boolean>(false);
  const introSpinStartRef = useRef<number | null>(null);
  const hasPlayedIntroRef = useRef<boolean>(false);
  const manualFrameRef = useRef<number | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; startFrame: number }>({
    active: false,
    startX: 0,
    startFrame: 0,
  });

  const [selectedId, setSelectedId] = useState<string>(DOU_ARTIFACTS[0].id);
  const [artifactsInteractive, setArtifactsInteractive] = useState(false);

  const activeArtifact =
    DOU_ARTIFACTS.find((a) => a.id === selectedId) ?? DOU_ARTIFACTS[0];

  const drawMainAndOutlines = (
    frameIndex: number,
    skipOutlines = false,
    blendFrameIdx?: number,
    blendAlpha = 0
  ): boolean => {
    let img = imagesRef.current[frameIndex];
    let usedIdx = frameIndex;

    // Never snap back to frame 0 mid-spin when an intermediate frame is still decoding!
    if (!img || !img.complete || img.naturalWidth === 0) {
      if (lastDrawnFrameRef.current !== -1) {
        return false;
      }
      // First paint only: fall back to any already-decoded frame (prefer exact back 21 then 0)
      const firstReady =
        imagesRef.current[WEALTH_BACK_START_IDX]?.complete &&
        imagesRef.current[WEALTH_BACK_START_IDX]!.naturalWidth > 0
          ? WEALTH_BACK_START_IDX
          : imagesRef.current[0]?.complete && imagesRef.current[0].naturalWidth > 0
            ? 0
            : imagesRef.current.findIndex(
                (i) => i && i.complete && i.naturalWidth > 0
              );
      if (firstReady === -1) return false;
      img = imagesRef.current[firstReady]!;
      usedIdx = firstReady;
    }

    const canvas = douCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);
        const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        // Smooth full-range optical crossfade (0.0 -> 1.0) so frames never blink backward
        const nextImg =
          blendFrameIdx !== undefined ? imagesRef.current[blendFrameIdx] : null;
        const canBlend =
          nextImg && nextImg.complete && nextImg.naturalWidth > 0 && blendAlpha > 0.01;
        if (canBlend && blendAlpha >= 0.99) {
          const nScale = Math.min(cw / nextImg.naturalWidth, ch / nextImg.naturalHeight);
          const ndw = nextImg.naturalWidth * nScale;
          const ndh = nextImg.naturalHeight * nScale;
          ctx.globalAlpha = 1;
          ctx.drawImage(nextImg, (cw - ndw) * 0.5, (ch - ndh) * 0.5, ndw, ndh);
        } else {
          ctx.globalAlpha = 1;
          ctx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
          if (canBlend) {
            const nScale = Math.min(cw / nextImg.naturalWidth, ch / nextImg.naturalHeight);
            const ndw = nextImg.naturalWidth * nScale;
            const ndh = nextImg.naturalHeight * nScale;
            ctx.globalAlpha = blendAlpha;
            ctx.drawImage(nextImg, (cw - ndw) * 0.5, (ch - ndh) * 0.5, ndw, ndh);
            ctx.globalAlpha = 1;
          }
        }
      }

      // Copy main canvas into low-res ghost echo layers for silky mobile entrance trails
      ghostCanvasRefs.current.forEach((gc) => {
        if (!gc) return;
        const gctx = gc.getContext('2d');
        if (!gctx) return;
        gctx.clearRect(0, 0, gc.width, gc.height);
        gctx.drawImage(canvas, 0, 0, gc.width, gc.height);
      });
    }

    lastDrawnFrameRef.current = usedIdx;
    if (skipOutlines) return true;

    if (!scratchRef.current) {
      scratchRef.current = document.createElement('canvas');
    }
    const scratch = scratchRef.current;

    WEALTH_OUTLINE_SPECS.forEach((spec, i) => {
      buildHollowOutline(
        outlineCanvasRefs.current[i],
        img,
        spec.color,
        scratch,
        1.1
      );
    });
    return true;
  };

  useEffect(() => {
    const srcToIdx = new Map<string, number>();
    WEALTH_DOU_FRAMES.forEach((src, idx) => srcToIdx.set(src, idx));

    imagesRef.current = WEALTH_DOU_FRAMES.map((src) => getCachedImage(src));
    if (
      imagesRef.current[WEALTH_BACK_START_IDX]?.complete &&
      imagesRef.current[WEALTH_BACK_START_IDX]!.naturalWidth > 0
    ) {
      drawMainAndOutlines(WEALTH_BACK_START_IDX);
    } else if (imagesRef.current[0]?.complete && imagesRef.current[0].naturalWidth > 0) {
      drawMainAndOutlines(0);
    } else {
      loadSingleImage(WEALTH_DOU_FRAMES[WEALTH_BACK_START_IDX]);
      loadSingleImage(WEALTH_DOU_FRAMES[0]);
    }

    const unsubscribe = subscribeImageReady((src, img) => {
      const idx = srcToIdx.get(src);
      if (idx === undefined) return;
      imagesRef.current[idx] = img;
      if (
        idx === Math.max(0, lastFrameRef.current) ||
        lastDrawnFrameRef.current === -1
      ) {
        drawMainAndOutlines(Math.max(0, lastFrameRef.current));
      }
    });

    // Preload all 10 artifact cutout images up front so switching never flashes or jumps sizes
    DOU_ARTIFACTS.forEach((artifact) => {
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = artifact.image;
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setArtifactsInteractive(true);
      return;
    }

    const sizeCanvases = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (douCanvasRef.current) {
        douCanvasRef.current.width = Math.floor(540 * dpr);
        douCanvasRef.current.height = Math.floor(1000 * dpr);
      }
      outlineCanvasRefs.current.forEach((c) => {
        if (!c) return;
        c.width = 240;
        c.height = 444;
      });
      ghostCanvasRefs.current.forEach((gc) => {
        if (!gc) return;
        gc.width = 200;
        gc.height = 370;
      });
      drawMainAndOutlines(Math.max(0, lastFrameRef.current));
    };

    sizeCanvases();
    window.addEventListener('resize', sizeCanvases);

    let rafId = 0;
    let currStage = 0;
    let initialized = false;
    // Sync turn duration cleanly with entrance arrival so the Dou locks onto front right as it settles
    const spinDuration = 1280;

    const tick = (now: number) => {
      if (trackRef.current) {
        const rect = trackRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const isDesktop = window.innerWidth >= 1024;
        const fanScale = isDesktop ? 1 : 0.62;

        const inView = rect.top < vh * 0.94 && rect.bottom > vh * 0.12;
        // Play-ONCE: trigger dramatic slide-in + smooth half-turn only on the first entry
        if (inView && !hasPlayedIntroRef.current) {
          hasPlayedIntroRef.current = true;
          introSpinStartRef.current = now;
          manualFrameRef.current = null;
        }

        const targetStage = clamp01(-rect.top / Math.max(1, rect.height - vh));
        if (!initialized) {
          currStage = targetStage;
          initialized = true;
        } else {
          // Slower, weighted damping for a calm cinematic glide into 法器 view
          currStage += (targetStage - currStage) * 0.068;
        }

        // Smooth monotonic half-turn: exact back (idx 21, 八卦面) -> 鳳凰 side -> exact front (idx 0, 三重金元寶)
        const spinT =
          introSpinStartRef.current !== null
            ? clamp01((now - introSpinStartRef.current) / spinDuration)
            : 0;
        const spinEase = easeOutCubic(spinT);
        // Guarantee front frame lock once the entrance settles or user starts scrolling forward
        const entrySettled = spinT >= 0.88;
        const inArtifactsView = currStage >= 0.34;
        const turnDone = entrySettled || inArtifactsView;
        if (inArtifactsView && manualFrameRef.current !== null) {
          manualFrameRef.current = null;
        }

        const floatStep = turnDone
          ? WEALTH_TURN_STEPS
          : hasPlayedIntroRef.current
            ? Math.min(WEALTH_TURN_STEPS, spinEase * (WEALTH_TURN_STEPS / 0.88))
            : 0;
        const clampedStep = Math.min(WEALTH_TURN_STEPS, floatStep);
        const stepFloor = Math.floor(clampedStep);
        const stepCeil = Math.min(WEALTH_TURN_STEPS, stepFloor + 1);
        const stepFrac = clampedStep - stepFloor;

        const autoFrameIdx = turnDone
          ? 0
          : (WEALTH_BACK_START_IDX + stepFloor) % WEALTH_DOU_FRAMES.length;
        const blendIdx = turnDone
          ? undefined
          : (WEALTH_BACK_START_IDX + stepCeil) % WEALTH_DOU_FRAMES.length;

        const isManual = !inArtifactsView && manualFrameRef.current !== null;
        const frameIdx = isManual ? manualFrameRef.current! : autoFrameIdx;

        if (!isManual && hasPlayedIntroRef.current && !turnDone) {
          if (!imagesRef.current[frameIdx]) {
            loadSingleImage(WEALTH_DOU_FRAMES[frameIdx]);
          }
          if (blendIdx !== undefined && !imagesRef.current[blendIdx]) {
            loadSingleImage(WEALTH_DOU_FRAMES[blendIdx]);
          }
          const frameChanged = frameIdx !== lastFrameRef.current;
          lastFrameRef.current = frameIdx;
          // Outlines use per-frame cached edge masks, so live sync stays silky at 60fps
          drawMainAndOutlines(frameIdx, !frameChanged && lastDrawnFrameRef.current === frameIdx, blendIdx, stepFrac);
        } else if (frameIdx !== lastFrameRef.current) {
          lastFrameRef.current = frameIdx;
          if (!imagesRef.current[frameIdx]) {
            loadSingleImage(WEALTH_DOU_FRAMES[frameIdx]);
          }
          drawMainAndOutlines(frameIdx, false);
        } else if (
          lastDrawnFrameRef.current !== frameIdx &&
          imagesRef.current[frameIdx]?.complete
        ) {
          drawMainAndOutlines(frameIdx, false);
        }

        // Entrance motion settles RIGHT as the Dou clicks squarely onto front frame 0
        const entryP = easeOutCubic(clamp01(spinT / 0.88));
        const effectiveEntry = Math.max(
          hasPlayedIntroRef.current ? entryP : 0,
          clamp01(currStage / 0.14)
        );

        // Phase 1 -> Phase 2 glide starts ONLY AFTER intro text fades out (zero collision!)
        const moveRightP = easeInOut(clamp01((currStage - 0.20) / 0.44));

        const baseLeftPct = isDesktop ? lerp(-12, 23, effectiveEntry) : 50;
        // Mobile ONLY first-time entrance: dramatic sweep UP from lower stage (74% -> 29%) while shrinking (2.05x -> 1.0x)
        const baseTopPct = isDesktop ? 50 : lerp(74, 29, effectiveEntry);
        const douLeftPct = isDesktop ? lerp(baseLeftPct, 76, moveRightP) : 50;
        const douTopPct = isDesktop ? 50 : lerp(baseTopPct, 21, moveRightP);
        const entryScaleBoost = isDesktop
          ? lerp(0.88, 1, effectiveEntry)
          : lerp(2.05, 1, effectiveEntry);
        const douScale =
          (isDesktop
            ? lerp(1.06, 0.94, moveRightP)
            : lerp(1.0, 0.72, moveRightP)) * entryScaleBoost;

        if (douLayerRef.current) {
          douLayerRef.current.style.left = `${douLeftPct}%`;
          douLayerRef.current.style.top = `${douTopPct}%`;
          douLayerRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${douScale})`;
          // Sit ABOVE lower copy area during mobile first-time entrance sweep, then settle back to z-20
          douLayerRef.current.style.zIndex =
            !isDesktop && effectiveEntry < 0.88 ? '40' : '20';
          douLayerRef.current.style.opacity = `${
            currStage > 0.02
              ? 1
              : Math.max(0.3, easeOutCubic(clamp01(spinT / 0.22)))
          }`;
        }

        // Lit red bulb glow illuminates brightly whenever 平安財利斗 faces forward
        if (bulbGlowRef.current) {
          const distFromFront = Math.min(
            frameIdx,
            WEALTH_DOU_FRAMES.length - frameIdx
          );
          const frontGlow = clamp01(1 - distFromFront / 5);
          bulbGlowRef.current.style.opacity = `${frontGlow * (inArtifactsView ? 0.95 : 0.9)}`;
        }

        // Sacred golden ghost afterimage trails (mobile first-time entrance only, fades out cleanly when settled)
        const showGhosts =
          !isDesktop && hasPlayedIntroRef.current && spinT < 0.96 && currStage < 0.14;
        const ghostFadeOut = showGhosts
          ? 1 - easeOutCubic(clamp01((spinT - 0.56) / 0.36))
          : 0;
        WEALTH_GHOST_SPECS.forEach((spec, idx) => {
          const el = ghostWrapRefs.current[idx];
          if (!el) return;
          if (!showGhosts || ghostFadeOut <= 0.01) {
            el.style.opacity = '0';
            return;
          }
          const delayedRaw = clamp01(spinT - spec.delay);
          const delayedEntry = easeOutCubic(clamp01(delayedRaw / 0.88));
          const gTopPct = lerp(74, 29, delayedEntry);
          const gScale = lerp(2.05, 1, delayedEntry);
          const gOpacity =
            delayedRaw > 0.005
              ? spec.baseOpacity * ghostFadeOut * clamp01(delayedRaw / 0.1)
              : 0;
          el.style.left = '50%';
          el.style.top = `${gTopPct}%`;
          el.style.transform = `translate3d(-50%, -50%, 0) scale(${gScale})`;
          el.style.opacity = `${gOpacity}`;
        });

        // 6 Thin glowing hollow contour lines fanning symmetrically left-3 / right-3
        const fanFadeForPins = 1 - moveRightP * 0.62;
        WEALTH_OUTLINE_SPECS.forEach((spec, idx) => {
          const el = outlineWrapRefs.current[idx];
          if (!el) return;
          const p = hasPlayedIntroRef.current
            ? easeOutCubic(clamp01((spinT - 0.14 - spec.delay) / 0.38))
            : 0;
          el.style.transform = `translate3d(${spec.offsetX * fanScale * p}px, ${spec.offsetY * fanScale * p}px, 0) scale(${spec.scale})`;
          el.style.opacity = `${p * spec.opacity * fanFadeForPins}`;
        });

        // Intro copy timing: on mobile waits until Dou clears upward (zero overlap!); on desktop clears BEFORE Dou moves right!
        const introEnter = hasPlayedIntroRef.current
          ? isDesktop
            ? easeOutCubic(clamp01((spinT - 0.16) / 0.34))
            : easeOutCubic(clamp01((spinT - 0.46) / 0.34))
          : 0;
        const introFold = 1 - clamp01((currStage - 0.03) / 0.16);
        const introOpacity = Math.max(0, introEnter * introFold);
        if (introRef.current) {
          introRef.current.style.opacity = `${introOpacity}`;
          introRef.current.style.transform = `translate3d(${isDesktop ? (1 - introEnter) * 26 : 0}px, ${
            isDesktop ? (1 - introFold) * -22 : (1 - introEnter) * 18 + (1 - introFold) * -18
          }px, 0)`;
          introRef.current.style.pointerEvents = introOpacity > 0.25 ? 'auto' : 'none';
        }

        // Artifacts Panel & Pins unlock cleanly once Dou finishes gliding right
        const artifactsReveal = easeOutCubic(clamp01((currStage - 0.56) / 0.30));
        if (artifactsPanelRef.current) {
          artifactsPanelRef.current.style.opacity = `${artifactsReveal}`;
          artifactsPanelRef.current.style.transform = `translate3d(0, ${(1 - artifactsReveal) * 18}px, 0)`;
          artifactsPanelRef.current.style.pointerEvents =
            artifactsReveal > 0.45 ? 'auto' : 'none';
        }
        if (pinsLayerRef.current) {
          pinsLayerRef.current.style.opacity = `${artifactsReveal}`;
          pinsLayerRef.current.style.pointerEvents =
            artifactsReveal > 0.45 ? 'auto' : 'none';
        }
        if (pinHaloRef.current) {
          pinHaloRef.current.style.opacity = `${artifactsReveal}`;
        }

        const nextInteractive = artifactsReveal > 0.45;
        if (nextInteractive !== interactiveRef.current) {
          interactiveRef.current = nextInteractive;
          setArtifactsInteractive(nextInteractive);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', sizeCanvases);
    };
  }, [reducedMotion]);

  const handleSelectArtifact = (id: string) => {
    manualFrameRef.current = null;
    if (lastFrameRef.current !== 0) {
      lastFrameRef.current = 0;
      drawMainAndOutlines(0);
    }
    setSelectedId(id);
  };

  const onDouPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || interactiveRef.current) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = Math.max(0, lastFrameRef.current);
    manualFrameRef.current = current;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startFrame: current,
    };
    WEALTH_DOU_FRAMES.forEach((src) => {
      if (!getCachedImage(src)) loadSingleImage(src);
    });
  };

  const onDouPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    // Effortless full 360° turn across ~190px drag distance
    const frameStep = Math.round(deltaX / 5);
    const len = WEALTH_DOU_FRAMES.length;
    const nextFrame = (((dragStateRef.current.startFrame - frameStep) % len) + len) % len;
    manualFrameRef.current = nextFrame;
    if (nextFrame !== lastFrameRef.current) {
      lastFrameRef.current = nextFrame;
      if (!imagesRef.current[nextFrame]) {
        loadSingleImage(WEALTH_DOU_FRAMES[nextFrame]);
      }
      // Cached edge masks keep all 6 contour outlines synced live at 60fps while dragging
      drawMainAndOutlines(nextFrame, false);
    }
  };

  const onDouPointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    drawMainAndOutlines(Math.max(0, lastFrameRef.current), false);
  };

  if (reducedMotion) {
    return (
      <section
        id="section-wealth"
        className="relative z-10 shrink-0 px-[6%] py-20"
      >
        <span id="section-artifacts" className="sr-only" aria-hidden="true" />
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-[#faf6f2]">
                平安財利斗，<span className="text-keynote-gold">五路財神坐鎮元辰。</span>
              </h2>
              <p className="mt-2 text-[#d0bfb7]">
                {activeArtifact.name}：{activeArtifact.meaning}
              </p>
            </div>
            <div className="grid grid-flow-col grid-rows-5 gap-x-8 gap-y-2">
              {DOU_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex items-center justify-between border-y py-2 text-left text-sm ${
                    item.id === activeArtifact.id
                      ? 'border-[#f5c36d] font-semibold text-[#fff5df]'
                      : 'border-white/15 text-[#b5a39b]'
                  }`}
                >
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="relative flex h-[420px] items-center justify-center lg:col-span-5 lg:h-[480px]">
            <img
              src={WEALTH_DOU_FRAMES[0]}
              alt="廣天宮 平安財利斗"
              className="aspect-[27/50] h-full w-auto object-contain"
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="section-wealth"
      ref={trackRef}
      className="relative z-10 h-[180dvh] w-full shrink-0 lg:h-[195dvh]"
    >
      <span id="section-artifacts" className="sr-only" aria-hidden="true" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[100dvh] snap-start snap-always" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[100dvh] snap-end snap-always" />

      <div className="sticky top-0 flex h-[100dvh] w-full items-center overflow-hidden px-[5%] pt-12 lg:px-[6%] lg:pt-10">
        {/* Soft Blurred Dou Photo Backdrop + Warm Yellow-Orange Light Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <img
            src={WEALTH_DOU_FRAMES[0]}
            alt=""
            decoding="async"
            className="h-[115svh] w-auto max-w-none -translate-x-[12%] scale-[1.35] object-contain opacity-20 blur-3xl saturate-[1.35] [mask-image:radial-gradient(ellipse_closest-side,black_36%,rgba(0,0,0,0)_100%)] lg:h-[120vh] lg:-translate-x-[22%]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse closest-side at 28% 50%, rgba(255, 182, 62, 0.26) 0%, rgba(245, 118, 28, 0.14) 48%, rgba(5, 2, 3, 0) 100%)',
            }}
          />
        </div>

        {/* Drifting Warm Yellow-Orange Ambient Orbs (Seamless Zero-Alpha Edge, Zero Box Boundary) */}
        <div
          aria-hidden="true"
          className="animate-orb-a pointer-events-none absolute left-[4%] top-[12%] h-[58svh] w-[58svh] opacity-65 lg:h-[66vh] lg:w-[66vh]"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(245, 152, 56, 0.22) 0%, rgba(184, 52, 22, 0.1) 46%, rgba(184, 52, 22, 0.03) 74%, rgba(5, 2, 3, 0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-orb-b pointer-events-none absolute right-[8%] bottom-[8%] h-[42svh] w-[42svh] opacity-55 lg:h-[48vh] lg:w-[48vh]"
          style={{
            background:
              'radial-gradient(circle closest-side, rgba(241, 199, 125, 0.16) 0%, rgba(241, 199, 125, 0.05) 54%, rgba(5, 2, 3, 0) 100%)',
          }}
        />

        <div className="relative mx-auto h-[88svh] w-full max-w-[1280px] lg:h-[84vh]">
          {/* Sacred Golden Ghost Afterimage Layers (Mobile First-Time Entrance Only) */}
          {WEALTH_GHOST_SPECS.map((spec, idx) => (
            <div
              key={`wealth-ghost-${idx}`}
              ref={(el) => {
                ghostWrapRefs.current[idx] = el;
              }}
              aria-hidden="true"
              style={{
                left: '50%',
                top: '74%',
                opacity: 0,
                zIndex: spec.z,
                transform: 'translate3d(-50%, -50%, 0) scale(2.05)',
                filter: `blur(${spec.blurPx}px) drop-shadow(0 0 18px ${spec.glow})`,
              }}
              className="pointer-events-none absolute aspect-[27/50] h-[38svh] w-auto will-change-transform sm:h-[46svh] lg:hidden"
            >
              <canvas
                ref={(el) => {
                  ghostCanvasRefs.current[idx] = el;
                }}
                className="h-full w-full object-contain"
              />
            </div>
          ))}

          {/* ================= MOVING CANVAS DOU LAYER (Locked 27:50 Ratio + 6 Glowing Thin Outlines + Drag 360°) ================= */}
          <div
            ref={douLayerRef}
            onPointerDown={onDouPointerDown}
            onPointerMove={onDouPointerMove}
            onPointerUp={onDouPointerUp}
            onPointerCancel={onDouPointerUp}
            onLostPointerCapture={onDouPointerUp}
            onDragStart={(e) => e.preventDefault()}
            style={{
              left: '50%',
              top: '33%',
              opacity: 0.22,
              transform: 'translate3d(-50%, -50%, 0) scale(0.92)',
            }}
            className="pointer-events-auto absolute z-20 aspect-[27/50] h-[38svh] w-auto touch-pan-y cursor-grab select-none will-change-transform active:cursor-grabbing sm:h-[46svh] lg:h-[60vh]"
          >
            {/* Pin-specific focus halo centered strictly on active pin coordinate (zero box boundary) */}
            <div
              ref={pinHaloRef}
              aria-hidden="true"
              style={{
                left: activeArtifact.pinLeft,
                top: activeArtifact.pinTop,
                background: `radial-gradient(circle closest-side, ${activeArtifact.glowColor} 0%, rgba(245,130,41,0.16) 36%, rgba(5,2,3,0) 100%)`,
              }}
              className="pointer-events-none absolute aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-all duration-300"
            />

            {/* Left-3 + Right-3 Thin Glowing Hollow Contour Outlines */}
            {WEALTH_OUTLINE_SPECS.map((spec, idx) => (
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
                  className="h-full w-full object-contain"
                />
              </div>
            ))}

            {/* Main 60fps Hardware-Composited Canvas for 360° Dou Sequence */}
            <canvas
              ref={douCanvasRef}
              aria-label="廣天宮 平安財利斗"
              className="relative z-10 h-full w-full drop-shadow-[0_26px_60px_rgba(224,77,31,0.34)]"
            />

            {/* Breathing Sacred Glow Overlay on the Lit Red Dou Lamp Bulb */}
            <div
              ref={bulbGlowRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            >
              <div
                className="animate-lamp-glow absolute left-[49%] top-[54%] aspect-square w-[68%]"
                style={{
                  background:
                    'radial-gradient(circle closest-side, rgba(255, 224, 150, 0.88) 0%, rgba(255, 86, 38, 0.56) 36%, rgba(224, 48, 22, 0.18) 66%, rgba(224, 48, 22, 0) 100%)',
                }}
              />
              <div
                className="animate-lamp-glow absolute left-[49%] top-[54%] aspect-square w-[32%]"
                style={{
                  background:
                    'radial-gradient(circle closest-side, rgba(255, 248, 220, 0.94) 0%, rgba(255, 138, 64, 0.52) 48%, rgba(255, 138, 64, 0) 100%)',
                }}
              />
            </div>

            {/* 10 Interactive Hotspot Pins */}
            <div
              ref={pinsLayerRef}
              style={{ opacity: 0, pointerEvents: 'none' }}
              className="absolute inset-0 z-30"
            >
              {DOU_ARTIFACTS.map((item) => {
                const isActive = item.id === activeArtifact.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectArtifact(item.id)}
                    aria-label={`查看：${item.name}`}
                    tabIndex={artifactsInteractive ? 0 : -1}
                    style={{ top: item.pinTop, left: item.pinLeft }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? 'h-5 w-5 scale-110 border border-[#fff3d6] bg-[#f58229]/95 shadow-[0_0_24px_rgba(245,130,41,0.95)] lg:h-6 lg:w-6'
                        : 'h-2.5 w-2.5 border border-[#f1c77d]/70 bg-[#120506]/85 hover:scale-150 hover:border-[#fff3d6] lg:h-3 lg:w-3'
                    }`}
                  >
                    <span
                      className={`mx-auto block rounded-full ${
                        isActive ? 'h-1.5 w-1.5 bg-[#fff9eb]' : 'h-1 w-1 bg-[#f1c77d]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= PHASE 1 INTRO COPY ================= */}
          <div
            ref={introRef}
            style={{ opacity: 0 }}
            className="absolute bottom-[4%] left-0 right-0 z-20 flex flex-col items-center text-center will-change-transform lg:bottom-auto lg:left-[52%] lg:top-[24%] lg:w-[44%] lg:items-start lg:text-left"
          >
            <div
              aria-hidden="true"
              className="mb-3.5 h-px w-12 bg-gradient-to-r from-[#f59b4c] to-transparent lg:mb-5 lg:w-14"
            />
            <h2 className="text-[clamp(1.85rem,4.3vw,3.4rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#faf6f2] [text-wrap:balance]">
              平安財利斗，
              <br />
              <span className="text-keynote-gold">五路財神坐鎮元辰。</span>
            </h2>
            <p className="mt-3 max-w-md text-[0.86rem] leading-[1.72] text-[#d0bfb7] lg:mt-5 lg:max-w-lg lg:text-[1rem] lg:leading-[1.82]">
              恭請五路財神爺趙公明全年護祐元辰、穩固財庫與事業根基；往下滑動即刻細看法器與斗筒工藝。
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:mt-7 lg:justify-start">
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-primary inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-all active:scale-[0.98]"
              >
                <span>立即安奉</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* ================= PHASE 2 ARTIFACTS UI (2 Columns × 5 Rows, Top/Bottom Lines Only) ================= */}
          <div
            ref={artifactsPanelRef}
            style={{ opacity: 0, pointerEvents: 'none' }}
            className="absolute bottom-[1%] left-0 right-0 z-30 flex flex-col justify-center gap-3 will-change-transform lg:bottom-auto lg:left-0 lg:right-auto lg:top-[12%] lg:w-[54%] lg:gap-7"
          >
            {/* Active Item Preview & Description */}
            <div
              key={activeArtifact.id}
              className="grid grid-cols-12 items-center gap-3 lg:gap-6"
            >
              <div className="isolate relative col-span-4 h-24 overflow-hidden rounded-2xl border border-[#f1c77d]/35 bg-[#0c0405]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] [clip-path:inset(0_round_1rem)] [transform:translateZ(0)] sm:h-28 lg:h-40">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle closest-side at 50% 50%, rgba(245, 195, 109, 0.1), rgba(12, 4, 5, 0) 100%)',
                  }}
                />
                {activeArtifact.id === 'lamp' && (
                  <div
                    aria-hidden="true"
                    className="animate-lamp-glow pointer-events-none absolute left-1/2 top-[34%] z-20 aspect-square w-[58%]"
                    style={{
                      background:
                        'radial-gradient(circle closest-side, rgba(255, 240, 190, 0.85) 0%, rgba(255, 92, 42, 0.48) 44%, rgba(255, 92, 42, 0) 100%)',
                    }}
                  />
                )}
                {/* Fixed absolute inner stage guarantees uniform artifact sizing with zero flex/ratio jumps */}
                <div className="absolute inset-2.5 flex items-center justify-center sm:inset-3">
                  <img
                    key={activeArtifact.id}
                    src={activeArtifact.image}
                    alt={activeArtifact.name}
                    referrerPolicy="no-referrer"
                    style={
                      activeArtifact.isCutout
                        ? activeArtifact.previewRotate || activeArtifact.previewScale
                          ? {
                              transform: `rotate(${activeArtifact.previewRotate ?? 0}deg) scale(${activeArtifact.previewScale ?? 1})`,
                            }
                          : undefined
                        : { objectPosition: activeArtifact.cropPosition }
                    }
                    className={
                      activeArtifact.blendDarkBg
                        ? 'relative z-10 h-full w-full rounded-xl object-contain mix-blend-lighten drop-shadow-[0_8px_18px_rgba(245,155,76,0.2)]'
                        : activeArtifact.isCutout
                          ? `relative z-10 h-full w-full object-contain ${
                              activeArtifact.id === 'lamp'
                                ? 'drop-shadow-[0_0_18px_rgba(255,96,42,0.75)]'
                                : 'drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]'
                            }`
                          : 'relative z-10 h-full w-full -translate-y-0.5 scale-[2.2] object-cover drop-shadow-[0_10px_24px_rgba(245,130,41,0.4)] [mask-image:radial-gradient(circle,black_44%,transparent_72%)]'
                    }
                  />
                </div>
              </div>

              <div className="col-span-8">
                <div className="inline-flex items-center gap-1.5 text-[0.65rem] font-semibold tracking-[0.14em] text-[#f59b4c] lg:text-[0.7rem]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>亮燈守護 · 十大結構</span>
                </div>
                <h3 className="mt-0.5 text-lg font-bold tracking-tight text-[#faf6f2] sm:text-2xl lg:mt-1 lg:text-3xl">
                  {activeArtifact.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[0.74rem] leading-[1.55] text-[#d4c3bb] sm:line-clamp-none lg:mt-2 lg:text-[0.94rem] lg:leading-[1.78]">
                  {activeArtifact.meaning}
                </p>
              </div>
            </div>

            {/* 10 Items: 2 Vertical Columns (1-5 Left, 6-10 Right), Top & Bottom Lines ONLY */}
            <div className="grid grid-flow-col grid-rows-5 gap-x-4 gap-y-1 sm:gap-x-6 sm:gap-y-2 lg:gap-x-10">
              {DOU_ARTIFACTS.map((item) => {
                const isSelected = item.id === activeArtifact.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={artifactsInteractive ? 0 : -1}
                    onClick={() => handleSelectArtifact(item.id)}
                    className={`group flex cursor-pointer items-center justify-between border-x-0 border-y px-1.5 py-1.5 text-left transition-all duration-200 lg:py-2.5 ${
                      isSelected
                        ? 'border-[#f5c36d]/90 bg-gradient-to-r from-[#f58229]/16 via-[#f58229]/06 to-transparent text-[#fff6e3]'
                        : 'border-white/[0.12] bg-transparent text-[#a89993] hover:border-[#f59b4c]/45 hover:text-[#faf6f2]'
                    }`}
                  >
                    <span
                      className={`text-[0.8rem] tracking-wide lg:text-[0.94rem] ${
                        isSelected ? 'font-bold' : 'font-medium'
                      }`}
                    >
                      {item.name}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                        isSelected
                          ? 'scale-125 bg-[#f5c36d] shadow-[0_0_10px_rgba(245,195,109,0.95)]'
                          : 'bg-white/15 group-hover:bg-[#f59b4c]/65'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-0.5 lg:pt-1">
              <span className="text-[0.68rem] text-[#9e8d86] lg:text-xs">
                點選項目或光點切換檢視
              </span>
              <a
                href={GTG_LAMP_URL}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={artifactsInteractive ? 0 : -1}
                className="btn-glass-primary inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-[0.72rem] font-semibold text-white transition-all active:scale-[0.98] lg:px-5 lg:py-2 lg:text-xs"
              >
                <span>立即安奉此斗</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
