export const GTG_LAMP_URL = 'https://www.gtg.org.tw/lamp?fb=20270220';

export const GTG_LAMP_URLS = {
  home: 'https://www.gtg.org.tw/lamp?fb=20270220',
  'taisui-lamp': 'https://www.gtg.org.tw/lamp/48?fb=20270220',
  'bright-lamp': 'https://www.gtg.org.tw/lamp/37?fb=20270220',
  'yuelao-lamp': 'https://www.gtg.org.tw/lamp/38?fb=20270220',
  'wealth-lamp': 'https://www.gtg.org.tw/lamp/36?fb=20270220',
  'love-dou': 'https://www.gtg.org.tw/lamp/35?fb=20270220',
  'wealth-dou': 'https://www.gtg.org.tw/lamp/28?fb=20270220',
} as const;

export const WEALTH_DOU_FRAMES: string[] = [
  '/assets/aistudio/______00000_26ad1d41.png',
  '/assets/aistudio/______00030_a2e158ba.png',
  '/assets/aistudio/______00043_367bfae6.png',
  '/assets/aistudio/______00058_cac2350a.png',
  '/assets/aistudio/______00071_40caeba2.png',
  '/assets/aistudio/______00084_687561d2.png',
  '/assets/aistudio/______00107_3ce4d337.png',
  '/assets/aistudio/______00116_29931d09.png',
  '/assets/aistudio/______00120_a6b71c1b.png',
  '/assets/aistudio/______00128_8ed41024.png',
  '/assets/aistudio/______00135_307e603a.png',
  '/assets/aistudio/______00154_e9201662.png',
  '/assets/aistudio/______00177_b4781321.png',
  '/assets/aistudio/______00188_dce31b40.png',
  '/assets/aistudio/______00211_33f67cd4.png',
  '/assets/aistudio/______00234_4b0972ea.png',
  '/assets/aistudio/______00247_65c5ca7b.png',
  '/assets/aistudio/______00270_893c556b.png',
  '/assets/aistudio/______00287_051db8b4.png',
  '/assets/aistudio/______00312_567b59e6.png',
  '/assets/aistudio/______00336_d2f90ca3.png',
  '/assets/aistudio/______00346_55f75c61.png',
  '/assets/aistudio/______00360_5471bc2a.png',
  '/assets/aistudio/______00363_179b3846.png',
  '/assets/aistudio/______00381_4cffdf00.png',
  '/assets/aistudio/______00390_83b95219.png',
  '/assets/aistudio/______00446_53b25c48.png',
  '/assets/aistudio/______00469_884d2831.png',
  '/assets/aistudio/______00488_9804cc60.png',
  '/assets/aistudio/______00530_aa41d6a4.png',
  '/assets/aistudio/______00555_e7478f1b.png',
  '/assets/aistudio/______00566_35c2c55b.png',
  '/assets/aistudio/______00585_d0f40e85.png',
  '/assets/aistudio/______00606_0542484f.png',
  '/assets/aistudio/______00621_4ebfaf21.png',
  '/assets/aistudio/______00635_2206a3bd.png',
  '/assets/aistudio/______00648_421ac4be.png',
  '/assets/aistudio/______00670_44dd89c6.png',
];

export const LOVE_DOU_FRAMES: string[] = [
  '/assets/aistudio/____00000_e371877c.png',
  '/assets/aistudio/____00010_7770c383.png',
  '/assets/aistudio/____00019_bd4bda9f.png',
  '/assets/aistudio/____00027_49f0895d.png',
  '/assets/aistudio/____00047_cea9b94e.png',
  '/assets/aistudio/____00075_18dca0cd.png',
  '/assets/aistudio/____00102_b982254a.png',
  '/assets/aistudio/____00127_9589389f.png',
  '/assets/aistudio/____00141_af24742c.png',
  '/assets/aistudio/____00156_72d14c80.png',
  '/assets/aistudio/____00172_b3cc537e.png',
  '/assets/aistudio/____00191_7d5d2abb.png',
  '/assets/aistudio/____00216_28797641.png',
  '/assets/aistudio/____00262_1c5cc1bb.png',
  '/assets/aistudio/____00293_0e8543b4.png',
  '/assets/aistudio/____00300_0ee30985.png',
  '/assets/aistudio/____00310_6476f5f0.png',
  '/assets/aistudio/____00337_1b94e9db.png',
  '/assets/aistudio/____00346_e35cd4bc.png',
  '/assets/aistudio/____00362_0ee239ee.png',
  '/assets/aistudio/____00407_883508bd.png',
  '/assets/aistudio/____00421_b2a9436a.png',
  '/assets/aistudio/____00447_cf9afa2b.png',
  '/assets/aistudio/____00458_6df73996.png',
];

