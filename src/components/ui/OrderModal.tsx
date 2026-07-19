import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Single entry point for ordering.
 *
 * Both pickup and delivery are sent to Dully, which charges us no commission.
 * Wolt takes 30%, so it is only offered as a fallback when the customer's
 * address falls outside the Dully delivery radius.
 */

const DULLY_URL = 'https://holeebao.dully.io/';
const WOLT_URL = 'https://wolt.com/en/dnk/copenhagen/restaurant/ho-lee-bao';

// Åboulevard 7, 1635 København V (verified via Dataforsyningen DAWA)
const RESTAURANT = { lat: 55.68276395, lng: 12.55632183 };
const DELIVERY_RADIUS_KM = 4;

// Both read off the live Dully storefront config (_minDeliveryBasketPrice = 299,
// "Levering fra 39 kr"). Stated up front so nobody is routed to Dully only to be
// stopped by the minimum at checkout.
const DELIVERY_FEE_FROM_KR = 39;
const DELIVERY_MINIMUM_KR = 299;

const DAWA_AUTOCOMPLETE = 'https://api.dataforsyningen.dk/adresser/autocomplete';

// DAWA searches all of Denmark, so a bare "Nørrebrogade 12" resolves to Vejle.
// Constrain suggestions to greater Copenhagen. This is wider than the delivery
// radius on purpose, so out-of-zone addresses still resolve and can be sent to Wolt.
const SEARCH_RADIUS_M = 15000;

type Suggestion = {
  tekst: string;
  lat: number;
  lng: number;
};

type Verdict = {
  inZone: boolean;
  distanceKm: number;
  address: string;
};

