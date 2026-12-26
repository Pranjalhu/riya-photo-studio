import type { NextRequest } from 'next/server';
import { ipOf, isBot, limiter, noContent } from '@/lib/http';
import { saveRef } from '@/lib/adref';

export const dynamic = 'force-dynamic';
const limited = limiter('ref', 60, 60_000);

// The page saves this visit's ad-click details (Meta click id / browser id) under its ref code.
export async function POST(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('c') || '';
  if (isBot(req) || limited(ipOf(req))) return noContent();
  let raw: Record<string, unknown> = {};
  try {
    const txt = (await req.text()).slice(0, 4000);
    const j = JSON.parse(txt || '{}');
    if (j && typeof j === 'object') raw = j;
  } catch {}
  try { saveRef(code, raw, ipOf(req), req.headers.get('user-agent') || ''); } catch {}
  return noContent();
}
