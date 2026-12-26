import type { NextRequest } from 'next/server';
import { json } from '@/lib/http';
import { getRef, secretOk, sendPurchase, REF_OK } from '@/lib/adref';

export const dynamic = 'force-dynamic';

// Called by the Telegram bot (server to server) when an order is paid.
// Body: { ref, order_id, value, currency, uid }  Header: x-capi-secret
export async function POST(req: NextRequest) {
  if (!secretOk(req.headers.get('x-capi-secret'))) return json({ error: 'forbidden' }, 403);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const ref = String(b.ref || ''), order_id = String(b.order_id || '').slice(0, 80);
  const value = Math.round(Number(b.value) * 100) / 100;
  const currency = /^[A-Z]{3}$/.test(String(b.currency || '')) ? String(b.currency) : 'INR';
  const uid = String(b.uid || '');
  if (!REF_OK.test(ref) || !/^[A-Za-z0-9_\-:.]{1,80}$/.test(order_id) || !(value > 0 && value < 1e6)) return json({ error: 'bad input' }, 400);
  const r = getRef(ref);
  if (!r) return json({ error: 'unknown ref' }, 404);
  const res = await sendPurchase({ ref, order_id, value, currency, uid }, r);
  if (res.ok) return json({ ok: true });
  return json({ error: 'meta error', status: res.status }, res.status === 503 ? 503 : 502);
}
