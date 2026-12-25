export interface OutlineSpec {
  dir: -1 | 1;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
  delay: number;
  color: string;
  glow: string;
}

export const LOVE_OUTLINE_SPECS: OutlineSpec[] = [
  // Left 3 thin glowing contour lines fanning outward with graduated fade
  {
    dir: -1,
    offsetX: -32,
    offsetY: -2,
    scale: 0.985,
    opacity: 0.72,
    delay: 0.06,
    color: '#ffb4c2',
    glow: 'rgba(245, 130, 156, 0.72)',
  },
  {
    dir: -1,
    offsetX: -66,
    offsetY: -6,
    scale: 0.955,
    opacity: 0.44,
    delay: 0.2,
    color: '#f5cc82',
    glow: 'rgba(241, 199, 125, 0.58)',
  },
  {
    dir: -1,
    offsetX: -100,
    offsetY: -10,
    scale: 0.925,
    opacity: 0.24,
    delay: 0.34,
    color: '#eb7a88',
    glow: 'rgba(235, 122, 136, 0.46)',
  },
  // Right 3 symmetrically mirrored
  {
    dir: 1,
    offsetX: 32,
    offsetY: -2,
    scale: 0.985,
    opacity: 0.72,
    delay: 0.06,
    color: '#ffb4c2',
    glow: 'rgba(245, 130, 156, 0.72)',
  },
  {
    dir: 1,
    offsetX: 66,
    offsetY: -6,
    scale: 0.955,
    opacity: 0.44,
    delay: 0.2,
    color: '#f5cc82',
    glow: 'rgba(241, 199, 125, 0.58)',
  },
  {
    dir: 1,
    offsetX: 100,
    offsetY: -10,
    scale: 0.925,
    opacity: 0.24,
    delay: 0.34,
    color: '#eb7a88',
    glow: 'rgba(235, 122, 136, 0.46)',
  },
];

export const WEALTH_OUTLINE_SPECS: OutlineSpec[] = [
  // Left 3 thin glowing warm-gold/amber contour lines fanning outward
  {
    dir: -1,
    offsetX: -32,
    offsetY: -2,
    scale: 0.985,
    opacity: 0.72,
    delay: 0.04,
    color: '#ffe09a',
    glow: 'rgba(245, 195, 109, 0.78)',
  },
  {
    dir: -1,
    offsetX: -66,
    offsetY: -6,
    scale: 0.955,
    opacity: 0.44,
    delay: 0.16,
    color: '#f5a142',
    glow: 'rgba(245, 130, 41, 0.62)',
  },
  {
    dir: -1,
    offsetX: -100,
    offsetY: -10,
    scale: 0.925,
    opacity: 0.24,
    delay: 0.28,
    color: '#e0582a',
    glow: 'rgba(224, 77, 31, 0.48)',
  },
  // Right 3 symmetrically mirrored
  {
    dir: 1,
    offsetX: 32,
    offsetY: -2,
    scale: 0.985,
    opacity: 0.72,
    delay: 0.04,
    color: '#ffe09a',
    glow: 'rgba(245, 195, 109, 0.78)',
  },
  {
    dir: 1,
    offsetX: 66,
    offsetY: -6,
    scale: 0.955,
    opacity: 0.44,
    delay: 0.16,
    color: '#f5a142',
    glow: 'rgba(245, 130, 41, 0.62)',
  },
  {
    dir: 1,
    offsetX: 100,
    offsetY: -10,
    scale: 0.925,
    opacity: 0.24,
    delay: 0.28,
    color: '#e0582a',
    glow: 'rgba(224, 77, 31, 0.48)',
  },
];

// Permanent per-image cache of the thin white hollow edge mask (computed ONCE per frame URL, ~0.2ms tint per layer thereafter)
const outlineMaskCache = new Map<string, HTMLCanvasElement>();

function getOrCreateOutlineMask(
  img: HTMLImageElement,
  cw: number,
  ch: number,
  scratchCanvas: HTMLCanvasElement,
  thickness: number
): HTMLCanvasElement | null {
  const key = `${img.currentSrc || img.src}|${cw}x${ch}|${thickness}`;
  const cached = outlineMaskCache.get(key);
  if (cached) return cached;

  if (!img.complete || img.naturalWidth === 0) return null;
  const sCtx = scratchCanvas.getContext('2d');
  if (!sCtx) return null;

  if (scratchCanvas.width !== cw || scratchCanvas.height !== ch) {
    scratchCanvas.width = cw;
    scratchCanvas.height = ch;
  }

  const pad = Math.ceil(thickness * 4) + 2;
  const scale = Math.min(
    (cw - pad) / img.naturalWidth,
    (ch - pad) / img.naturalHeight
  );
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;

  // 1. Solid white silhouette on scratch canvas
  sCtx.save();
  sCtx.globalCompositeOperation = 'source-over';
  sCtx.clearRect(0, 0, cw, ch);
  sCtx.drawImage(img, dx, dy, dw, dh);
  sCtx.globalCompositeOperation = 'source-in';
  sCtx.fillStyle = '#ffffff';
  sCtx.fillRect(0, 0, cw, ch);
  sCtx.restore();

  // 2. Stamp 8 radial offsets onto cached mask, then punch out center for a razor-thin hollow line
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = cw;
  maskCanvas.height = ch;
  const mCtx = maskCanvas.getContext('2d');
  if (!mCtx) return null;

  mCtx.save();
  mCtx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    mCtx.drawImage(
      scratchCanvas,
      Math.cos(angle) * thickness,
      Math.sin(angle) * thickness
    );
  }
  mCtx.globalCompositeOperation = 'destination-out';
  mCtx.drawImage(img, dx, dy, dw, dh);
  mCtx.restore();

  outlineMaskCache.set(key, maskCanvas);
  return maskCanvas;
}

/**
 * Draws a razor-thin hollow outline-ONLY contour (zero solid fill) from a transparent PNG.
 * Uses a per-frame cached edge mask so all 6 glowing layers stay locked in real time during manual dragging.
 */
export function buildHollowOutline(
  target: HTMLCanvasElement | null,
  img: HTMLImageElement,
  strokeColor: string,
  scratchCanvas: HTMLCanvasElement,
  thickness = 1.15
) {
  if (!target || !img.complete || img.naturalWidth === 0) return;
  const ctx = target.getContext('2d');
  if (!ctx) return;

  const cw = target.width;
  const ch = target.height;
  const mask = getOrCreateOutlineMask(img, cw, ch, scratchCanvas, thickness);
  if (!mask) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(mask, 0, 0, cw, ch);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = strokeColor;
  ctx.fillRect(0, 0, cw, ch);
  ctx.restore();
}
