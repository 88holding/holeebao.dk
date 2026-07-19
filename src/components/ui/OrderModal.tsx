/**
 * Ordering entry point.
 *
 * One button, straight to Dully, which charges us no commission and carries
 * its own Afhentning / Levering toggle at the top of its page. So there is
 * nothing to ask the customer here: pickup and delivery are both Dully.
 *
 * Wolt takes 30%, so it is deliberately small and secondary: an escape hatch
 * for people too far out for our own delivery, not a peer option.
 */

const DULLY_URL = 'https://holeebao.dully.io/';
const WOLT_URL = 'https://wolt.com/en/dnk/copenhagen/restaurant/ho-lee-bao';

export const ORDER_URL = DULLY_URL;

/** The primary CTA. Pass className so each surface keeps its own sizing. */
export default function OrderButton({
  className = '',
  label = 'Order now',
  children,
}: {
  className?: string;
  label?: string;
  children?: React.ReactNode;
}) {
  return (
    <a href={DULLY_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children ?? label}
    </a>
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