export const LOVE_DOU_FILTER = 'saturate(1.38) contrast(1.1) brightness(1.06)';

export const BRAND_LOGO_SRC = '/assets/aistudio/___6b605f4c.png';
export const GIFT_STRAW_SRC = '/assets/aistudio/____________1_8a7e9884.png';
export const GIFT_CUP_SRC = '/assets/aistudio/DSC01287_7b895d6b.JPG';

export const LAMP_ASSETS = {
  base: '/assets/aistudio/___31a59b66.png',
  brightDeity: '/assets/aistudio/_____f4209393.png',
  yuelaoDeity: '/assets/aistudio/_____3251add3.png',
  brightFull: '/assets/aistudio/1525953964l2l9NW_37a5d912.png',
  yuelaoFull: '/assets/aistudio/1525954180lY65Br_ec5325f7.png',
  taisui: '/assets/aistudio/____4x_fd1ac1b0.png',
  wealthLamp: '/assets/aistudio/____5c93f631.png',
} as const;

export interface ScrollKeyframe {
  p: number;
  frame: number;
  x: number; // viewport width offset (-0.5 ~ 0.5)
  y: number; // viewport height offset (-0.5 ~ 0.5)
  scale: number;
  opacity: number;
  bgColor: string;
  glowColor: string;
  glowIntensity: number;
  baguaRing: number; // 0..1 expansion strength
  embers: number; // 0..1 particle opacity
}

/**
 * 平安財利斗主秀 keyframes（簡化為 3 大流暢階段）
 * 階段 1 (p 0.00 - 0.34): 整支登場、聚光燈掃過並旋轉至正面
 * 階段 2 (p 0.34 - 0.68): 斗身微距特寫（三重金元寶、祥龍鳳凰與八卦面轉換）
 * 階段 3 (p 0.68 - 1.00): 頂部華蓋法器上移與 360° 收尾定格
 */
export const WEALTH_DOU_KEYFRAMES: ScrollKeyframe[] = [
  {
    p: 0.0,
    frame: 12,
    x: 0.0,
    y: 0.16,
    scale: 0.82,
    opacity: 0.2,
    bgColor: '#040102',
    glowColor: 'rgba(224, 77, 31, 0.38)',
    glowIntensity: 0.6,
    baguaRing: 0,
    embers: 0,
  },
  {
    p: 0.24,
    frame: 0,
    x: -0.2,
    y: 0.01,
    scale: 0.9,
    opacity: 1,
    bgColor: '#0b0203',
    glowColor: 'rgba(245, 130, 41, 0.42)',
    glowIntensity: 1.0,
    baguaRing: 0,
    embers: 0.15,
  },
  {
    p: 0.44,
    frame: 0,
    x: -0.22,
    y: -0.34,
    scale: 1.98,
    opacity: 1,
    bgColor: '#130404',
    glowColor: 'rgba(241, 199, 125, 0.4)',
    glowIntensity: 1.0,
    baguaRing: 0,
    embers: 0.25,
  },
  {
    p: 0.62,
    frame: 17,
    x: 0.2,
    y: -0.34,
    scale: 2.02,
    opacity: 1,
    bgColor: '#070914',
    glowColor: 'rgba(224, 77, 31, 0.35)',
    glowIntensity: 0.95,
    baguaRing: 1.0,
    embers: 0.2,
  },
  {
    p: 0.8,
    frame: 2,
    x: -0.2,
    y: 0.32,
    scale: 1.88,
    opacity: 1,
    bgColor: '#120405',
    glowColor: 'rgba(245, 130, 41, 0.44)',
    glowIntensity: 1.0,
    baguaRing: 0,
    embers: 1.0,
  },
  {
    p: 0.95,
    frame: 37,
    x: 0.0,
    y: 0.0,
    scale: 0.86,
    opacity: 1,
    bgColor: '#070203',
    glowColor: 'rgba(245, 130, 41, 0.36)',
    glowIntensity: 0.9,
    baguaRing: 0,
    embers: 0.4,
  },
  {
    p: 1.0,
    frame: 37,
    x: 0.0,
    y: -0.08,
    scale: 0.82,
    opacity: 0.15,
    bgColor: '#050203',
    glowColor: 'rgba(184, 32, 26, 0.22)',
    glowIntensity: 0.5,
    baguaRing: 0,
    embers: 0.1,
  },
];

