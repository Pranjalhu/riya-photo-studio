import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE, checkToken, TTL, makeToken } from './auth';
import { single } from './single';

// Visitor IP: nginx sets X-Real-IP (the app only listens on 127.0.0.1)
export const ipOf = (req: NextRequest) => req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',').pop()?.trim() || '0.0.0.0';
export const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget|python|autocannon/i;
export const isBot = (req: NextRequest) => BOT.test(req.headers.get('user-agent') || '');

// Simple per-IP limiter (in memory)
export function limiter(name: string, max: number, windowMs: number) {
  const m = single(`lim_${name}`, () => { const map = new Map<string, number>(); setInterval(() => map.clear(), windowMs).unref(); return map; });
  return (key: string) => { const n = (m.get(key) || 0) + 1; m.set(key, n); return n > max; };
}

export const noContent = () => new NextResponse(null, { status: 204 });
export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

// Admin guard: valid login cookie + custom header on writes (blocks cross-site form posts)
export async function adminGuard(req: NextRequest, write = true) {
  const jar = await cookies();
  if (!checkToken(jar.get(COOKIE)?.value)) return json({ error: 'login required' }, 401);
  if (write && req.headers.get('x-admin') !== '1') return json({ error: 'bad request' }, 403);
  return null;
}
export function setLoginCookie(res: NextResponse, req: NextRequest) {
  res.cookies.set(COOKIE, makeToken(), {
    httpOnly: true, sameSite: 'strict', path: '/', maxAge: TTL / 1000,
    secure: (req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '')) === 'https',
  });
  return res;
}

// Visitor counters: limit per browser session (sid) so many people behind one
// mobile/Jio IP are all counted, plus a high per-IP ceiling against floods.
const SID_OK = /^[a-z0-9]{6,16}$/;
export function counterGate(name: string, perSid: number, perIp: number) {
  const bySid = limiter(name + '_sid', perSid, 60_000), byIp = limiter(name + '_ip', perIp, 60_000);
  return (req: NextRequest) => {
    if (isBot(req)) return false;
    const ip = ipOf(req);
    if (byIp(ip)) return false;
    const sid = req.nextUrl.searchParams.get('s') || '';
    return !bySid(SID_OK.test(sid) ? sid : 'ip:' + ip);
  };
}
