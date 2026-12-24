import { ExternalLink, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GTG_LAMP_URL } from '../config/scrollytelling';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'section-wealth', label: '平安財利斗' },
  { id: 'section-love', label: '姻緣斗' },
  { id: 'section-artifacts', label: '法器' },
  { id: 'section-lamps', label: '光明燈' },
  { id: 'section-lamps-taisui', targetId: 'section-lamps', label: '太歲燈' },
  { id: 'section-lamps-yuelao', targetId: 'section-lamps', label: '月老燈' },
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

    const updateOnScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100));
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }

        const mid = window.innerHeight * 0.42;
        let current = 'section-hero';
        for (const id of sectionOrder) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= mid && rect.bottom >= mid * 0.35) {
            if (id === 'section-wealth') {
              const travel = Math.max(1, rect.height - window.innerHeight);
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
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateOnScroll);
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
          className="whitespace-nowrap shrink-0 text-[0.95rem] font-semibold tracking-[-0.02em] text-[#faf6f2] transition-opacity hover:opacity-85 md:text-[1.05rem]"
        >
          廣天宮 · 年Duo斗燈
        </a>

        {/* Desktop Centered Nav */}
        <nav
          aria-label="主導覽列"
          className="hidden flex-1 items-center justify-center gap-5 px-1 text-[0.81rem] font-medium text-[#b5a39b] md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const target = item.targetId ?? item.id;
            const isActive =
              activeId === target ||
              (item.id === 'section-lamps-yuelao' && activeId === 'section-lamps');
            return (
              <a
                key={item.id}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={`#${target}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(target);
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
            href={GTG_LAMP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass-primary inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[0.74rem] font-medium text-white transition-all duration-200 active:scale-[0.98] md:gap-1.5 md:px-4 md:text-[0.78rem]"
          >
            <span>立即安奉</span>
            <ExternalLink className="h-3 w-3 opacity-90" aria-hidden="true" />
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

      {/* Apple-style Frosted Mobile Quick-Jump Sheet */}
      {menuOpen && (
        <nav
          aria-label="行動版導覽選單"
          className="border-t border-white/[0.08] bg-[#070304]/95 px-[5%] py-4 backdrop-blur-2xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const target = item.targetId ?? item.id;
              const isActive = activeId === target;
              return (
                <a
                  key={item.id}
                  href={`#${target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(target);
                  }}
                  className={`rounded-xl border-y px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'border-[#f5c36d]/65 bg-[#f58229]/14 font-semibold text-[#fff3d6]'
                      : 'border-white/[0.08] text-[#c7b6ae] active:bg-white/[0.08]'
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
