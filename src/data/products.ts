import artifactsRaw from './artifacts.json';
import comparisonRaw from './comparison.json';
import { GTG_LAMP_URL, GTG_LAMP_URLS, WEALTH_DOU_FRAMES } from '../config/scrollytelling';

export type BlessingId =
  | 'wealth-dou'
  | 'love-dou'
  | 'bright-lamp'
  | 'wealth-lamp'
  | 'yuelao-lamp'
  | 'taisui-lamp';

export interface BlessingProduct {
  id: BlessingId;
  name: string;
  tierLabel: string;
  isDuoFlagship: boolean;
  accentColor: string;
  glowColor: string;
  tagline: string;
  shortDesc: string;
  corePrayers: string[];
  guardianDirection: string;
  suitableNeeds: string;
  targetAudience: string;
  ritualFormat: string;
}

export interface DouArtifactItem {
  id: string;
  order: number;
  name: string;
  meaning: string;
  image: string;
  isCutout?: boolean;
  blendDarkBg?: boolean;
  previewRotate?: number;
  previewScale?: number;
  cropPosition: string;
  pinTop: string;
  pinLeft: string;
  glowColor: string;
}

export const BLESSING_PRODUCTS: BlessingProduct[] = comparisonRaw as BlessingProduct[];
export const DOU_ARTIFACTS: DouArtifactItem[] = artifactsRaw as DouArtifactItem[];
export { GTG_LAMP_URL, GTG_LAMP_URLS, WEALTH_DOU_FRAMES };
