// Live sales for the admin "Sales" tab.
// The Telegram bot (same VPS) serves its paid sales on 127.0.0.1 (payment-webhook
// service, /internal/sales). Each sale only has: time, amount, and whether the
// buyer came through this website (w=1) or straight to the bot (w=0).
// Nothing personal ever reaches this site. Days and hours are India time.

type Raw = { now: number; bots: number[]; tracking_since: number; sales: { t: number; v: number; w: 0 | 1 }[] };
export type Pair = { n: number; v: number };
export type Period = { w: Pair; d: Pair; prices: { p: number; w: number; d: number }[] };
export type SalesView = {
  ok: true;
  updated: number;
  trackingSince: number;
  periods: { today: Period; yesterday: Period; d7: Period; d30: Period };
  sameTimeYesterday: { w: number; d: number };
  hours: { today: { w: number; d: number }[]; yesterday: { w: number; d: number }[] };
  days: { day: string; w: number; wv: number; d: number; dv: number }[];
  recent: { t: number; v: number; w: 0 | 1 }[];
};
export type SalesError = { ok: false; error: string };

const IST = 19800; // +5:30 in seconds
const dayOf = (t: number) => new Date((t + IST) * 1000).toISOString().slice(0, 10);
const hourOf = (t: number) => new Date((t + IST) * 1000).getUTCHours();
const startOfDay = (t: number) => { const s = t + IST; return s - (s % 86400) - IST; };

function period(list: Raw['sales']): Period {
  const w = { n: 0, v: 0 }, d = { n: 0, v: 0 };
  const pr = new Map<number, { p: number; w: number; d: number }>();
  for (const s of list) {
    const k = s.w ? w : d; k.n++; k.v += s.v;
    const e = pr.get(s.v) || { p: s.v, w: 0, d: 0 }; if (s.w) e.w++; else e.d++; pr.set(s.v, e);
  }
  w.v = Math.round(w.v * 100) / 100; d.v = Math.round(d.v * 100) / 100;
  return { w, d, prices: [...pr.values()].sort((a, b) => b.w + b.d - (a.w + a.d) || a.p - b.p) };
}

function hours(list: Raw['sales']) {
  const h = Array.from({ length: 24 }, () => ({ w: 0, d: 0 }));
  for (const s of list) { const x = h[hourOf(s.t)]; if (s.w) x.w++; else x.d++; }
  return h;
}

export function buildView(r: Raw): SalesView {
  const now = r.now, t0 = startOfDay(now), y0 = t0 - 86400;
  const S = r.sales;
  const today = S.filter((s) => s.t >= t0), yest = S.filter((s) => s.t >= y0 && s.t < t0);
  const sameY = yest.filter((s) => s.t < y0 + (now - t0));
  const days: SalesView['days'] = [];
  for (let i = 29; i >= 0; i--) {
    const a = t0 - i * 86400, b = a + 86400, l = S.filter((s) => s.t >= a && s.t < b);
    const p = period(l);
    days.push({ day: dayOf(a), w: p.w.n, wv: p.w.v, d: p.d.n, dv: p.d.v });
  }
  return {
    ok: true,
    updated: now * 1000,
    trackingSince: (r.tracking_since || 0) * 1000,
    periods: {
      today: period(today), yesterday: period(yest),
      d7: period(S.filter((s) => s.t >= t0 - 6 * 86400)), d30: period(S.filter((s) => s.t >= t0 - 29 * 86400)),
    },
    sameTimeYesterday: { w: sameY.filter((s) => s.w).length, d: sameY.filter((s) => !s.w).length },
    hours: { today: hours(today), yesterday: hours(yest) },
    days,
    recent: S.slice(-40).reverse(),
  };
}

let cache: { at: number; data: SalesView | SalesError } | null = null;
let inflight: Promise<SalesView | SalesError> | null = null;

async function load(): Promise<SalesView | SalesError> {
  const secret = process.env.META_CAPI_SECRET || '';
  if (secret.length < 24) return { ok: false, error: 'setup' };
  const url = process.env.SALES_API_URL || 'http://127.0.0.1:18082/internal/sales';
  try {
    const r = await fetch(url + '?days=31', { headers: { 'x-capi-secret': secret }, cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (r.status === 404) return { ok: false, error: 'old-bot' };
    if (!r.ok) return { ok: false, error: `bot ${r.status}` };
    const j = (await r.json()) as Raw;
    if (!j || !Array.isArray(j.sales)) return { ok: false, error: 'bad data' };
    if (!j.bots?.length) return { ok: false, error: 'no-bot' };
    return buildView(j);
  } catch {
    return { ok: false, error: 'offline' };
  }
}

// Many open dashboards share one bot call every 5 seconds.
export async function getSales(): Promise<SalesView | SalesError> {
  if (cache && Date.now() - cache.at < 5000) return cache.data;
  if (!inflight) inflight = load().then((d) => { cache = { at: Date.now(), data: d }; return d; }).finally(() => { inflight = null; });
  return inflight;
}
