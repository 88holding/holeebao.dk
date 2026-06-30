import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

const MENUS = [
  { id: 'food', label: 'Food', zh: '菜单', webp: '/images/HLB-Menu-2026.webp', full: '/images/HLB-Menu-2026.png' },
  { id: 'drinks', label: 'Drinks', zh: '饮品', webp: '/images/HLB-Drinks-2026.webp', full: '/images/HLB-Drinks-2026.png' },
] as const;

type MenuId = (typeof MENUS)[number]['id'];

function MagnifierIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 8v6M8 11h6M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

/**
 * Menu presentation: one poster at a time via a Food/Drinks toggle, with an
 * in-page zoom lightbox (scroll + pinch to read the small print). Never opens a
 * new tab. Used on the homepage menu section and the /menu page.
 */
export default function MenuViewer() {
  const [active, setActive] = useState<MenuId>('food');
  const [zoomed, setZoomed] = useState(false);
  const current = MENUS.find((m) => m.id === active) ?? MENUS[0];

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [zoomed]);

  return (
    <div className="w-full">
      {/* Food / Drinks toggle */}
      <div className="mx-auto mb-6 flex w-fit items-center gap-1 rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-sm">
        {MENUS.map((m) => {
          const on = m.id === active;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActive(m.id)}
              aria-pressed={on}
              className={`relative rounded-full px-6 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                on ? 'text-bao-golden-dark' : 'text-white/80 hover:text-white'
              }`}
            >
              {on && (
                <motion.span
                  layoutId="menuTogglePill"
                  className="absolute inset-0 rounded-full bg-white shadow"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">
                {m.label}
                <span className={on ? 'ml-1.5 text-bao-golden-dark/55' : 'ml-1.5 text-white/45'}>{m.zh}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Active poster — tap to read full size */}
      <div className="mx-auto max-w-xl">
        <AnimatePresence mode="wait">
          <motion.button
            key={current.id}
            type="button"
            onClick={() => setZoomed(true)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="group relative block w-full overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20 transition hover:ring-white/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label={`Read the ${current.label.toLowerCase()} menu full size`}
          >
            <img src={current.webp} alt={`Ho Lee Bao ${current.label.toLowerCase()} menu`} className="h-auto w-full" />
            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-bao-golden-dark/85 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
              <MagnifierIcon /> Tap to read
            </span>
          </motion.button>
        </AnimatePresence>
      </div>

      {/* In-page zoom lightbox — portalled to <body> so the app's filtered
          motion wrapper doesn't trap position:fixed. */}
      {createPortal(
        <AnimatePresence>
          {zoomed && (
            <motion.div
              className="fixed inset-0 z-[100] flex flex-col bg-[#1a1205]/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setZoomed(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${current.label} menu, full size`}
          >
            <div
              className="flex shrink-0 items-center justify-between px-4 py-3"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-display text-lg font-bold text-white">
                {current.label}
                <span className="ml-1.5 text-white/50">{current.zh}</span>
              </span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                aria-label="Close menu"
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <CloseIcon />
              </button>
            </div>
            <div
              className="min-h-0 flex-1 overflow-auto px-3 pb-8"
              style={{ touchAction: 'pinch-zoom' }}
              onClick={(e) => e.stopPropagation()}
            >
              <motion.img
                src={current.full}
                alt={`Ho Lee Bao ${current.label.toLowerCase()} menu, full size`}
                className="mx-auto w-full max-w-3xl rounded-xl"
                initial={{ scale: 0.97, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
              <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-white/45">
                Pinch or scroll to zoom · tap outside to close
              </p>
            </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
