// Single source of truth for Ho Lee Bao opening hours + live open/closed logic.
// Hours mirror Lee's Kitchen: weekdays 17:00–21:00, weekends 12:00–21:00,
// kitchen (last orders) closes 20:45. All times are Europe/Copenhagen.

const H = (h: number, m = 0) => h * 3600 + m * 60; // seconds since midnight

export const KITCHEN_CLOSE = H(20, 45);
export const DOORS_CLOSE = H(21, 0);

type DaySchedule = { open: number; kitchen: number; close: number } | null;

// Index 0 = Sunday ... 6 = Saturday. null = closed that day.
export const SCHEDULE: DaySchedule[] = [
  { open: H(12), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Sun
  { open: H(17), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Mon
  { open: H(17), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Tue
  { open: H(17), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Wed
  { open: H(17), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Thu
  { open: H(17), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Fri
  { open: H(12), kitchen: KITCHEN_CLOSE, close: DOORS_CLOSE }, // Sat
];

const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export type StatusState = 'open' | 'lastOrders' | 'closed';

export interface OpenStatus {
  state: StatusState;
  label: string; // "Open now" | "Last orders" | "Closed"
  detail: string; // human countdown / next-open line
}

/** Current day-of-week and seconds-since-midnight in Europe/Copenhagen. */
export function copenhagenParts(date: Date): { dow: number; seconds: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Copenhagen',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const wd: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  let hour = parseInt(get('hour'), 10);
  if (hour === 24) hour = 0; // some runtimes render midnight as 24:00

  return {
    dow: wd[get('weekday')] ?? 0,
    seconds: hour * 3600 + parseInt(get('minute'), 10) * 60 + parseInt(get('second'), 10),
  };
}

function clock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "1h 23m" / "23m" / "under a minute" */
function humanGap(sec: number): string {
  const m = Math.floor(sec / 60);
  if (m >= 60) {
    const hh = Math.floor(m / 60);
    const mm = m % 60;
    return mm ? `${hh}h ${mm}m` : `${hh}h`;
  }
  if (m >= 1) return `${m}m`;
  return 'under a minute';
}

export function getStatus(date: Date): OpenStatus {
  const { dow, seconds } = copenhagenParts(date);
  const today = SCHEDULE[dow];

  if (today && seconds >= today.open && seconds < today.kitchen) {
    return {
      state: 'open',
      label: 'Open now',
      detail: `Kitchen closes in ${humanGap(today.kitchen - seconds)}`,
    };
  }

  if (today && seconds >= today.kitchen && seconds < today.close) {
    return {
      state: 'lastOrders',
      label: 'Last orders',
      detail: `Closes in ${humanGap(today.close - seconds)}`,
    };
  }

  // Closed — find the next opening.
  let nextDow = dow;
  let daysAhead = 0;
  let nextOpen = today ? today.open : 0;

  if (today && seconds < today.open) {
    daysAhead = 0;
    nextOpen = today.open;
  } else {
    for (let i = 1; i <= 7; i++) {
      const d = (dow + i) % 7;
      if (SCHEDULE[d]) {
        nextDow = d;
        daysAhead = i;
        nextOpen = SCHEDULE[d]!.open;
        break;
      }
    }
  }

  const dayLabel = daysAhead === 0 ? 'today' : daysAhead === 1 ? 'tomorrow' : DAY_NAMES[nextDow];
  let detail = `Opens ${dayLabel} at ${clock(nextOpen)}`;

  // Add a live countdown when it opens later the same day.
  if (daysAhead === 0) {
    detail += ` · in ${humanGap(nextOpen - seconds)}`;
  }

  return { state: 'closed', label: 'Closed', detail };
}
