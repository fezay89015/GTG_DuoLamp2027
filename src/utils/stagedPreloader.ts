import {
  LAMP_ASSETS,
  LOVE_DOU_FRAMES,
  WEALTH_DOU_FRAMES,
} from '../config/scrollytelling';

const SEAL_EMBLEM_SRC =
  '/assets/aistudio/Gemini_Generated_Image_4eb7dd6bdd1e2ced_7f544aec.jpeg';

const imageCache = new Map<string, HTMLImageElement>();
let preloadStarted = false;

type ReadyListener = (src: string, img: HTMLImageElement) => void;
const listeners = new Set<ReadyListener>();

export function subscribeImageReady(fn: ReadyListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getCachedImage(src: string): HTMLImageElement | null {
  return imageCache.get(src) ?? null;
}

export function loadSingleImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    const img = existing ?? new Image();
    img.crossOrigin = 'anonymous';
    imageCache.set(src, img);

    const finalize = () => {
      listeners.forEach((fn) => fn(src, img));
      resolve(img);
    };

    if (img.complete && img.naturalWidth > 0) {
      finalize();
      return;
    }

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finalize);
      } else {
        finalize();
      }
    };
    img.onerror = () => resolve(img);
    if (!img.src) img.src = src;
  });
}

async function loadInBatches(
  urls: string[],
  batchSize: number,
  gapMs: number
): Promise<void> {
  for (let i = 0; i < urls.length; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    await Promise.all(slice.map((u) => loadSingleImage(u)));
    if (gapMs > 0 && i + batchSize < urls.length) {
      await new Promise((r) => window.setTimeout(r, gapMs));
    }
  }
}

/**
 * Staged sequential image preloader designed for Netlify / mobile bandwidth:
 * Stage 1: Hero LOGO + 平安財利斗 (frame 0 first, then remaining frames)
 * Stage 2: 姻緣斗 (only starts AFTER Stage 1 finishes, gentle batches)
 * Stage 3: 三盞燈實拍素材 (only starts AFTER Stage 2 finishes)
 */
export function startStagedPreload(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  (async () => {
    // Stage 1: Above-the-fold Hero LOGO + 平安財利斗 front frame (0) & exact back frame (21 = 八卦面) immediately
    await Promise.all([
      loadSingleImage(SEAL_EMBLEM_SRC),
      loadSingleImage(WEALTH_DOU_FRAMES[0]),
      loadSingleImage(WEALTH_DOU_FRAMES[21]),
    ]);
    await loadInBatches(
      WEALTH_DOU_FRAMES.filter((_, idx) => idx !== 0 && idx !== 21),
      4,
      24
    );

    // Stage 2: 姻緣斗 gently after Stage 1 finishes
    await loadSingleImage(LOVE_DOU_FRAMES[0]);
    await loadInBatches(LOVE_DOU_FRAMES.slice(1), 3, 45);

    // Stage 3: 三盞燈 & 比較圖實拍最後依序讀取
    await loadInBatches(Object.values(LAMP_ASSETS), 2, 40);
  })();
}