/** Great-circle distance in kilometres. */
function distanceKm(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

export function OrderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<'choose' | 'delivery'>('choose');
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [lookupFailed, setLookupFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Reset to a clean slate every time the modal opens.
  useEffect(() => {
    if (!open) return;
    setMode('choose');
    setQuery('');
    setSuggestions([]);
    setVerdict(null);
    setLookupFailed(false);
  }, [open]);

  // Close on Escape, and lock background scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (mode === 'delivery') inputRef.current?.focus();
  }, [mode]);

  // Debounced address lookup against the Danish national address register.
  useEffect(() => {
    if (mode !== 'delivery' || verdict) return;
    const q = query.trim();
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${DAWA_AUTOCOMPLETE}?q=${encodeURIComponent(q)}&per_side=5&type=adgangsadresse` +
            `&cirkel=${RESTAURANT.lng},${RESTAURANT.lat},${SEARCH_RADIUS_M}&srid=4326`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`DAWA responded ${res.status}`);
        const data = await res.json();
        const next: Suggestion[] = (Array.isArray(data) ? data : [])
          .map((item: any) => {
            const point = item?.adgangsadresse ?? item?.adresse ?? {};
            return {
              tekst: item?.tekst ?? '',
              lat: Number(point.y),
              lng: Number(point.x),
            };
          })
          .filter((s: Suggestion) => s.tekst && Number.isFinite(s.lat) && Number.isFinite(s.lng));
        setSuggestions(next);
        setLookupFailed(false);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setSuggestions([]);
        setLookupFailed(true);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, mode, verdict]);

  const pick = useCallback((s: Suggestion) => {
    const km = distanceKm(RESTAURANT.lat, RESTAURANT.lng, s.lat, s.lng);
    setVerdict({
      inZone: km <= DELIVERY_RADIUS_KM,
      distanceKm: km,
      address: s.tekst,
    });
    setSuggestions([]);
    setQuery(s.tekst);
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Order from Ho Lee Bao"
            className="relative w-full max-w-md rounded-3xl bg-bao-golden p-7 shadow-2xl ring-1 ring-white/20"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-5 top-5 rounded-full p-1 text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {mode === 'choose' && (
              <div>
                <h2 className="pr-8 text-2xl font-bold text-white">How do you want it?</h2>
                <p className="mt-2 text-sm text-white/70">
                  Straight from our kitchen on Åboulevard.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href={DULLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex w-full items-center gap-4 rounded-2xl bg-white px-5 py-4 text-left font-bold text-bao-golden-dark transition-transform duration-200 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>
                      Pick it up
                      <span className="block text-sm font-medium opacity-70">
                        Collect at Åboulevard 7
                      </span>
                    </span>
                  </a>

                  <button
                    onClick={() => setMode('delivery')}
                    className="flex w-full items-center gap-4 rounded-2xl bg-white px-5 py-4 text-left font-bold text-bao-golden-dark transition-transform duration-200 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <span>
                      Get it delivered
                      <span className="block text-sm font-medium opacity-70">
                        From {DELIVERY_FEE_FROM_KR} kr. Tell us where you are
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'delivery' && (
              <div>
                <button
                  onClick={() => {
                    setMode('choose');
                    setVerdict(null);
                    setQuery('');
                  }}
                  className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>

                <h2 className="pr-8 text-2xl font-bold text-white">Where are we taking it?</h2>
                <p className="mt-2 text-sm text-white/70">
                  Start typing your address and pick it from the list.
                </p>

                <div className="relative mt-5">
                  <label htmlFor="delivery-address" className="sr-only">
                    Delivery address
                  </label>
                  <input
                    id="delivery-address"
                    ref={inputRef}
                    type="text"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVerdict(null);
                    }}
                    placeholder="Nørrebrogade 12, København"
                    className="w-full rounded-2xl bg-white px-5 py-4 font-medium text-bao-golden-dark placeholder:text-bao-golden-dark/40 focus:outline focus:outline-2 focus:outline-white"
                  />

                  {suggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full z-10 mt-2 max-h-56 overflow-y-auto rounded-2xl bg-white py-1 shadow-xl">
                      {suggestions.map((s) => (
                        <li key={s.tekst}>
                          <button
                            onClick={() => pick(s)}
                            className="block w-full px-5 py-3 text-left text-sm font-medium text-bao-golden-dark transition-colors hover:bg-bao-golden/10 focus-visible:bg-bao-golden/10 focus-visible:outline-none"
                          >
                            {s.tekst}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {lookupFailed && !verdict && (
                  <p className="mt-4 text-sm text-white/70">
                    Address lookup is not responding right now.{' '}
                    <a
                      href={DULLY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="font-bold text-white underline"
                    >
                      Order directly instead
                    </a>
                    .
                  </p>
                )}

                <AnimatePresence mode="wait">
                  {verdict && (
                    <motion.div
                      key={verdict.inZone ? 'in' : 'out'}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-5"
                    >
                      {verdict.inZone ? (
                        <>
                          <p className="text-sm font-bold text-white">
                            We deliver to you.
                          </p>
                          <p className="mt-1 text-sm text-white/70">
                            {verdict.distanceKm.toFixed(1)} km from the kitchen. Delivery from{' '}
                            {DELIVERY_FEE_FROM_KR} kr, minimum order {DELIVERY_MINIMUM_KR} kr.
                          </p>
                          <a
                            href={DULLY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={onClose}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-lg font-bold text-bao-golden-dark transition-transform duration-200 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                          >
                            Start your order
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </a>
                          {/*
                            Dully has no deep link for fulfilment mode: it stores the choice in
                            server-side session state and always loads in pickup mode
                            (_isDelivery = false). So the customer has to switch it themselves.
                          */}
                          <p className="mt-3 text-center text-xs text-white/60">
                            Ordering opens on pickup. Tap{' '}
                            <span className="font-bold text-white/80">Levering</span> at the top to
                            switch it to delivery.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-white">
                            You are outside our delivery zone.
                          </p>
                          {/*
                            Deliberately does not promise Wolt will serve them: Wolt's own
                            structured data declares a 3 km service radius, which is tighter
                            than our 4 km, so anyone reaching this branch may be outside it too.
                          */}
                          <p className="mt-1 text-sm text-white/70">
                            {verdict.distanceKm.toFixed(1)} km from the kitchen, and we drive up to{' '}
                            {DELIVERY_RADIUS_KM} km. Wolt may still deliver to you.
                          </p>
                          <a
                            href={WOLT_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={onClose}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border-2 border-white px-6 py-4 text-lg font-bold text-white transition-all duration-200 hover:bg-white hover:text-bao-golden-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                          >
                            Order on Wolt
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </a>
                          <p className="mt-3 text-center text-xs text-white/60">
                            Closer than you thought?{' '}
                            <a
                              href={DULLY_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={onClose}
                              className="font-bold text-white/80 underline"
                            >
                              Pick up instead
                            </a>
                          </p>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/** The single order entry point. Drop it anywhere a CTA is needed. */
export default function OrderButton({
  className = '',
  label = 'Order now',
  children,
}: {
  className?: string;
  label?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className={className}>
        {children ?? label}
      </button>
      <OrderModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
