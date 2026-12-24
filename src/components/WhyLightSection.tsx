import { Compass, Flame, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { WEALTH_DOU_FRAMES } from '../config/scrollytelling';

export function WhyLightSection() {
  return (
    <section
      id="section-why-light"
      className="relative z-10 flex min-h-0 flex-col justify-start border-b border-white/[0.1] px-[5%] pt-12 pb-16 sm:min-h-[100svh] sm:justify-center sm:py-24 md:py-28"
    >
      <div className="mx-auto w-full max-w-[1160px]">
        {/* Header Row Matching Reference Screenshot (Dropdown Removed) */}
        <div className="flex flex-col items-start justify-between gap-4">
          <div>
            <h2 className="text-[clamp(2rem,4.8vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#faf6f2]">
              為什麼需要點燈？
              <br />
              <span className="text-keynote-silver">讓今年更穩。</span>
            </h2>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 md:mt-8">
          <p className="text-xs font-medium text-[#b5a39b] md:text-sm">
            看看 <span className="font-semibold text-[#faf6f2]">廣天宮點燈與安斗</span> 為你守住什麼
          </p>
          <span className="text-[0.68rem] text-[#8f7f78] sm:hidden">左右滑動 →</span>
        </div>

        {/* Apple-style Horizontal Snap Gallery on Mobile, 3x2 Bento Grid on Tablet/Desktop */}
        <div className="no-scrollbar -mx-[5%] mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[5%] pb-2 sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {/* Card 1: Full Uncropped Flagship Dou */}
          <article className="surface-liquid-glass flex min-h-[280px] w-[78vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[1.6rem] px-6 py-6 text-center sm:min-h-[300px] sm:w-auto sm:py-7">
            <div>
              <p className="text-[1.05rem] font-semibold leading-[1.45] text-[#faf6f2]">
                專屬實體斗燈坐鎮
                <br />
                五路財神爺護祐元辰
              </p>
              <p className="mt-1.5 text-xs text-[#a89993]">穩固正財與事業底氣</p>
            </div>
            <div className="relative mt-4 flex h-44 w-full items-center justify-center sm:h-48">
              <img
                src={WEALTH_DOU_FRAMES[0]}
                alt="平安財利斗 完整實拍"
                referrerPolicy="no-referrer"
                className="h-full w-auto object-contain drop-shadow-[0_10px_28px_rgba(224,77,31,0.45)]"
              />
            </div>
          </article>

          {/* Card 2: Luminous Emblem Badge Center */}
          <article className="surface-liquid-glass flex min-h-[260px] w-[78vw] shrink-0 snap-center flex-col items-center justify-center rounded-[1.6rem] p-6 text-center sm:min-h-[290px] sm:w-auto sm:p-7">
            <div className="flex h-24 w-24 items-center justify-center rounded-[1.35rem] border border-[#f5c36d]/45 bg-gradient-to-br from-[#2d120a] via-[#180705] to-[#0b0303] shadow-[0_0_40px_rgba(245,130,41,0.35)]">
              <span className="text-3xl font-bold text-keynote-gold">元辰</span>
            </div>
            <p className="mt-6 text-base font-semibold text-[#faf6f2]">
              全年 <span className="font-bold text-[#f5b062]">365 天</span> 晨昏祝禱
            </p>
            <p className="mt-1 text-xs text-[#a89993]">誦經稟報，讓心願持續有人應照</p>
          </article>

          {/* Card 3: Crisp Big Metric Stat */}
          <article className="surface-liquid-glass flex min-h-[260px] w-[78vw] shrink-0 snap-center flex-col items-center justify-center rounded-[1.6rem] p-6 text-center sm:min-h-[290px] sm:w-auto sm:p-7">
            <p className="text-xs font-medium text-[#b5a39b]">完整守護結構</p>
            <p className="mt-2 text-4xl font-bold tracking-tight text-[#faf6f2]">九大法器</p>
            <div className="my-4 flex h-11 w-16 items-center justify-center rounded-xl border border-[#f59b4c]/40 bg-[#f58229]/15 text-[#f5b062]">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-xs leading-[1.6] text-[#a89993]">
              燈、米、劍、尺、剪刀、秤、鏡、斗傘、斗籤
              <br />
              結合實木斗筒承載庇祐
            </p>
          </article>

          {/* Card 4: Clarity & Direction */}
          <article className="surface-liquid-glass flex min-h-[260px] w-[78vw] shrink-0 snap-center flex-col items-center justify-center rounded-[1.6rem] p-6 text-center sm:min-h-[290px] sm:w-auto sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f58229]/15 text-[#f59b4c]">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 text-xs font-medium text-[#b5a39b]">人生關鍵期</p>
            <p className="mt-1.5 text-3xl font-bold text-[#faf6f2]">方向明確</p>
            <p className="mt-3 text-xs leading-[1.65] text-[#a89993]">
              點亮光明燈與元辰燈
              <br />
              協助升學、轉職與決策更清醒
            </p>
          </article>

          {/* Card 5: Affinity & Benefactors */}
          <article className="surface-liquid-glass flex min-h-[260px] w-[78vw] shrink-0 snap-center flex-col items-center justify-center rounded-[1.6rem] p-6 text-center sm:min-h-[290px] sm:w-auto sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eb7a88]/15 text-[#eb7a88]">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[1.05rem] font-semibold text-[#faf6f2]">良緣與貴人並進</p>
            <p className="mt-2.5 max-w-[240px] text-xs leading-[1.7] text-[#b5a39b]">
              透過姻緣斗與月老燈整理感情磁場，遠離消耗關係，讓對的貴人與伴侶自然靠近。
            </p>
          </article>

          {/* Card 6: Tai Sui Combo Protection */}
          <article className="surface-liquid-glass flex min-h-[260px] w-[78vw] shrink-0 snap-center flex-col items-center justify-center rounded-[1.6rem] p-6 text-center sm:min-h-[290px] sm:w-auto sm:p-7">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#e8b86d]/40 bg-[#b8201a]/20 text-[#f1c77d]">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              <Flame className="absolute -right-1 -top-1 h-4 w-4 text-[#f58229]" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[1.05rem] font-semibold text-[#faf6f2]">
              安奉太歲 · 贈「財源管進」
            </p>
            <p className="mt-2.5 max-w-[240px] text-xs leading-[1.7] text-[#b5a39b]">
              化解流年沖犯同時合併平安財利斗，趨吉避凶、守護整年出入平安與順遂。
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
