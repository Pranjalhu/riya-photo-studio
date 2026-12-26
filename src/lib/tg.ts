import { safeUrl } from './safe';

// For a public Telegram link like https://t.me/SomeBot?start=demo returns "SomeBot|demo"
// (or "SomeBot|" without start), so the page can open the Telegram app directly.
// Invite links, channels with posts, and anything else return '' (normal link is used).
export function tgTarget(u: unknown): string {
  const url = safeUrl(u);
  if (url === '#') return '';
  let p: URL;
  try { p = new URL(url); } catch { return ''; }
  if (!/^(t\.me|telegram\.me|www\.t\.me)$/i.test(p.hostname)) return '';
  const parts = p.pathname.split('/').filter(Boolean);
  if (parts.length !== 1) return '';
  const domain = parts[0];
  if (!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(domain) || /^joinchat$/i.test(domain)) return '';
  const start = p.searchParams.get('start') || '';
  if (start && !/^[A-Za-z0-9_-]{1,64}$/.test(start)) return '';
  return `${domain}|${start}`;
}

// Add this visit's ad ref code to a Telegram bot link's start value:
//   t.me/Bot?start=plan_5 -> t.me/Bot?start=plan_5-rab12cd34 ;  t.me/Bot -> t.me/Bot?start=rab12cd34
// Only for public bot links (same rule as tgTarget). Anything else is returned unchanged.
export function withRef(url: string, code: string | null): string {
  if (!code || !/^[a-z0-9]{8}$/.test(code) || !tgTarget(url)) return url;
  try {
    const p = new URL(url);
    const st = p.searchParams.get('start') || '';
    const next = st ? `${st}-r${code}` : `r${code}`;
    if (next.length > 64) return url;
    p.searchParams.set('start', next);
    return p.toString();
  } catch { return url; }
}
