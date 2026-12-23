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
