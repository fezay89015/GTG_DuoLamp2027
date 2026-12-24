import { ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BLESSING_PRODUCTS, BlessingId, GTG_LAMP_URL } from '../data/products';
import { BlessingVisual } from './BlessingVisual';

type BundleFilter =
  | 'all'
  | 'bright-taisui'
  | 'yuelao-taisui'
  | 'love-dou'
  | 'wealth-dou';

const BUNDLE_OPTIONS: Array<{
  key: BundleFilter;
  label: string;
  productIds: BlessingId[];
}> = [
  {
    key: 'all',
    label: '全部方案總覽',
    productIds: ['wealth-dou', 'love-dou', 'bright-lamp', 'yuelao-lamp', 'taisui-lamp'],
  },
  {
    key: 'bright-taisui',
    label: '光明燈 + 安奉太歲',
    productIds: ['bright-lamp', 'taisui-lamp'],
  },
  {
    key: 'yuelao-taisui',
    label: '月老燈 + 安奉太歲',
    productIds: ['yuelao-lamp', 'taisui-lamp'],
  },
  {
    key: 'love-dou',
    label: '姻緣斗',
    productIds: ['love-dou'],
  },
  {
    key: 'wealth-dou',
    label: '平安財利斗',
    productIds: ['wealth-dou'],
  },
];

export function ComparisonSection() {
  const [selectedBundle, setSelectedBundle] = useState<BundleFilter>('all');

  const visibleProducts = useMemo(() => {
    const found = BUNDLE_OPTIONS.find((opt) => opt.key === selectedBundle);
    if (!found) return BLESSING_PRODUCTS;
    return found.productIds
      .map((id) => BLESSING_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [selectedBundle]);

  return (
    <section
      id="section-compare"
      className="relative z-10 mx-auto max-w-[1320px] px-[4%] py-20 md:px-[5%] md:py-28"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[0.78rem] font-semibold tracking-[0.16em] text-[#f59b4c] md:text-[0.84rem]">
          商品規格比較圖區
        </p>
        <h2 className="mt-2 text-[clamp(1.75rem,4.3vw,3.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#faf6f2] [text-wrap:balance] md:mt-3">
          找出適合你的年度會員方案
        </h2>
        <p className="mt-2.5 text-[0.84rem] leading-[1.65] text-[#b5a39b] md:mt-4 md:text-[0.98rem] md:leading-[1.7]">
          依年度安奉套組篩選，快速比對各方案的祈求重點。
        </p>
      </div>

      {/* Bundle Filter Pills: Single Horizontal Swipe Strip on Mobile */}
      <div
        role="group"
        aria-label="年度套組篩選"
        className="no-scrollbar mt-6 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto border-y border-white/[0.1] py-3.5 sm:flex-wrap sm:justify-center sm:gap-2.5 md:mt-10 md:py-5"
      >
        {BUNDLE_OPTIONS.map((bundle) => {
          const active = selectedBundle === bundle.key;
          return (
            <button
              key={bundle.key}
              type="button"
              onClick={() => setSelectedBundle(bundle.key)}
              className={`whitespace-nowrap shrink-0 cursor-pointer rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all md:text-[0.84rem] ${
                active
                  ? 'btn-glass-primary text-white'
                  : 'btn-glass-secondary text-[#c7b6ae] hover:text-white'
              }`}
            >
              {bundle.label}
            </button>
          );
        })}
      </div>

      {/* Comparison Matrix (Sticky First Column on Mobile, Zero Prices) */}
      <div className="no-scrollbar mt-4 overflow-x-auto md:mt-6">
        <table
          className={`w-full border-collapse text-left ${
            visibleProducts.length > 2 ? 'min-w-[740px] md:min-w-[860px]' : 'min-w-[400px] md:min-w-[460px]'
          }`}
        >
          <thead>
            <tr className="border-b border-white/[0.12]">
              <th className="sticky left-0 z-20 w-[86px] bg-[#050203] p-3 align-bottom text-[0.7rem] font-semibold tracking-wider text-[#a89993] sm:w-[130px] md:p-5 md:text-xs">
                規格項目
              </th>
              {visibleProducts.map((product) => (
                <th key={product.id} className="min-w-[140px] p-3 align-top md:min-w-[180px] md:p-5">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-2 flex h-24 w-full items-center justify-center md:mb-3 md:h-32">
                      <BlessingVisual id={product.id} className="h-full" />
                    </div>
                    <span
                      className="text-[0.65rem] font-semibold tracking-wider md:text-[0.7rem]"
                      style={{ color: product.accentColor }}
                    >
                      {product.tierLabel}
                    </span>
                    <div className="mt-0.5 text-base font-bold text-[#faf6f2] md:mt-1 md:text-lg">{product.name}</div>
                    <a
                      href={GTG_LAMP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-primary mt-2.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[0.72rem] font-medium text-white transition-all active:scale-[0.98] md:mt-4 md:px-4 md:text-xs"
                    >
                      <span>{product.isDuoFlagship ? '安奉此斗' : '立即安奉'}</span>
                      <ArrowUpRight className="h-3 w-3 md:h-3.5 md:w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.08] text-xs md:text-sm">
            <tr>
              <th scope="row" className="sticky left-0 z-10 bg-[#050203] p-3 align-top font-semibold text-[#faf6f2] md:p-5">
                祈求方向
              </th>
              {visibleProducts.map((product) => (
                <td key={product.id} className="p-3 align-top md:p-5">
                  <ul className="space-y-0.5 font-semibold text-[#faf6f2] md:space-y-1">
                    {product.corePrayers.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="mt-1.5 text-[0.72rem] leading-[1.55] text-[#c7b6ae] md:mt-2 md:text-xs md:leading-[1.65]">
                    {product.guardianDirection}
                  </p>
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className="sticky left-0 z-10 bg-[#050203] p-3 align-top font-semibold text-[#faf6f2] md:p-5">
                適合對象
              </th>
              {visibleProducts.map((product) => (
                <td key={product.id} className="p-3 align-top leading-[1.6] text-[#dccbc2] md:p-5 md:leading-[1.7]">
                  <p>{product.targetAudience}</p>
                  <p className="mt-1.5 text-[0.7rem] leading-[1.5] text-[#a89993] md:mt-2 md:text-xs md:leading-[1.6]">
                    {product.suitableNeeds}
                  </p>
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className="sticky left-0 z-10 bg-[#050203] p-3 align-top font-semibold text-[#faf6f2] md:p-5">
                辦理方式
              </th>
              {visibleProducts.map((product) => (
                <td key={product.id} className="p-3 align-top text-[0.72rem] leading-[1.55] text-[#b5a39b] md:p-5 md:text-xs md:leading-[1.65]">
                  <p>{product.ritualFormat}</p>
                  <a
                    href={GTG_LAMP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 font-medium text-[#f59b4c] hover:underline"
                  >
                    <span>前往官網線上登記</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