/**
 * 姻緣斗 keyframes（簡化為 2 個流暢階段，後續可隨時置換實拍序列圖）
 */
export const LOVE_DOU_KEYFRAMES: ScrollKeyframe[] = [
  {
    p: 0.0,
    frame: 0,
    x: 0.18,
    y: 0.08,
    scale: 0.88,
    opacity: 0.35,
    bgColor: '#070204',
    glowColor: 'rgba(235, 122, 136, 0.32)',
    glowIntensity: 0.7,
    baguaRing: 0,
    embers: 0.1,
  },
  {
    p: 0.45,
    frame: 0,
    x: 0.2,
    y: 0.0,
    scale: 1.02,
    opacity: 1,
    bgColor: '#150408',
    glowColor: 'rgba(235, 122, 136, 0.42)',
    glowIntensity: 1.0,
    baguaRing: 0,
    embers: 0.5,
  },
  {
    p: 0.85,
    frame: 0,
    x: -0.18,
    y: -0.04,
    scale: 1.32,
    opacity: 1,
    bgColor: '#110306',
    glowColor: 'rgba(241, 199, 125, 0.36)',
    glowIntensity: 0.95,
    baguaRing: 0,
    embers: 0.65,
  },
  {
    p: 1.0,
    frame: 0,
    x: -0.18,
    y: -0.1,
    scale: 1.25,
    opacity: 0.4,
    bgColor: '#060203',
    glowColor: 'rgba(235, 122, 136, 0.2)',
    glowIntensity: 0.5,
    baguaRing: 0,
    embers: 0.2,
  },
];

export const SITE_META = {
  templeName: '台中廣天宮',
  campaignTitle: '年Duo斗燈',
  subtitle: '財神開基祖廟 · 年度祈福旗艦',
  address: '台中市北屯區遼陽五街 131 號（服務地址可依需求微調）',
  contact: '【待填：聯絡電話與官方客服】',
  serviceHours: '【待填：每日服務時間】',
};

export function interpolateKeyframes(
  keyframes: ScrollKeyframe[],
  p: number
): ScrollKeyframe {
  const clamped = Math.max(0, Math.min(1, p));
  let start = keyframes[0];
  let end = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (clamped >= keyframes[i].p && clamped <= keyframes[i + 1].p) {
      start = keyframes[i];
      end = keyframes[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, end.p - start.p);
  const rawT = Math.max(0, Math.min(1, (clamped - start.p) / span));
  const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

  const lerp = (a: number, b: number) => a + (b - a) * ease;

  return {
    p: clamped,
    frame: Math.round(lerp(start.frame, end.frame)),
    x: lerp(start.x, end.x),
    y: lerp(start.y, end.y),
    scale: lerp(start.scale, end.scale),
    opacity: lerp(start.opacity, end.opacity),
    bgColor: ease < 0.5 ? start.bgColor : end.bgColor,
    glowColor: ease < 0.5 ? start.glowColor : end.glowColor,
    glowIntensity: lerp(start.glowIntensity, end.glowIntensity),
    baguaRing: lerp(start.baguaRing, end.baguaRing),
    embers: lerp(start.embers, end.embers),
  };
}
