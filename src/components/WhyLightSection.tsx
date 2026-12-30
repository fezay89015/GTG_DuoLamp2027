import {
  LAMP_ASSETS,
  LOVE_DOU_FILTER,
  LOVE_DOU_FRAMES,
  WEALTH_DOU_FRAMES,
} from '../config/scrollytelling';
import {
  LunarCareVector,
  NineArtifactsVector,
  ThreeDeitiesVector,
  WealthAndLoveVector,
  YearlyProtectionVector,
} from './WhyLightVectors';

function GlowingStageFloor({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-2 left-1/2 z-0 h-[42px] w-[96%] -translate-x-1/2 ${className}`}
    >
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background:
            'radial-gradient(ellipse closest-side at 50% 50%, rgba(245, 195, 109, 0.3) 0%, rgba(224, 108, 42, 0.14) 48%, rgba(5, 2, 3, 0) 100%)',
        }}
      />
      <div className="absolute inset-x-[2%] inset-y-[10%] rounded-[50%] border border-[#f5c36d]/40 shadow-[0_0_16px_rgba(245,180,82,0.22)]" />
      <div className="absolute inset-x-[16%] inset-y-[28%] rounded-[50%] border border-[#f1c77d]/28" />
      <div className="absolute left-1/2 top-1/2 h-px w-[52%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#f5c36d]/42 to-transparent" />
    </div>
  );
}

export function WhyLightSection() {
  return (
    <section
      id="section-why-light"
      className="relative z-10 flex min-h-0 shrink-0 snap-start flex-col justify-start px-[5%] pt-[72px] pb-14 sm:min-h-[100dvh] sm:justify-center sm:py-24 md:py-28"
    >
      <div className="mx-auto w-full max-w-[1160px]">
        {/* Header Row */}
        <div className="flex flex-col items-start justify-between gap-4">
          <div>
            <h2 className="text-[clamp(2rem,4.8vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#faf6f2]">
              為什麼需要點燈？
              <br />
              <span className="bg-gradient-to-r from-[#ff9bb5] via-[#ffe49e] to-[#f58229] bg-clip-text text-transparent">
                姻為財會順
              </span>
            </h2>
          </div>
        </div>

        {/* Row 1: 斗的主要 + 斗次要 + 斗次要 */}
        <div className="mt-5 sm:mt-8">
          <div className="mb-2 flex items-center justify-end sm:hidden">
            <span className="text-[0.68rem] text-[#8f7f78]">斗燈系列 · 左右滑動 →</span>
          </div>
          <div className="no-scrollbar -mx-[5%] flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[5%] pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {/* 斗 主要: 專屬實體斗燈坐鎮 (雙斗 + 線條發光舞台) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div>
                <h3 className="text-[1.08rem] font-bold leading-[1.35] text-[#faf6f2] sm:text-[1.12rem]">
                  專屬實體斗燈坐鎮
                </h3>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#c7b6ae]">
                  平安財利斗、姻緣斗專屬安奉，
                  <br />
                  祈求神明護祐元辰。
                </p>
              </div>
              <div className="relative mt-4 flex h-44 w-full items-end justify-center pb-2 sm:h-48">
                <GlowingStageFloor />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2"
                  style={{
                    background:
                      'radial-gradient(circle closest-side, rgba(245, 130, 41, 0.28) 0%, rgba(235, 122, 136, 0.14) 52%, rgba(5, 2, 3, 0) 100%)',
                  }}
                />
                <img
                  src={WEALTH_DOU_FRAMES[0]}
                  alt="廣天宮 平安財利斗"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-full w-auto object-contain drop-shadow-[0_12px_26px_rgba(224,77,31,0.45)]"
                />
                <img
                  src={LOVE_DOU_FRAMES[0]}
                  alt="廣天宮 姻緣斗"
                  referrerPolicy="no-referrer"
                  style={{ filter: LOVE_DOU_FILTER }}
                  className="relative z-10 -ml-4 h-[95%] w-auto object-contain drop-shadow-[0_12px_26px_rgba(235,122,136,0.4)]"
                />
              </div>
            </article>

            {/* 斗 次要 1: 誰說魚與熊掌不可兼得？ (向量示意) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div className="flex flex-1 items-center justify-center">
                <WealthAndLoveVector />
              </div>
              <div className="mt-3">
                <h3 className="text-[1.04rem] font-bold text-[#faf6f2] sm:text-[1.08rem]">
                  誰說魚與熊掌不可兼得？
                </h3>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#c7b6ae]">
                  財神爺、月老護祐元辰，
                  <br />
                  愛情與麵包皆可兼具。
                </p>
              </div>
            </article>

            {/* 斗 次要 2: 九大法器 (向量示意) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div>
                <p className="text-xs font-medium text-[#b5a39b]">完整守護結構</p>
                <h3 className="mt-1 text-3xl font-bold tracking-tight text-[#faf6f2]">九大法器</h3>
              </div>
              <div className="my-2 flex flex-1 items-center justify-center">
                <NineArtifactsVector />
              </div>
              <p className="text-xs leading-[1.7] tracking-wider text-[#d8c4b4]">
                燈、斗、籤、劍、尺、剪、秤、鏡、傘，
                <br />
                缺一不可，組成完整的守護。
              </p>
            </article>
          </div>
        </div>

        {/* Row 2: 燈的主要 (四燈 + 線條發光舞台) + 燈次要 + 燈次要 */}
        <div className="mt-4 sm:mt-4">
          <div className="mb-2 flex items-center justify-end sm:hidden">
            <span className="text-[0.68rem] text-[#8f7f78]">點燈系列 · 左右滑動 →</span>
          </div>
          <div className="no-scrollbar -mx-[5%] flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[5%] pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {/* 燈 主要: 方向正確，前路光明 (四燈 + 線條發光舞台) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div>
                <h3 className="text-[1.08rem] font-bold leading-[1.35] text-[#faf6f2] sm:text-[1.12rem]">
                  方向正確，前路光明
                </h3>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#c7b6ae]">
                  一閃一閃亮晶晶
                  <br />
                  不論是前途、愛情、貴人，
                  <br />
                  讓你整年的道路上都有燈
                </p>
              </div>
              <div className="relative mt-4 flex h-40 w-full items-end justify-center pb-2 sm:h-44">
                <GlowingStageFloor />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2"
                  style={{
                    background:
                      'radial-gradient(circle closest-side, rgba(255, 224, 150, 0.28) 0%, rgba(245, 130, 41, 0.14) 52%, rgba(5, 2, 3, 0) 100%)',
                  }}
                />
                <img
                  src={LAMP_ASSETS.brightFull}
                  alt="廣天宮 光明燈"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[78%] w-auto max-w-[26%] object-contain drop-shadow-[0_10px_20px_rgba(245,176,98,0.36)]"
                />
                <img
                  src={LAMP_ASSETS.wealthLamp}
                  alt="廣天宮 財神燈"
                  referrerPolicy="no-referrer"
                  className="relative z-10 -mx-1 h-[96%] w-auto max-w-[26%] object-contain drop-shadow-[0_12px_22px_rgba(245,130,41,0.42)]"
                />
                <img
                  src={LAMP_ASSETS.taisui}
                  alt="廣天宮 太歲燈"
                  referrerPolicy="no-referrer"
                  className="relative z-10 -mx-1 h-[92%] w-auto max-w-[26%] object-contain drop-shadow-[0_12px_22px_rgba(224,77,31,0.42)]"
                />
                <img
                  src={LAMP_ASSETS.yuelaoFull}
                  alt="廣天宮 月老燈"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[76%] w-auto max-w-[26%] object-contain drop-shadow-[0_10px_20px_rgba(242,158,176,0.36)]"
                />
              </div>
            </article>

            {/* 燈 次要 1: 流年順利，平安順心 (向量示意) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div className="flex flex-1 items-center justify-center">
                <YearlyProtectionVector />
              </div>
              <div className="mt-3">
                <h3 className="text-[1.08rem] font-bold text-[#faf6f2]">流年順利，平安順心</h3>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#c7b6ae]">
                  趨吉避凶，為新的一年增添平安與保障。
                </p>
              </div>
            </article>

            {/* 燈 次要 2: 專屬神明，為你守護 (向量示意) */}
            <article className="surface-liquid-glass flex min-h-[296px] w-[80vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-5 py-6 text-center sm:min-h-[306px] sm:w-auto sm:px-6 sm:py-7">
              <div className="flex flex-1 items-center justify-center">
                <ThreeDeitiesVector />
              </div>
              <div className="mt-3">
                <h3 className="text-[1.08rem] font-bold text-[#faf6f2]">專屬神明，為你守護</h3>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#c7b6ae]">
                  財神爺、月下老人、太歲星君，
                  <br />
                  不同心願各自守護。
                </p>
              </div>
            </article>
          </div>
        </div>

        {/* Row 3: 總和 (台中廣天宮獨家 保養從平日開始 — Full width on mobile & desktop!) */}
        <article className="surface-liquid-glass mt-4 flex w-full flex-col items-center justify-between gap-4 overflow-hidden rounded-[1.6rem] px-6 py-6 text-center sm:flex-row sm:px-10 sm:py-7 sm:text-left">
          <div className="max-w-xl">
            <h3 className="text-[1.15rem] font-bold leading-[1.35] text-[#faf6f2] sm:text-2xl">
              台中廣天宮獨家
              <br />
              <span className="text-keynote-gold">保養從平日開始</span>
            </h3>
            <p className="mt-2.5 text-xs leading-[1.75] text-[#c7b6ae] sm:text-sm sm:leading-[1.8]">
              每月農曆初一、十五，
              <br className="sm:hidden" />
              高功道長再加持一遍，
              <br />
              定期加油，讓你點的燈也能照亮你一整年。
            </p>
          </div>
          <div className="flex shrink-0 items-center justify-center">
            <LunarCareVector />
          </div>
        </article>
      </div>
    </section>
  );
}
