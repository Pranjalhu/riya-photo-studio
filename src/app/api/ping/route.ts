import type { NextRequest } from 'next/server';
import { counterGate, noContent } from '@/lib/http';
import { ping } from '@/lib/live';

export const dynamic = 'force-dynamic';
const allowed = counterGate('ping', 6, 3000);

// "This visitor still has the page open"
export async function POST(req: NextRequest) {
  if (allowed(req)) ping(req.nextUrl.searchParams.get('s') || '');
  return noContent();
}
