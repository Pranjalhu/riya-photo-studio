'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Period, SalesError, SalesView } from '@/lib/sales';
import { api, Btn, Card, Hint, LoginError } from './ui';

type Range = 'today' | 'yesterday' | 'd7' | 'd30';
const RANGES: [Range, string][] = [['today', 'Aaj'], ['yesterday', 'Kal'], ['d7', '7 din'], ['d30', '30 din']];
const G = '#2ee66b', B = '#6aa7ff';
const rs = (v: number) => '₹' + (Math.round(v * 100) / 100).toLocaleString('en-IN');
const tIST = (ms: number) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const dIST = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const ERR: Record<string, string> = {
  setup: 'Website .env me META_CAPI_SECRET nahi hai. Pehle Meta tracking setup (meta-tracking.sh) chalayein.',
  'old-bot': 'Bot ka naya code abhi VPS par nahi aaya. Bot update karke payment-webhook restart karein.',
  'no-bot': 'Bot nahi mila. Bot .env me SALES_BOT_USERNAME sahi likhein.',
  offline: 'Bot se connection nahi hua (payment-webhook band hai?). Thodi der me apne aap dobara try hoga.',
};

export function SalesTab({ onLogin }: { onLogin: () => void }) {
  const [d, setD] = useState<SalesView | SalesError | null>(null);
  const [range, setRange] = useState<Range>('today');
  const [flash, setFlash] = useState(0);
  const load = useCallback(() => api<SalesView | SalesError>('/sales').then((x) => {
    setD((old) => { if (old?.ok && x.ok && x.recent[0] && old.recent[0]?.t !== x.recent[0].t) setFlash(Date.now()); return x; });
  }).catch((e) => { if (e instanceof LoginError) onLogin(); }), [onLogin]);
  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 10000);
    const v = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', v);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); };
  }, [load]);

  if (!d) return <Card title="Loading…" />;
  if (!d.ok) return <Card title="Sales abhi nahi dikh rahi"><Hint>{ERR[d.error] || `Error: ${d.error}`}</Hint><div className="mt-3"><Btn small kind="sec" onClick={load}>🔄 Dobara try</Btn></div></Card>;

  const p: Period = d.periods[range];
  const tot = { n: p.w.n + p.d.n, v: p.w.v + p.d.v };
  const share = tot.n ? Math.round((p.w.n / tot.n) * 100) : 0;
  const box = (label: string, n: number, v: number, color: string) => (
    <div className="bg-black/35 border border-[#2a2a2a] rounded-xl p-3">
      <span className="text-[11.5px] text-[#999]">{label}</span>
      <b className="block text-[26px] leading-tight tabular-nums" style={{ color }}>{n}</b>
      <span className="text-[12.5px] text-[#ccc] tabular-nums">{rs(v)}</span>
    </div>
  );
  const isDay = range === 'today' || range === 'yesterday';
  const bars = isDay
    ? d.hours[range as 'today' | 'yesterday'].map((h, i) => ({ k: `${i}`, w: h.w, d: h.d, tip: `${i}:00 – ${i + 1}:00` }))
    : d.days.slice(range === 'd7' ? -7 : -30).map((x) => ({ k: x.day, w: x.w, d: x.d, tip: x.day }));
  const maxB = Math.max(1, ...bars.map((b) => b.w + b.d));
  const label = (i: number) => (isDay ? `${i % 12 || 12}${i < 12 ? 'am' : 'pm'}` : bars[i].k.slice(8));
  const marks = isDay ? [0, 6, 12, 18, 23] : [0, Math.floor(bars.length / 2), bars.length - 1];
  const fresh = Date.now() - flash < 6000;

  return (
    <>
      <div className="rounded-2xl p-4 mb-4 border border-[#1f5a33]" style={{ background: 'radial-gradient(ellipse at 50% 0%,rgba(46,230,107,.14),transparent 60%),linear-gradient(160deg,#12160f,#0b0b0b)' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[2px] text-[#2ee66b]"><span className="adm-live-dot" /> LIVE SALES</div>
          <span className="text-[11px] text-[#999]">{tIST(d.updated)}</span>
        </div>
        <div className="flex gap-1.5 mb-3 overflow-x-auto">
          {RANGES.map(([k, l]) => <Btn key={k} small kind={k === range ? 'gold' : 'sec'} onClick={() => setRange(k)}>{l}</Btn>)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {box('🌐 Website se', p.w.n, p.w.v, G)}
          {box('🤖 Seedha bot se', p.d.n, p.d.v, B)}
          {box('💵 Total sale', tot.n, tot.v, '#f5b921')}
          <div className="bg-black/35 border border-[#2a2a2a] rounded-xl p-3">
            <span className="text-[11.5px] text-[#999]">🌐 Website ka hissa</span>
            <b className="block text-[26px] leading-tight tabular-nums" style={{ color: G }}>{share}%</b>
            <span className="text-[12.5px] text-[#ccc]">avg sale {rs(tot.n ? tot.v / tot.n : 0)}</span>
          </div>
        </div>
        <div className="flex h-2.5 rounded-full overflow-hidden mt-3 bg-[#222]">
          <i style={{ width: `${share}%`, background: G }} /><i style={{ width: `${tot.n ? 100 - share : 0}%`, background: B }} />
        </div>
        {range === 'today' && (
          <p className="text-[12px] text-[#999] mt-2.5">Kal is samay tak: 🌐 {d.sameTimeYesterday.w} • 🤖 {d.sameTimeYesterday.d}
            {' '}{p.w.n > d.sameTimeYesterday.w ? <b style={{ color: G }}>▲ aaj zyada</b> : p.w.n < d.sameTimeYesterday.w ? <b className="text-[#ff8a8a]">▼ aaj kam</b> : null}</p>
        )}
      </div>

      <Card title={isDay ? 'Ghante ke hisaab se' : 'Din ke hisaab se'}>
        <div className="flex items-end gap-[3px] h-[130px] border-b border-[#2a2a2a] mt-2">
          {bars.map((b) => (
            <div key={b.k} className="flex-1 h-full flex flex-col justify-end" title={`${b.tip} • 🌐 ${b.w} • 🤖 ${b.d}`}>
              {b.d > 0 && <i className="block w-full" style={{ height: `${(b.d / maxB) * 100}%`, background: B, borderRadius: b.w ? 0 : '3px 3px 0 0' }} />}
              {b.w > 0 && <i className="block w-full order-first" style={{ height: `${(b.w / maxB) * 100}%`, background: G, borderRadius: '3px 3px 0 0' }} />}
            </div>
          ))}
        </div>
        <div className="relative h-4 text-[10px] text-[#999] mt-1">
          {marks.map((i) => <span key={i} className="absolute -translate-x-1/2" style={{ left: `${((i + 0.5) / bars.length) * 100}%` }}>{label(i)}</span>)}
        </div>
        <div className="flex gap-4 text-[11px] text-[#999] mt-1">
          <span><i className="inline-block w-2.5 h-2.5 rounded-sm align-[-1px]" style={{ background: G }} /> Website</span>
          <span><i className="inline-block w-2.5 h-2.5 rounded-sm align-[-1px]" style={{ background: B }} /> Direct bot</span>
        </div>
      </Card>

      <Card title="Kis price ki kitni sale">
        {p.prices.length === 0 ? <Hint>Is samay koi sale nahi.</Hint> : (
          <table className="w-full text-[13px]"><thead><tr>
            <th className="text-left text-[#999] font-medium py-2 px-1.5 border-b border-[#2a2a2a]">Price</th>
            <th className="text-left text-[#999] font-medium py-2 px-1.5 border-b border-[#2a2a2a]">🌐 Website</th>
            <th className="text-left text-[#999] font-medium py-2 px-1.5 border-b border-[#2a2a2a]">🤖 Direct</th>
            <th className="text-left text-[#999] font-medium py-2 px-1.5 border-b border-[#2a2a2a]">Total ₹</th></tr></thead>
            <tbody>{p.prices.map((x) => <tr key={x.p}>
              <td className="py-2 px-1.5 border-b border-[#222] font-semibold">{rs(x.p)}</td>
              <td className="py-2 px-1.5 border-b border-[#222]" style={{ color: G }}>{x.w}</td>
              <td className="py-2 px-1.5 border-b border-[#222]" style={{ color: B }}>{x.d}</td>
              <td className="py-2 px-1.5 border-b border-[#222]">{rs(x.p * (x.w + x.d))}</td></tr>)}</tbody></table>
        )}
      </Card>

      <Card title={<>🧾 Abhi ki sales {fresh && <span className="text-[11px] text-[#2ee66b] ml-1">● nayi sale!</span>}</>}>
        {d.recent.length === 0 ? <Hint>Abhi tak koi sale nahi.</Hint> : d.recent.slice(0, 15).map((s, i) => (
          <div key={s.t + ':' + i} className={`flex justify-between items-center gap-2.5 py-2 border-b border-[#222] text-[13px] ${i === 0 && fresh ? 'bg-[#2ee66b]/10 -mx-2 px-2 rounded' : ''}`}>
            <span className="tabular-nums">{dIST(s.t * 1000)} • {tIST(s.t * 1000)} • <b>{rs(s.v)}</b></span>
            <span className="text-[11px] px-2 py-0.5 rounded-full flex-none" style={s.w ? { background: '#123d24', color: G } : { background: '#13284a', color: B }}>{s.w ? '🌐 Website' : '🤖 Direct'}</span>
          </div>
        ))}
      </Card>

      <Card title="Din-wise (30 din)">
        <table className="w-full text-[13px]"><thead><tr>
          {['Date', '🌐 Website', '🤖 Direct', 'Total ₹'].map((h) => <th key={h} className="text-left text-[#999] font-medium py-2 px-1.5 border-b border-[#2a2a2a]">{h}</th>)}</tr></thead>
          <tbody>{d.days.slice().reverse().filter((x, i) => i < 7 || x.w + x.d > 0).map((x) => <tr key={x.day}>
            <td className="py-2 px-1.5 border-b border-[#222]">{x.day.slice(8)}/{x.day.slice(5, 7)}</td>
            <td className="py-2 px-1.5 border-b border-[#222]" style={{ color: G }}>{x.w} <small className="text-[#999]">{rs(x.wv)}</small></td>
            <td className="py-2 px-1.5 border-b border-[#222]" style={{ color: B }}>{x.d} <small className="text-[#999]">{rs(x.dv)}</small></td>
            <td className="py-2 px-1.5 border-b border-[#222] font-semibold">{rs(x.wv + x.dv)}</td></tr>)}</tbody></table>
      </Card>

      <Hint>
        🌐 Website = jo banda website se bot me aaya aur phir kharida (90 din tak gina jayega). 🤖 Direct = jo seedha bot me aaya.
        {d.trackingSince > 0 && <> Website ki ginti {dIST(d.trackingSince)}, {tIST(d.trackingSince)} se shuru hui hai; usse pehle ki sab sales Direct me dikhengi.</>}
        {' '}Har 10 second me apne aap update hota hai.
      </Hint>
    </>
  );
}
