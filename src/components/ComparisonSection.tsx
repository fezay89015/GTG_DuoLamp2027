import { ArrowUp, ArrowUpRight, Gift, LayoutGrid, ShoppingBag } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  GIFT_CUP_SRC,
  GIFT_STRAW_SRC,
  LAMP_ASSETS,
  LOVE_DOU_FILTER,
  LOVE_DOU_FRAMES,
  WEALTH_DOU_FRAMES,
} from '../config/scrollytelling';
import { BLESSING_PRODUCTS, BlessingId, GTG_LAMP_URL } from '../data/products';
import { getScrollContainer } from '../utils/scrollContainer';
import { BlessingVisual } from './BlessingVisual';

type BundleFilter =
  | 'all'
  | 'bright-taisui'
  | 'yuelao-taisui'
  | 'wealth-lamp'
  | 'love-dou'
  | 'wealth-dou';

const THUMB_SRC: Record<BlessingId, string> = {
  'wealth-dou': WEALTH_DOU_FRAMES[0],
  'love-dou': LOVE_DOU_FRAMES[0],
  'bright-lamp': LAMP_ASSETS.brightFull,
  'wealth-lamp': LAMP_ASSETS.wealthLamp,
  'yuelao-lamp': LAMP_ASSETS.yuelaoFull,
  'taisui-lamp': LAMP_ASSETS.taisui,
};

const BUNDLE_OPTIONS: Array<{
  key: BundleFilter;
  label: string;
  productIds: BlessingId[];
  thumbs: BlessingId[];
}> = [
  {
    key: 'all',
    label: '全部方案',
    productIds: [
      'wealth-dou',
      'love-dou',
      'bright-lamp',
      'wealth-lamp',
      'yuelao-lamp',
      'taisui-lamp',
    ],
    thumbs: [],
  },
  {
    key: 'bright-taisui',
    label: '光明燈＋太歲燈',
    productIds: ['bright-lamp', 'taisui-lamp'],
    thumbs: ['bright-lamp', 'taisui-lamp'],
  },
  {
    key: 'yuelao-taisui',
    label: '月老燈＋太歲燈',
    productIds: ['yuelao-lamp', 'taisui-lamp'],
    thumbs: ['yuelao-lamp', 'taisui-lamp'],
  },
  {
    key: 'wealth-lamp',
    label: '財神燈',
    productIds: ['wealth-lamp'],
    thumbs: ['wealth-lamp'],
  },
  {
    key: 'love-dou',
    label: '姻緣斗',
    productIds: ['love-dou'],
    thumbs: ['love-dou'],
  },
  {
    key: 'wealth-dou',
    label: '平安財利斗',
    productIds: ['wealth-dou'],
    thumbs: ['wealth-dou'],
  },
];

