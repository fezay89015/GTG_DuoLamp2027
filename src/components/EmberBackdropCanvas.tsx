import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { getScrollContainer, getScrollTop } from '../utils/scrollContainer';

type DepthLayer = 'far' | 'mid' | 'near';

interface EmberDot {
  x: number;
  y: number;
  radius: number;
  depth: DepthLayer;
  baseUpSpeed: number;
  scrollFactor: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  hue: 'yellow' | 'gold' | 'orange';
  alpha: number;
  trail: Array<{ x: number; y: number }>;
}

/**
 * Full-bleed background firelight embers:
 * - Warm Yellow / Gold / Amber-Orange palette only (calm, uncluttered)
 * - 3 depth-of-field tiers:
 *   - 'far': larger soft out-of-focus bokeh circles, subtle low alpha, slow parallax
 *   - 'mid': soft medium glowing dots
 *   - 'near': crisp foreground circular sparks with gentle fading trails
 * - Signed vertical scroll inertia (idle drifts gently upward; scroll down accelerates up; scroll up sweeps down)
 */
export function EmberBackdropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastScrollY = getScrollTop();
    let signedScrollVel = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const COUNT = 26;

    const dots: EmberDot[] = Array.from({ length: COUNT }, (_, i) => {
      const depth: DepthLayer = i % 3 === 0 ? 'far' : i % 3 === 1 ? 'mid' : 'near';
      const hue: EmberDot['hue'] =
        i % 3 === 0 ? 'yellow' : i % 3 === 1 ? 'gold' : 'orange';

      if (depth === 'far') {
        return {
          x: Math.random(),
          y: Math.random(),
          radius: 5.5 + (i % 4) * 1.8, // wide bokeh blur
          depth,
          baseUpSpeed: 10 + (i % 3) * 4,
          scrollFactor: 0.35,
          swayAmp: 8 + (i % 3) * 4,
          swayFreq: 0.35 + (i % 4) * 0.1,
          phase: i * 1.7,
          hue,
          alpha: 0.14 + (i % 3) * 0.05,
          trail: [],
        };
      }

      if (depth === 'mid') {
        return {
          x: Math.random(),
          y: Math.random(),
          radius: 1.5 + (i % 3) * 0.45,
          depth,
          baseUpSpeed: 18 + (i % 4) * 5,
          scrollFactor: 0.68,
          swayAmp: 11 + (i % 3) * 5,
          swayFreq: 0.48 + (i % 4) * 0.15,
          phase: i * 1.3,
          hue,
          alpha: 0.32 + (i % 3) * 0.08,
          trail: [],
        };
      }

      return {
        x: Math.random(),
        y: Math.random(),
        radius: 1.0 + (i % 3) * 0.35,
        depth,
        baseUpSpeed: 26 + (i % 4) * 6,
        scrollFactor: 1.05,
        swayAmp: 14 + (i % 4) * 6,
        swayFreq: 0.6 + (i % 4) * 0.18,
        phase: i * 1.15,
        hue,
        alpha: 0.56 + (i % 3) * 0.12,
        trail: [],
      };
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      for (const d of dots) {
        d.trail = [];
      }
    };

    const onScroll = () => {
      const currentY = getScrollTop();
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      signedScrollVel = Math.max(-1600, Math.min(1600, signedScrollVel + deltaY * 5.8));
    };

    const getRgba = (hue: EmberDot['hue'], a: number) => {
      if (hue === 'yellow') return `rgba(255, 234, 152, ${a})`;
      if (hue === 'gold') return `rgba(248, 198, 98, ${a})`;
      return `rgba(246, 138, 44, ${a})`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      signedScrollVel *= Math.pow(0.04, dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const tSec = now * 0.001;

      for (const d of dots) {
        const vy = -d.baseUpSpeed - signedScrollVel * d.scrollFactor;
        const prevNormY = d.y;
        d.y += (vy * dt) / Math.max(1, height);

        let wrapped = false;
        if (d.y < -0.08) {
          d.y = 1.06;
          d.x = Math.random();
          wrapped = true;
        } else if (d.y > 1.08 && prevNormY <= 1.08) {
          d.y = -0.06;
          d.x = Math.random();
          wrapped = true;
        }

        const px = d.x * width + Math.sin(tSec * d.swayFreq + d.phase) * d.swayAmp;
        const py = d.y * height;

        // Far blurred orbs: pure soft out-of-focus glow, no sharp dot or distracting trail
        if (d.depth === 'far') {
          const haloR = d.radius * 3.4;
          const grad = ctx.createRadialGradient(px, py, 0, px, py, haloR);
          grad.addColorStop(0, getRgba(d.hue, d.alpha));
          grad.addColorStop(0.5, getRgba(d.hue, d.alpha * 0.45));
          grad.addColorStop(1, getRgba(d.hue, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, haloR, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const maxTrail = d.depth === 'near' ? 7 : 4;
        if (wrapped) {
          d.trail = [{ x: px, y: py }];
        } else {
          d.trail.unshift({ x: px, y: py });
          if (d.trail.length > maxTrail) {
            d.trail.length = maxTrail;
          }
        }

        // Draw smooth fading trail
        if (d.trail.length > 1) {
          for (let i = 0; i < d.trail.length - 1; i++) {
            const p0 = d.trail[i];
            const p1 = d.trail[i + 1];
            const frac = 1 - i / d.trail.length;
            ctx.strokeStyle = getRgba(d.hue, d.alpha * frac * 0.36);
            ctx.lineWidth = Math.max(0.5, d.radius * 1.25 * frac);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Soft outer halo + crisp circular core
        const haloR = d.depth === 'mid' ? d.radius * 5.2 : d.radius * 3.2;
        const halo = ctx.createRadialGradient(px, py, 0, px, py, haloR);
        halo.addColorStop(0, getRgba(d.hue, d.alpha));
        halo.addColorStop(0.45, getRgba(d.hue, d.alpha * 0.35));
        halo.addColorStop(1, getRgba(d.hue, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fill();

        if (d.depth === 'near') {
          ctx.fillStyle = getRgba(d.hue, Math.min(1, d.alpha + 0.3));
          ctx.beginPath();
          ctx.arc(px, py, d.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    const scrollTarget: EventTarget = getScrollContainer() ?? window;
    window.addEventListener('resize', resize);
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      scrollTarget.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
