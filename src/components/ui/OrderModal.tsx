/**
 * Ordering entry point.
 *
 * One button that opens a small dropdown with the two channels. Dully first,
 * which charges us no commission and carries its own Afhentning / Levering
 * toggle at the top of its page, so pickup and delivery are both Dully.
 *
 * Wolt takes 30%, so it is deliberately secondary: an escape hatch for people
 * too far out for our own delivery (more than 4 km), never a peer option.
 * No address step here on purpose: customers self-apply the 4 km rule.
 */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const DULLY_URL = 'https://holeebao.dully.io/';
const WOLT_URL = 'https://wolt.com/en/dnk/copenhagen/restaurant/ho-lee-bao';

export const ORDER_URL = DULLY_URL;

/** The primary CTA. Pass className so each surface keeps its own sizing. */
export default function OrderButton({
  className = '',
  wrapperClassName = '',
  menuAlign = 'center',
  label = 'Order now',
  children,
}: {
  className?: string;
  wrapperClassName?: string;
  menuAlign?: 'left' | 'center' | 'right';
  label?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Centering uses left-1/2 with a negative margin (half of w-72), NOT a
  // translate: framer-motion animates transform and would overwrite it.
  // max-w-none opts out of the global `* { max-width: 100% }` overflow guard,
  // which would otherwise clamp the menu to the button's width.
  const alignClass =
    menuAlign === 'right'
      ? 'right-0'
      : menuAlign === 'left'
        ? 'left-0'
        : 'left-1/2 -ml-36';

  return (
    <div ref={ref} className={`relative ${wrapperClassName}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={className}
      >
        {children ?? label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            role="menu"
            className={`absolute top-full z-50 mt-2 w-72 max-w-none overflow-hidden rounded-2xl bg-white text-left shadow-xl shadow-black/25 ${alignClass}`}
          >
            <a
              href={DULLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-5 py-4 transition-colors hover:bg-bao-golden/15"
            >
              <span className="block text-base font-bold text-bao-golden-dark">
                Order on Dully
              </span>
              <span className="mt-0.5 block text-sm font-normal text-neutral-500">
                Pickup &amp; delivery, straight from us
              </span>
            </a>
            <a
              href={WOLT_URL}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block border-t border-neutral-100 px-5 py-4 transition-colors hover:bg-bao-golden/15"
            >
              <span className="block text-base font-bold text-neutral-800">
                Order on Wolt
              </span>
              <span className="mt-0.5 block text-sm font-normal text-neutral-500">
                More than 4 km away? Use Wolt
              </span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Quiet fallback line for customers outside our own delivery range. */
export function WoltFallbackNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-white/60 ${className}`}>
      Pickup or delivery, both here. More than 4 km out?{' '}
      <a
        href={WOLT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-white/75 underline underline-offset-2 transition-colors hover:text-white"
      >
        Order on Wolt
      </a>
      .
    </p>
  );
}