export function ComparisonSection() {
  const [selectedBundle, setSelectedBundle] = useState<BundleFilter>('all');
  const planSelectorRef = useRef<HTMLDivElement | null>(null);

  const handleScrollToPlans = () => {
    const el = planSelectorRef.current;
    if (!el) return;
    const container = getScrollContainer();
    const headerOffset = 68;
    if (container) {
      const targetTop = Math.max(
        0,
        Math.round(
          el.getBoundingClientRect().top -
            container.getBoundingClientRect().top +
            container.scrollTop -
            headerOffset
        )
      );
      container.scrollTo({ top: targetTop, behavior: 'smooth' });
      return;
    }
    const targetTop = Math.max(
      0,
      Math.round(el.getBoundingClientRect().top + window.scrollY - headerOffset)
    );
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const visibleProducts = useMemo(() => {
    const found = BUNDLE_OPTIONS.find((opt) => opt.key === selectedBundle);
    if (!found) return BLESSING_PRODUCTS;
    return found.productIds
      .map((id) => BLESSING_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [selectedBundle]);

  const activeBundle = BUNDLE_OPTIONS.find((opt) => opt.key === selectedBundle);
  const showBundlePerks = selectedBundle !== 'all';
  const isSingle = visibleProducts.length === 1;
  const isPair = visibleProducts.length === 2;

  return (
    <section
      id="section-compare"
      className="relative z-10 mx-auto w-full min-w-0 max-w-[1320px] shrink-0 px-[4%] py-16 md:px-[5%] md:py-28"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[0.78rem] font-semibold tracking-[0.16em] text-[#f59b4c] md:text-[0.84rem]">
          商品規格比較圖區
        </p>
        <h2 className="mt-2 text-[clamp(1.7rem,4.3vw,3.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#faf6f2] [text-wrap:balance] md:mt-3">
          找出適合你的年度祈福方案
        </h2>
        <p className="mt-2 text-[0.82rem] leading-[1.6] text-[#b5a39b] md:mt-3 md:text-[0.96rem]">
          點選上方組合或單點項目，檢視祈求重點與專屬結緣好禮。
        </p>
      </div>

      {/* Full-Label Visual Thumbnail Switcher Buttons (Never Omits 「燈」) */}
      <div
        ref={planSelectorRef}
        role="group"
        aria-label="年度套組縮圖篩選"
        className="mt-6 grid scroll-mt-[68px] grid-cols-2 gap-2 border-y border-white/[0.1] py-4 sm:grid-cols-3 lg:grid-cols-6 sm:gap-2.5 md:mt-10 md:py-5"
      >
        {BUNDLE_OPTIONS.map((bundle) => {
          const active = selectedBundle === bundle.key;
          return (
            <button
              key={bundle.key}
              type="button"
              onClick={() => setSelectedBundle(bundle.key)}
              aria-pressed={active}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 transition-all active:scale-[0.97] ${
                active
                  ? 'border border-[#f5c36d]/85 bg-gradient-to-b from-[#f58229]/24 to-[#b8201a]/16 text-[#fff5df] shadow-[0_0_24px_rgba(245,130,41,0.28)]'
                  : 'border border-white/[0.1] bg-white/[0.03] text-[#b5a39b] hover:border-white/[0.25] hover:text-white'
              }`}
            >
              <div className="flex h-10 items-center justify-center">
                {bundle.thumbs.length === 0 ? (
                  <LayoutGrid
                    className={`h-5 w-5 ${active ? 'text-[#f5c36d]' : 'text-[#b5a39b]'}`}
                    aria-hidden="true"
                  />
                ) : (
                  <div className="flex items-center justify-center -space-x-2">
                    {bundle.thumbs.map((pid) => (
                      <img
                        key={pid}
                        src={THUMB_SRC[pid]}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={pid === 'love-dou' ? { filter: LOVE_DOU_FILTER } : undefined}
                        className="h-10 w-auto max-w-[36px] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                      />
                    ))}
                  </div>
                )}
              </div>
              <span className="whitespace-nowrap text-[0.76rem] font-semibold leading-none tracking-tight sm:text-[0.8rem]">
                {bundle.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Synchronized table-fixed Apple iPhone-Style Matrix: Equal Width Columns & Perfectly Aligned Horizontal Dividers */}
      <div className="mt-6 w-full min-w-0 md:mt-8">
        {!isSingle && !isPair && (
          <p className="mb-2 text-right text-[0.7rem] text-[#9e8d86] md:hidden">
            左右滑動並排比較全部 6 款 →
          </p>
        )}

        <div className={isSingle ? 'mx-auto w-full max-w-sm' : 'no-scrollbar w-full min-w-0 overflow-x-auto pb-2'}>
          <table
            className={`w-full table-fixed border-collapse text-center ${
              isSingle ? '' : isPair ? 'w-full' : 'min-w-[900px] lg:min-w-0'
            }`}
          >
            <thead>
              <tr className="border-b border-white/[0.14]">
                {visibleProducts.map((product) => (
                  <th
                    key={product.id}
                    scope="col"
                    className="border-r border-white/[0.08] px-3 pb-5 pt-2 align-top font-normal last:border-r-0 lg:px-4"
                  >
                    <div className="flex h-full flex-col items-center">
                      <div className="mb-3 flex h-24 w-full items-center justify-center sm:h-28 lg:h-32">
                        <BlessingVisual id={product.id} className="h-full" />
                      </div>
                      <span
                        className="flex min-h-[1.8rem] items-center justify-center text-[0.66rem] font-semibold leading-tight tracking-wider"
                        style={{ color: product.accentColor }}
                      >
                        {product.tierLabel}
                      </span>
                      <div className="mt-1 flex min-h-[2rem] items-center justify-center text-base font-bold text-[#faf6f2] lg:text-lg">
                        {product.name}
                      </div>
                      <a
                        href={GTG_LAMP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-glass-primary mt-3 inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[0.7rem] font-semibold text-white transition-all active:scale-[0.98] lg:px-4 lg:text-xs"
                      >
                        <span>{product.isDuoFlagship ? '安奉此斗' : '立即安奉'}</span>
                        <ArrowUpRight className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* Row 1: 祈求方向 */}
              <tr className="border-b border-white/[0.1]">
                {visibleProducts.map((product) => (
                  <td
                    key={product.id}
                    className="border-r border-white/[0.08] px-3 py-4 align-top last:border-r-0 lg:px-4 lg:py-5"
                  >
                    <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-[#9e8d86]">
                      祈求方向
                    </p>
                    <ul className="mt-2 space-y-0.5 text-[0.8rem] font-semibold text-[#faf6f2] lg:text-sm">
                      {product.corePrayers.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[0.72rem] leading-[1.55] text-[#c7b6ae] lg:text-xs lg:leading-[1.6]">
                      {product.guardianDirection}
                    </p>
                  </td>
                ))}
              </tr>

              {/* Row 2: 適合對象 */}
              <tr className="border-b border-white/[0.1]">
                {visibleProducts.map((product) => (
                  <td
                    key={product.id}
                    className="border-r border-white/[0.08] px-3 py-4 align-top last:border-r-0 lg:px-4 lg:py-5"
                  >
                    <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-[#9e8d86]">
                      適合對象
                    </p>
                    <p className="mt-2 text-[0.74rem] leading-[1.6] text-[#dccbc2] lg:text-xs lg:leading-[1.65]">
                      {product.targetAudience}
                    </p>
                    <p className="mt-1.5 text-[0.68rem] leading-[1.5] text-[#a89993]">
                      {product.suitableNeeds}
                    </p>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Contextual Gift / Add-On Block: Seamless (No Outer Border/Color Block) & Compact Side-by-Side on Mobile */}
        {showBundlePerks && (
          <div className="mx-auto mt-8 max-w-4xl px-0 pb-4 pt-2 sm:mt-10 sm:px-4">
            <div className="text-center">
              <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-[#f5c36d] sm:text-[0.76rem]">
                此方案專屬（{activeBundle?.label}）· 優惠二選一
              </p>
              <h3 className="mt-1 text-[clamp(1.15rem,2.6vw,1.8rem)] font-bold tracking-[-0.02em] text-[#faf6f2]">
                免費結緣 <span className="text-keynote-gold">或</span> 加價換購
              </h3>
            </div>

            <div className="relative mt-4 grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-1.5 sm:mt-6 sm:gap-5">
              {/* Option 1: 免費結緣 財源管進 */}
              <article className="surface-liquid-glass flex flex-col items-center rounded-2xl p-2.5 text-center sm:rounded-[1.5rem] sm:p-5">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#f5c36d]/45 bg-[#f5c36d]/12 px-2 py-0.5 text-[0.62rem] font-bold tracking-wider text-[#f5c36d] sm:gap-1.5 sm:px-3.5 sm:py-1 sm:text-[0.72rem]">
                  <Gift className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>免費結緣</span>
                </div>
                <h4 className="mt-2 text-[0.82rem] font-bold leading-tight text-[#faf6f2] sm:mt-2.5 sm:text-xl">
                  財源管進一組
                </h4>
                <p className="mt-1 text-[0.62rem] leading-[1.35] text-[#b5a39b] sm:text-[0.72rem]">
                  禮盒＋收納袋＋吸管與清潔刷
                </p>

                <div className="mt-2.5 flex h-24 w-full items-center justify-center rounded-xl bg-white/[0.03] p-1.5 sm:mt-4 sm:h-48 sm:rounded-2xl sm:p-2.5">
                  <img
                    src={GIFT_STRAW_SRC}
                    alt="免費結緣 財源管進一組"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-auto max-w-full object-contain drop-shadow-[0_10px_20px_rgba(245,195,109,0.22)]"
                  />
                </div>
              </article>

              {/* Center Glowing 「或」 Divider (Always Vertical Between Both Cards) */}
              <div className="flex flex-col items-center justify-center px-0.5 sm:px-0">
                <div className="h-8 w-px bg-gradient-to-b from-transparent to-[#f59b4c]/60 sm:h-16" />
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f5c36d]/65 bg-[#1a0906] text-[0.72rem] font-bold text-keynote-gold shadow-[0_0_16px_rgba(245,155,76,0.35)] sm:h-11 sm:w-11 sm:text-lg">
                  或
                </span>
                <div className="h-8 w-px bg-gradient-to-t from-transparent to-[#f59b4c]/60 sm:h-16" />
              </div>

              {/* Option 2: 加價換購 財神聖杯 */}
              <article className="surface-liquid-glass flex flex-col items-center rounded-2xl p-2.5 text-center sm:rounded-[1.5rem] sm:p-5">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#f59b4c]/50 bg-[#f58229]/15 px-2 py-0.5 text-[0.62rem] font-bold tracking-wider text-[#ffbc80] sm:gap-1.5 sm:px-3.5 sm:py-1 sm:text-[0.72rem]">
                  <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>加價換購</span>
                </div>
                <h4 className="mt-2 text-[0.82rem] font-bold leading-tight text-[#faf6f2] sm:mt-2.5 sm:text-xl">
                  限量版 財神聖杯
                </h4>
                <p className="mt-1 text-[0.62rem] leading-[1.35] text-[#b5a39b] sm:text-[0.72rem]">
                  隨機一款 · 含限定盒裝
                </p>

                <div className="mt-2.5 flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-black/40 sm:mt-4 sm:h-48 sm:rounded-2xl">
                  <img
                    src={GIFT_CUP_SRC}
                    alt="加價換購 限量版 財神聖杯"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </article>
            </div>
          </div>
        )}
        {/* Back-to-Plan-Selector Button */}
        <div className="mt-8 flex justify-center md:mt-10">
          <button
            type="button"
            onClick={handleScrollToPlans}
            className="btn-glass-secondary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold text-[#faf6f2] transition-all hover:border-[#f5c36d]/55 hover:text-[#fff5df] active:scale-[0.97] sm:text-sm"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#f5c36d]" aria-hidden="true" />
            <span>回到選擇方案</span>
          </button>
        </div>
      </div>
    </section>
  );
}
