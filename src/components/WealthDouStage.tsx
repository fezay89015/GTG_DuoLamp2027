import { ExternalLink, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL, WEALTH_DOU_FRAMES } from '../config/scrollytelling';
import { DOU_ARTIFACTS } from '../data/products';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import {
  buildHollowOutline,
  WEALTH_OUTLINE_SPECS,
} from '../utils/contourOutline';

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
  const outlineWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const outlineCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const pinHaloRef = useRef<HTMLDivElement | null>(null);
  const pinsLayerRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const artifactsPanelRef = useRef<HTMLDivElement | null>(null);

  const scratchRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastFrameRef = useRef<number>(-1);
  const interactiveRef = useRef<boolean>(false);
  const introSpinStartRef = useRef<number | null>(null);
  const introVisibleRef = useRef<boolean>(false);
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

  const drawMainAndOutlines = (frameIndex: number) => {
    const img = imagesRef.current[frameIndex] ?? imagesRef.current[0];
    if (!img || !img.complete || img.naturalWidth === 0) return;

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
        ctx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
      }
    }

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
  };

  useEffect(() => {
    let cancelled = false;
    imagesRef.current = new Array(WEALTH_DOU_FRAMES.length).fill(null);

    WEALTH_DOU_FRAMES.forEach((src, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[idx] = img;
        if (idx === Math.max(0, lastFrameRef.current)) {
          drawMainAndOutlines(idx);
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
        c.width = 351;
        c.height = 650;
      });
      drawMainAndOutlines(Math.max(0, lastFrameRef.current));
    };

    sizeCanvases();
    window.addEventListener('resize', sizeCanvases);

    let rafId = 0;
    let currStage = 0;
    let initialized = false;
    const spinDuration = 1900;

    const tick = (now: number) => {
      if (trackRef.current) {
        const rect = trackRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const isDesktop = window.innerWidth >= 1024;
        const fanScale = isDesktop ? 1 : 0.62;

        const inView = rect.top < vh * 0.94 && rect.bottom > vh * 0.12;
        if (inView && !introVisibleRef.current) {
          introVisibleRef.current = true;
          introSpinStartRef.current = now;
          manualFrameRef.current = null;
        } else if (!inView && introVisibleRef.current) {
          introVisibleRef.current = false;
          introSpinStartRef.current = null;
          manualFrameRef.current = null;
        }

        const targetStage = clamp01(-rect.top / Math.max(1, rect.height - vh));
        if (!initialized) {
          currStage = targetStage;
          initialized = true;
        } else {
          currStage += (targetStage - currStage) * 0.14;
        }

        // Auto-played smooth full back->front rotation right upon entering Phase 1
        const spinT =
          introSpinStartRef.current !== null
            ? clamp01((now - introSpinStartRef.current) / spinDuration)
            : currStage > 0.02
              ? 1
              : 0;
        const spinEase = easeOutCubic(spinT);
        const turnDone = spinT >= 0.99 || currStage >= 0.35;
        const backToFrontSteps = WEALTH_DOU_FRAMES.length - 17; // 17..37 -> 0
        const inArtifactsView = currStage >= 0.34;
        if (inArtifactsView && manualFrameRef.current !== null) {
          manualFrameRef.current = null;
        }

        const autoFrameIdx =
          turnDone || inArtifactsView
            ? 0
            : (17 + Math.round(spinEase * backToFrontSteps)) %
              WEALTH_DOU_FRAMES.length;
        const frameIdx =
          !inArtifactsView && manualFrameRef.current !== null
            ? manualFrameRef.current
            : autoFrameIdx;

        if (frameIdx !== lastFrameRef.current) {
          lastFrameRef.current = frameIdx;
          drawMainAndOutlines(frameIdx);
        }

        // Phase 1 -> Phase 2 glide (Left Large -> Right Normal on Desktop; Upper -> Top on Mobile)
        const moveRightP = easeInOut(clamp01((currStage - 0.18) / 0.42));

        const douLeftPct = isDesktop ? lerp(25, 76, moveRightP) : 50;
        const douTopPct = isDesktop ? 50 : lerp(33, 21, moveRightP);
        const douScale = isDesktop
          ? lerp(1.2, 0.96, moveRightP)
          : lerp(1.04, 0.72, moveRightP);

        if (douLayerRef.current) {
          douLayerRef.current.style.left = `${douLeftPct}%`;
          douLayerRef.current.style.top = `${douTopPct}%`;
          douLayerRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${douScale})`;
          douLayerRef.current.style.opacity = `${Math.max(0.28, easeOutCubic(clamp01(spinT / 0.35)) || (currStage > 0.02 ? 1 : 0.28))}`;
        }

        // 6 Thin glowing hollow contour lines fanning symmetrically left-3 / right-3
        const fanFadeForPins = 1 - moveRightP * 0.62;
        WEALTH_OUTLINE_SPECS.forEach((spec, idx) => {
          const el = outlineWrapRefs.current[idx];
          if (!el) return;
          const p = easeOutCubic(clamp01((spinT - spec.delay) / 0.42));
          el.style.transform = `translate3d(${spec.offsetX * fanScale * p}px, ${spec.offsetY * fanScale * p}px, 0) scale(${spec.scale})`;
          el.style.opacity = `${p * spec.opacity * fanFadeForPins}`;
        });

        // Intro copy reveals with spin, folds upward during Phase 2 transition
        const introEnter = easeOutCubic(clamp01(spinT / 0.45));
        const introFold = 1 - clamp01((currStage - 0.16) / 0.22);
        const introOpacity = Math.max(0, introEnter * introFold);
        if (introRef.current) {
          introRef.current.style.opacity = `${introOpacity}`;
          introRef.current.style.transform = `translate3d(${isDesktop ? (1 - introEnter) * 24 : 0}px, ${(1 - introFold) * -22}px, 0)`;
          introRef.current.style.pointerEvents = introOpacity > 0.25 ? 'auto' : 'none';
        }

        // Artifacts Panel & Pins unlock cleanly once Dou finishes gliding right
        const artifactsReveal = easeOutCubic(clamp01((currStage - 0.46) / 0.28));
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
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = Math.max(0, lastFrameRef.current);
    manualFrameRef.current = current;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startFrame: current,
    };
  };

  const onDouPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    const frameStep = Math.round(deltaX / 9);
    const len = WEALTH_DOU_FRAMES.length;
    const nextFrame = (((dragStateRef.current.startFrame + frameStep) % len) + len) % len;
    manualFrameRef.current = nextFrame;
    if (nextFrame !== lastFrameRef.current) {
      lastFrameRef.current = nextFrame;
      drawMainAndOutlines(nextFrame);
    }
  };

  const onDouPointerUp = () => {
    dragStateRef.current.active = false;
  };

  if (reducedMotion) {
    return (
      <section
        id="section-wealth"
        className="relative z-10 border-b border-white/[0.08] px-[6%] py-20"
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
      className="relative z-10 h-[175svh] border-b border-white/[0.08] lg:h-[195vh]"
    >
      <span id="section-artifacts" className="sr-only" aria-hidden="true" />

      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden px-[5%] pt-12 lg:px-[6%] lg:pt-10">
        {/* Drifting Warm Yellow-Orange Ambient Orbs */}
        <div
          aria-hidden="true"
          className="animate-orb-a pointer-events-none absolute left-[12%] top-[20%] h-[40svh] w-[40svh] rounded-full opacity-55 blur-3xl lg:h-[46vh] lg:w-[46vh]"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 152, 56, 0.22) 0%, rgba(184, 52, 22, 0.12) 55%, transparent 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-orb-b pointer-events-none absolute right-[16%] bottom-[16%] h-[30svh] w-[30svh] rounded-full opacity-45 blur-3xl lg:h-[36vh] lg:w-[36vh]"
          style={{
            background:
              'radial-gradient(circle, rgba(241, 199, 125, 0.18) 0%, transparent 74%)',
          }}
        />

        <div className="relative mx-auto h-[88svh] w-full max-w-[1280px] lg:h-[84vh]">
          {/* ================= MOVING CANVAS DOU LAYER (Locked 27:50 Ratio + 6 Glowing Thin Outlines + Drag 360°) ================= */}
          <div
            ref={douLayerRef}
            onPointerDown={onDouPointerDown}
            onPointerMove={onDouPointerMove}
            onPointerUp={onDouPointerUp}
            onPointerCancel={onDouPointerUp}
            style={{
              left: '50%',
              top: '33%',
              transform: 'translate3d(-50%, -50%, 0) scale(1.04)',
            }}
            className="pointer-events-auto absolute z-20 aspect-[27/50] h-[42svh] w-auto touch-pan-y cursor-grab select-none will-change-transform active:cursor-grabbing sm:h-[48svh] lg:h-[62vh]"
          >
            {/* Pin-specific focus halo once artifacts unlock */}
            <div
              ref={pinHaloRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-10%] rounded-full opacity-0 blur-3xl transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle at ${activeArtifact.pinLeft} ${activeArtifact.pinTop}, ${activeArtifact.glowColor} 0%, rgba(245,130,41,0.12) 34%, transparent 66%)`,
              }}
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
            className="absolute bottom-[5%] left-0 right-0 z-20 flex flex-col items-center text-center will-change-transform lg:bottom-auto lg:left-[50%] lg:top-[22%] lg:w-[46%] lg:items-start lg:text-left"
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
            <p className="mt-3 text-[0.72rem] text-[#9e8d86]">
              左右拖曳斗燈可自由轉圈檢視每一面細節
            </p>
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
              <div className="relative col-span-3 flex h-16 items-center justify-center overflow-hidden sm:col-span-4 sm:h-24 lg:h-36">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full blur-2xl"
                  style={{
                    background: `radial-gradient(circle, ${activeArtifact.glowColor} 0%, transparent 72%)`,
                  }}
                />
                <img
                  src={activeArtifact.image}
                  alt={activeArtifact.name}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: activeArtifact.cropPosition }}
                  className="relative z-10 h-full w-full -translate-y-0.5 scale-[2.2] object-cover drop-shadow-[0_10px_24px_rgba(245,130,41,0.4)] transition-transform duration-500 [mask-image:radial-gradient(circle,black_44%,transparent_72%)]"
                />
              </div>

              <div className="col-span-9 sm:col-span-8">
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
