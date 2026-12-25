import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BRAND_LOGO_SRC } from '../config/scrollytelling';
import { getScrollContainer } from '../utils/scrollContainer';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'section-wealth', label: '平安財利斗' },
  { id: 'section-love', label: '姻緣斗' },
  { id: 'section-artifacts', label: '法器' },
  { id: 'section-lamps', label: '光明燈 / 財神燈 / 太歲燈 / 月老燈' },
  { id: 'section-why-light', label: '為什麼點燈' },
  { id: 'section-compare', label: '比較' },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('section-hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    let rafId = 0;
    const sectionOrder = [
      'section-hero',
      'section-wealth',
      'section-love',
      'section-artifacts',
      'section-lamps',
      'section-why-light',
      'section-compare',
    ];

    const container = getScrollContainer();
    const updateOnScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollTop = container ? container.scrollTop : window.scrollY;
        const maxScroll = container
          ? Math.max(1, container.scrollHeight - container.clientHeight)
          : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (scrollTop / maxScroll) * 100));
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }

        const viewH = container ? container.clientHeight : window.innerHeight;
        const mid = viewH * 0.42;
        let current = 'section-hero';
        for (const id of sectionOrder) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= mid && rect.bottom >= mid * 0.35) {
            if (id === 'section-wealth') {
              const travel = Math.max(1, rect.height - viewH);
              const stageP = -rect.top / travel;
              current = stageP >= 0.48 ? 'section-artifacts' : 'section-wealth';
            } else {
              current = id;
            }
          }
        }
        setActiveId((prev) => (prev === current ? prev : current));
      });
    };

    updateOnScroll();
    const scrollTarget: EventTarget = container ?? window;
    scrollTarget.addEventListener('scroll', updateOnScroll, { passive: true });
    return () => {
      scrollTarget.removeEventListener('scroll', updateOnScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const activeEl = linkRefs.current[activeId];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeId]);

  const handleSelect = (targetId: string) => {
    setMenuOpen(false);
    onNavigate(targetId);
  };

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-white/[0.1] bg-[#070304]/82 backdrop-blur-xl">
      <div aria-hidden="true" className="h-[2px] w-full bg-white/[0.05]">
        <div
          ref={progressBarRef}
          className="h-full w-0 bg-gradient-to-r from-[#b8201a] via-[#f58229] to-[#f1c77d]"
        />
      </div>

      <div className="flex h-[52px] items-center justify-between gap-3 px-[4%] md:h-[54px] md:gap-8 md:px-[5%]">
        <a
          href="#section-hero"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('section-hero');
          }}
          className="flex shrink-0 items-center transition-opacity hover:opacity-90"
          aria-label="台中廣天宮"
        >
          <img
            src={BRAND_LOGO_SRC}
            alt="台中廣天宮"
            className="h-7 w-auto object-contain md:h-8"
          />
          <span className="sr-only">台中廣天宮</span>
        </a>

        {/* Desktop Centered Nav */}
        <nav
          aria-label="主導覽列"
          className="hidden flex-1 items-center justify-center gap-2.5 px-1 text-[0.8rem] font-medium text-[#b5a39b] md:flex lg:gap-4"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item.id);
                }}
                className={`whitespace-nowrap shrink-0 rounded-full px-2.5 py-1 transition-all ${
                  isActive
                    ? 'bg-white/[0.1] font-semibold text-[#ffd7a1] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'hover:text-[#faf6f2]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#section-hero"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('section-hero');
            }}
            className="inline-flex items-baseline whitespace-nowrap shrink-0 px-1 py-1 text-[0.95rem] font-bold tracking-[-0.025em] text-keynote-silver transition-opacity hover:opacity-85 md:text-[1.05rem]"
          >
            年&nbsp;<span className="text-keynote-vermilion">Duo</span>&nbsp;斗燈
          </a>

          {/* Apple-style Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? '關閉選單' : '開啟導覽選單'}
            aria-expanded={menuOpen}
            className="btn-glass-secondary flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#faf6f2] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Borderless Vertical Single-Column Mobile Menu Divided by Hairline Rules */}
      {menuOpen && (
        <nav
          aria-label="行動版導覽選單"
          className="border-t border-white/[0.08] bg-[#070304]/96 px-[6%] py-2 backdrop-blur-2xl md:hidden"
        >
          <div className="flex flex-col divide-y divide-white/[0.1]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.id);
                  }}
                  className={`py-3.5 text-[0.95rem] tracking-wide transition-colors ${
                    isActive
                      ? 'font-semibold text-[#ffd7a1]'
                      : 'text-[#d4c3bb] active:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
