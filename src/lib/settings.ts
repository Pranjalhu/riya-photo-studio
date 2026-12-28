import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, atomicWrite, readJson } from './paths';
import { DEFAULTS } from './defaults';
import type { Settings, Btn, Album, Service } from './types';
import { ICONS } from './icon-data';
import { single } from './single';

const FILE = path.join(DATA_DIR, 'settings.json');

// ---- Strict clean-up of anything the admin sends (types, lengths, ids) ----
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown, d: string, max = 500) => (typeof v === 'string' ? v.slice(0, max) : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const icon = (v: unknown, d: string) => (typeof v === 'string' && (v === '' || ICONS[v]) ? v : d);
const color = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const id = (v: unknown, max = 30) => String(v ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, max);
function uniq(ids: string[]) {
  const seen = new Set<string>();
  return ids.map((x) => { let v = x || crypto.randomBytes(4).toString('hex'); while (seen.has(v)) v += '-' + crypto.randomBytes(2).toString('hex'); seen.add(v); return v; });
}

export function normalize(input: unknown): Settings {
  const s = obj(input), D = DEFAULTS;
  const th = obj(s.theme), br = obj(s.brand), pr = obj(s.proof), tp = obj(s.top), co = obj(s.collages), he = obj(s.hero), of = obj(s.offer), sv = obj(s.services), bc = obj(s.bottomCta), ft = obj(s.footer);
  const buttons: Btn[] = (Array.isArray(s.buttons) ? s.buttons : D.buttons).slice(0, 12).map((b0) => {
    const b = obj(b0);
    return { id: id(b.id), enabled: bool(b.enabled, true), label: str(b.label, 'Button', 60), url: str(b.url, '', 1000).trim(), icon: icon(b.icon, 'fas fa-link'), style: b.style === 'rose' || b.style === 'lilac' ? b.style : 'glass' };
  });
  uniq(buttons.map((b) => b.id)).forEach((v, i) => (buttons[i].id = v));
  // Always keep a "Free Demo" button right after the first button (hide it from admin with "Page par dikhao" if needed)
  if (!buttons.some((b) => b.id === 'demo')) {
    const demo = D.buttons.find((b) => b.id === 'demo');
    if (demo) buttons.splice(Math.min(1, buttons.length), 0, { ...demo });
  }
  const items: Album[] = (Array.isArray(co.items) ? co.items : D.collages.items).slice(0, 30).map((a0) => {
    const a = obj(a0);
    return { id: id(a.id, 12), title: str(a.title, '', 120), category: str(a.category, '', 20), badge: str(a.badge, '', 40), text: str(a.text, '', 300), url: str(a.url, '', 1000).trim(), images: arr(a.images).slice(0, 3).map((x) => str(x, '', 1000)) };
  });
  uniq(items.map((a) => a.id)).forEach((v, i) => (items[i].id = v));
  // An album without a link opens the free demo, so every card is always clickable
  const demoUrl = D.buttons.find((b) => b.id === 'demo')?.url || '';
  items.forEach((a) => { if (!a.url) a.url = demoUrl; });
  const services: Service[] = (Array.isArray(sv.items) ? sv.items : D.services.items).slice(0, 12).map((x0) => {
    const x = obj(x0);
    return { icon: icon(x.icon, 'fas fa-star'), title: str(x.title, '', 80), text: str(x.text, '', 300) };
  });
  return {
    theme: {
      rose: color(th.rose, D.theme.rose), peach: color(th.peach, D.theme.peach), lilac: color(th.lilac, D.theme.lilac),
      background: color(th.background, D.theme.background), card: color(th.card, D.theme.card), text: color(th.text, D.theme.text), muted: color(th.muted, D.theme.muted),
    },
    brand: {
      name: str(br.name, D.brand.name, 80), wordmark: str(br.wordmark, D.brand.wordmark, 24), tagline: str(br.tagline, D.brand.tagline, 60),
      monogram: str(br.monogram, D.brand.monogram, 2), logo: str(br.logo, '', 1000),
      pageTitle: str(br.pageTitle, D.brand.pageTitle, 120), metaDescription: str(br.metaDescription, D.brand.metaDescription, 300),
    },
    proof: {
      enabled: bool(pr.enabled, true), rating: str(pr.rating, D.proof.rating, 8), text: str(pr.text, D.proof.text, 60),
      avatars: (Array.isArray(pr.avatars) ? pr.avatars : D.proof.avatars).slice(0, 5).map((p) => str(p, '', 1000)).filter(Boolean),
    },
    top: { enabled: bool(tp.enabled, true), photos: (Array.isArray(tp.photos) ? tp.photos : D.top.photos).slice(0, 3).map((p) => str(p, '', 1000)).filter(Boolean), label: str(tp.label, D.top.label, 40), slides: (Array.isArray(tp.slides) ? tp.slides : []).slice(0, 8).map((p) => str(p, '', 1000)).filter(Boolean) },
    buttons,
    collages: { enabled: bool(co.enabled, true), showStories: bool(co.showStories, false), title: str(co.title, D.collages.title, 60), titleEm: str(co.titleEm, D.collages.titleEm, 40), countLabel: str(co.countLabel, D.collages.countLabel, 30), linkLabel: ((l) => (!l.trim() || /^(view demo|buy on telegram)$/i.test(l.trim()) ? D.collages.linkLabel : l))(str(co.linkLabel, D.collages.linkLabel, 30)), items },
    offer: { enabled: bool(of.enabled, true), pill: str(of.pill, D.offer.pill, 30), kicker: str(of.kicker, D.offer.kicker, 40), price: str(of.price, D.offer.price, 12), suffix: str(of.suffix, D.offer.suffix, 30), text: str(of.text, D.offer.text, 160) },
    hero: { enabled: bool(he.enabled, true), badge: str(he.badge, D.hero.badge, 60), title: str(he.title, D.hero.title, 120), highlight: str(he.highlight, D.hero.highlight, 80), text: str(he.text, D.hero.text, 400) },
    services: { enabled: bool(sv.enabled, true), title: str(sv.title, D.services.title, 80), subtitle: str(sv.subtitle, D.services.subtitle, 200), items: services },
    bottomCta: { enabled: bool(bc.enabled, true), title: str(bc.title, D.bottomCta.title, 120), text: str(bc.text, D.bottomCta.text, 300) },
    footer: {
      address: str(ft.address, D.footer.address, 200), phone: str(ft.phone, D.footer.phone, 30), email: /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i.test(str(ft.email, '', 254).trim()) ? str(ft.email, '', 254).trim() : '', privacy: str(ft.privacy, D.footer.privacy, 2000),
      terms: str(ft.terms, D.footer.terms, 2000), refund: str(ft.refund, D.footer.refund, 2000), supportUrl: str(ft.supportUrl, '', 1000).trim() || D.footer.supportUrl, disclaimer: str(ft.disclaimer, D.footer.disclaimer, 400),
    },
  };
}

interface State { settings: Settings; version: number }
const st = single<State>('settings', () => ({ settings: normalize(readJson(FILE, DEFAULTS)), version: Date.now() }));

// Re-read from disk if another instance (e.g. build vs runtime) changed the file
let lastMtime = 0;
function fresh() {
  try {
    const m = fs.statSync(FILE).mtimeMs;
    if (m !== lastMtime) { lastMtime = m; st.settings = normalize(readJson(FILE, DEFAULTS)); }
  } catch {}
}

export function getSettings(): Settings { fresh(); return st.settings; }
export function saveSettings(next: unknown): Settings {
  st.settings = normalize(next);
  atomicWrite(FILE, JSON.stringify(st.settings, null, 1));
  try { lastMtime = fs.statSync(FILE).mtimeMs; } catch {}
  st.version = Date.now();
  return st.settings;
}
export function resetSettings() { return saveSettings(DEFAULTS); }
