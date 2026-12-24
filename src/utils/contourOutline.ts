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

/**
 * Extracts a razor-thin hollow outline-ONLY contour (zero solid fill) from a transparent PNG.
 * Uses 8 radial offsets of a solid tinted silhouette followed by `destination-out` center punch.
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
  const sCtx = scratchCanvas.getContext('2d');
  if (!ctx || !sCtx) return;

  const cw = target.width;
  const ch = target.height;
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

  // 1. Solid tinted mask on scratch canvas
  sCtx.save();
  sCtx.globalCompositeOperation = 'source-over';
  sCtx.clearRect(0, 0, cw, ch);
  sCtx.drawImage(img, dx, dy, dw, dh);
  sCtx.globalCompositeOperation = 'source-in';
  sCtx.fillStyle = strokeColor;
  sCtx.fillRect(0, 0, cw, ch);
  sCtx.restore();

  // 2. Stamp 8 radial offsets, then punch out the interior to leave only a thin glowing line
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, cw, ch);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.drawImage(
      scratchCanvas,
      Math.cos(angle) * thickness,
      Math.sin(angle) * thickness
    );
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}
