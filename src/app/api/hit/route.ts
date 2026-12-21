import type { NextRequest } from 'next/server';
import { counterGate, ipOf, noContent } from '@/lib/http';
import { recordView } from '@/lib/stats';
import { liveVisit } from '@/lib/live';

export const dynamic = 'force-dynamic';
const allowed = counterGate('hit', 5, 1500);

// Visit counter (sent by the page's tiny script — bots without JS aren't counted)
export async function POST(req: NextRequest) {
  if (allowed(req)) {
    recordView(ipOf(req), req.headers.get('user-agent') || '');
    liveVisit(req.nextUrl.searchParams.get('s') || '');
  }
  return noContent();
}
