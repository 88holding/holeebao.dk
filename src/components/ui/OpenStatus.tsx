import { useEffect, useState } from 'react';
import { getStatus, type StatusState } from '../../data/hours';

interface OpenStatusProps {
  /** onGold = translucent card on the golden background; onLight = white card. */
  tone?: 'onGold' | 'onLight';
  className?: string;
}

// Warm jade for open, amber for last-orders — never a generic green/red pill.
const DOT_COLOR: Record<StatusState, { onGold: string; onLight: string }> = {
  open: { onGold: '#34C281', onLight: '#1F8A57' },
  lastOrders: { onGold: '#F2A741', onLight: '#C77A1E' },
  closed: { onGold: 'rgba(255,255,255,0.45)', onLight: '#B7AC92' },
};

/**
 * Live "Open now / Last orders / Closed" badge with a breathing steam-dot and a
 * countdown. Recomputes every second against Europe/Copenhagen time, so the
 * status is correct for any visitor regardless of their own timezone.
 */
export default function OpenStatus({ tone = 'onGold', className = '' }: OpenStatusProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Render nothing time-specific until mounted (avoids hydration/SSR mismatch
  // and a flash of the wrong state).
  if (!now) {
    return <div className={className} aria-hidden style={{ minHeight: '2.25rem' }} />;
  }

  const status = getStatus(now);
  const dot = DOT_COLOR[status.state][tone];
  const breathing = status.state !== 'closed';

  const pill =
    tone === 'onGold'
      ? 'bg-white/10 border-white/20 text-white'
      : 'bg-black/[0.035] border-black/10 text-gray-900';
  const detailClr = tone === 'onGold' ? 'text-white/75' : 'text-gray-500';
  const sep = tone === 'onGold' ? 'text-white/30' : 'text-gray-300';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${status.label}. ${status.detail}`}
      className={`inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border px-4 py-2 backdrop-blur-sm ${pill} ${className}`}
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        {breathing && (
          <span
            className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping motion-reduce:hidden"
            style={{ backgroundColor: dot }}
          />
        )}
        <span
          className="relative inline-flex h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: dot }}
        />
      </span>
      <span className="text-sm font-bold uppercase tracking-[0.12em]">{status.label}</span>
      <span className={`hidden sm:inline ${sep}`} aria-hidden>
        •
      </span>
      <span className={`text-sm font-medium tabular-nums ${detailClr}`}>{status.detail}</span>
    </div>
  );
}
