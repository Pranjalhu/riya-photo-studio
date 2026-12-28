'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { Settings, Btn as Button } from '@/lib/types';
import {
  api, Btn, Card, Color, Hint, IconPick, ImageField, LoginError, MoveDel, Select, Text, Toggle, UrlField, GOOD_LINK, move,
} from './ui';
import { LiveTab, StatsTab } from './Dashboards';
import { SalesTab } from './SalesTab';

type Tab = 'live' | 'sales' | 'stats' | 'buttons' | 'top' | 'albums' | 'text' | 'services' | 'footer' | 'theme' | 'password';
const TABS: [Tab, string][] = [
  ['live', '● Live'], ['sales', '💰 Sales'], ['stats', '📊 Stats'], ['buttons', '👆 Buttons'], ['top', '🖼 Logo & Photos'], ['albums', '📁 Albums'],
  ['text', '✏️ Text'], ['services', '💼 Services'], ['footer', '📄 Footer'], ['theme', '🎨 Rang'], ['password', '🔒 Password'],
];
const NO_SAVE: Tab[] = ['live', 'sales', 'stats', 'password'];
const rid = () => Math.random().toString(36).slice(2, 8);

export default function AdminApp() {
  const [phase, setPhase] = useState<'loading' | 'login' | 'app'>('loading');
  const [s, setS] = useState<Settings | null>(null);
  const [tab, setTab] = useState<Tab>('live');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [liveAt, setLiveAt] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const msgTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((t: string, err?: boolean) => {
    setMsg({ t, err }); clearTimeout(msgTimer.current); msgTimer.current = setTimeout(() => setMsg(null), 2600);
  }, []);
  const toLogin = useCallback(() => setPhase('login'), []);
  const fail = useCallback((e: unknown) => { if (e instanceof LoginError) setPhase('login'); else toast((e as Error).message, true); }, [toast]);

  const loadSettings = useCallback(async () => { setS(await api<Settings>('/settings')); setDirty(false); setPhase('app'); }, []);
  useEffect(() => {
    api<{ loggedIn: boolean }>('/me').then((r) => (r.loggedIn ? loadSettings() : setPhase('login'))).catch(() => setPhase('login'));
  }, [loadSettings]);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  // Immutable update helper: up(d => { d.brand.name = 'x' })
  const up = useCallback((fn: (d: Settings) => void) => {
    setS((prev) => { if (!prev) return prev; const n = structuredClone(prev); fn(n); return n; });
    setDirty(true);
  }, []);

  async function save() {
    if (!s) return;
    setSaving(true);
    try {
      const saved = await api<Settings>('/settings', { method: 'PUT', body: JSON.stringify(s) });
      setS(saved); setDirty(false); setLiveAt(new Date().toLocaleTimeString()); toast('Save ho gaya ✓ Site par live');
    } catch (e) { fail(e); } finally { setSaving(false); }
  }

  if (phase === 'loading') return <div className="p-10 text-center text-[#999]">Loading…</div>;
  if (phase === 'login') return <Login onDone={loadSettings} toast={toast} msg={msg} />;
  if (!s) return null;

  const img = { onError: (m: string) => toast(m, true), onInfo: (m: string) => toast(m) };

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-20 bg-black border-b border-[#2a2a2a] px-3.5 py-3 flex items-center justify-between">
        <b className="text-gold text-base">📷 Admin Panel</b>
        <div className="flex items-center gap-4 text-[13px] text-[#999]">
          <a href="/" target="_blank" rel="noopener">👁 Site dekhein</a>
          <button onClick={async () => { await api('/logout', { method: 'POST' }).catch(() => {}); setPhase('login'); }}>Logout</button>
        </div>
      </header>
      <nav className="sticky top-[49px] z-10 bg-[#0b0b0b] border-b border-[#2a2a2a] flex gap-1.5 overflow-x-auto px-3 py-2.5 [scrollbar-width:none]">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); window.scrollTo(0, 0); }}
            className={`flex-none rounded-full px-3.5 py-1.5 text-[13px] border ${k === tab ? 'bg-gold text-black border-gold font-semibold' : 'bg-[#151515] border-[#2a2a2a]'}`}>
            {k === 'live' ? <><span className="adm-live-dot mr-1" /> Live</> : l}
          </button>
        ))}
      </nav>

      <main className="max-w-[760px] mx-auto p-3.5">
        {tab === 'live' && <LiveTab s={s} onLogin={toLogin} />}
        {tab === 'sales' && <SalesTab onLogin={toLogin} />}
        {tab === 'stats' && <StatsTab s={s} onLogin={toLogin} toast={toast} />}

        {tab === 'buttons' && (
          <>
            <Hint>Link badal kar <b>Save</b> dabayein — 1 second ke andar live. Buttons upar aur neeche dono jagah dikhte hain.</Hint>
            <div className="h-3" />
            <Card title="⚡ Jaldi link badlo">
              {s.buttons.map((b, i) => (
                <div key={b.id} className="flex gap-2 items-start mt-2">
                  <b className="w-24 flex-none text-[13px] pt-3 truncate">{b.label}</b>
                  <div className="flex-1 min-w-0"><UrlField value={b.url} onChange={(v) => up((d) => { d.buttons[i].url = v; })} /></div>
                </div>
              ))}
            </Card>
            {s.buttons.map((b, i) => (
              <Card key={b.id} title={`Button ${i + 1}: ${b.label}`} right={<MoveDel onUp={() => up((d) => move(d.buttons, i, -1))} onDown={() => up((d) => move(d.buttons, i, 1))} onDel={() => up((d) => { d.buttons.splice(i, 1); })} confirmText="Ye button hatayein?" />}>
                <Toggle label="Page par dikhao" value={b.enabled} onChange={(v) => up((d) => { d.buttons[i].enabled = v; })} />
                <Text label="Button ka naam" value={b.label} onChange={(v) => up((d) => { d.buttons[i].label = v; })} />
                <UrlField label="Link (kahan khulega)" value={b.url} test onChange={(v) => up((d) => { d.buttons[i].url = v; })} />
                <Hint>WhatsApp: https://wa.me/91NUMBER • Telegram: https://t.me/username • Instagram: https://instagram.com/username</Hint>
                <IconPick label="Icon" value={b.icon} allowNone onChange={(v) => up((d) => { d.buttons[i].icon = v; })} />
                <Select<Button['style']> label="Button ka look" value={b.style} onChange={(v) => up((d) => { d.buttons[i].style = v; })}
                  options={[['rose', 'Rose-peach gradient, chamakta hua (sabse zyada dhyan khinchta hai)'], ['lilac', 'Lilac-rose gradient'], ['glass', 'Glass (kaanch jaisa, gulabi icon)']]} />
              </Card>
            ))}
            <Btn onClick={() => up((d) => { d.buttons.push({ id: 'btn' + rid(), enabled: true, label: 'New button', url: 'https://', icon: 'fas fa-link', style: 'glass' }); })}>＋ Naya button jodo</Btn>
          </>
        )}

        {tab === 'top' && (
          <>
            <Card title="Logo aur naam (sabse upar)">
              <Text label="Studio ka poora naam (footer, Google, share mein)" value={s.brand.name} onChange={(v) => up((d) => { d.brand.name = v; })} />
              <Text label="Bada naam (jaise RIYA)" value={s.brand.wordmark} onChange={(v) => up((d) => { d.brand.wordmark = v; })} />
              <Text label="Bade naam ke neeche ki line (jaise PHOTO STUDIO)" value={s.brand.tagline} onChange={(v) => up((d) => { d.brand.tagline = v; })} />
              <Text label="Gol logo ka akshar (jab logo photo na ho, jaise R)" value={s.brand.monogram} onChange={(v) => up((d) => { d.brand.monogram = v; })} />
              <ImageField label="Logo photo (optional, gol dikhegi — khali chhodo to sundar R wala logo)" value={s.brand.logo} max={600} onChange={(v) => up((d) => { d.brand.logo = v; })} {...img} />
            </Card>
            <Card title="Rating wali line (★ 4.9 • 5,000+ khush couples)">
              <Toggle label="Dikhao" value={s.proof.enabled} onChange={(v) => up((d) => { d.proof.enabled = v; })} />
              <div className="flex gap-2 items-end">
                <div className="w-24"><Text label="Rating" value={s.proof.rating} onChange={(v) => up((d) => { d.proof.rating = v; })} /></div>
                <div className="flex-1"><Text label="Text" value={s.proof.text} onChange={(v) => up((d) => { d.proof.text = v; })} /></div>
              </div>
              <Hint>Chhoti gol photos (ग्राहकों की) — max 5.</Hint>
              {s.proof.avatars.map((p, i) => (
                <div key={i}>
                  <ImageField label={`Chhoti photo ${i + 1}`} value={p} max={300} onChange={(v) => up((d) => { d.proof.avatars[i] = v; })} {...img} />
                  <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.proof.avatars, i, -1))} onDown={() => up((d) => move(d.proof.avatars, i, 1))} onDel={() => up((d) => { d.proof.avatars.splice(i, 1); })} /></div>
                </div>
              ))}
              {s.proof.avatars.length < 5 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.proof.avatars.push(''); })}>＋ Photo jodo</Btn></div>}
            </Card>
            <Card title="Upar wali 3 photos (card stack)">
              <Toggle label="Upar wala section (logo + photos + buttons) dikhao" value={s.top.enabled} onChange={(v) => up((d) => { d.top.enabled = v; })} />
              <Text label="Beech wali photo par likha label (jaise 💍 Wedding Collection)" value={s.top.label} onChange={(v) => up((d) => { d.top.label = v; })} />
              <Hint>3 photo best lagti hain — pehli wali beech mein aage dikhti hai, baaki do peeche tirchi.</Hint>
              {s.top.photos.map((p, i) => (
                <div key={i}>
                  <ImageField label={`Photo ${i + 1}${i === 0 ? ' (beech wali, aage)' : ''}`} value={p} max={900} onChange={(v) => up((d) => { d.top.photos[i] = v; })} {...img} />
                  <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.top.photos, i, -1))} onDown={() => up((d) => move(d.top.photos, i, 1))} onDel={() => up((d) => { d.top.photos.splice(i, 1); })} /></div>
                </div>
              ))}
              {s.top.photos.length < 3 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.top.photos.push(''); })}>＋ Photo jodo</Btn></div>}
            </Card>
            <Card title="Beech wali photo ka slider (ads ki photos)">
              <Hint>Yahan ads ki photos daalo. Beech wali Photo 1 ke saath ye photos har 3.5 second mein badalti rahengi (WhatsApp story jaisa), teer aur chhoti gol photos se bhi badal sakte hain. Koi photo nahi daali to beech wali photo pehle jaisi normal rahegi.</Hint>
              {s.top.slides.map((p, i) => (
                <div key={i}>
                  <ImageField label={`Slider photo ${i + 2}`} value={p} max={900} onChange={(v) => up((d) => { d.top.slides[i] = v; })} {...img} />
                  <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.top.slides, i, -1))} onDown={() => up((d) => move(d.top.slides, i, 1))} onDel={() => up((d) => { d.top.slides.splice(i, 1); })} /></div>
                </div>
              ))}
              {s.top.slides.length < 4 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.top.slides.push(''); })}>＋ Slider photo jodo</Btn></div>}
            </Card>
            <Card title="Google / WhatsApp share preview">
              <Text label="Page title" value={s.brand.pageTitle} onChange={(v) => up((d) => { d.brand.pageTitle = v; })} />
              <Text label="Description" area value={s.brand.metaDescription} onChange={(v) => up((d) => { d.brand.metaDescription = v; })} />
            </Card>
          </>
        )}

        {tab === 'albums' && (
          <>
            <Card title="Album section">
              <Toggle label="Dikhao" value={s.collages.enabled} onChange={(v) => up((d) => { d.collages.enabled = v; })} />
              <Toggle label="Upar gol category (story) dikhao" value={s.collages.showStories} onChange={(v) => up((d) => { d.collages.showStories = v; })} />
              <Hint>Har album ki &quot;Category&quot; bharo — wahi gol story banegi; dabane par us album tak le jayegi.</Hint>
              <div className="flex gap-2">
                <div className="flex-1"><Text label="Heading (jaise Trending)" value={s.collages.title} onChange={(v) => up((d) => { d.collages.title = v; })} /></div>
                <div className="flex-1"><Text label="Gulabi tirchha hissa (jaise albums)" value={s.collages.titleEm} onChange={(v) => up((d) => { d.collages.titleEm = v; })} /></div>
              </div>
              <Text label="Ginti ke saath text (jaise collections → '3 collections')" value={s.collages.countLabel} onChange={(v) => up((d) => { d.collages.countLabel = v; })} />
              <Text label="Button ka text (jaise View Demo)" value={s.collages.linkLabel} onChange={(v) => up((d) => { d.collages.linkLabel = v; })} />
            </Card>
            {s.collages.items.map((c, i) => (
              <Card key={c.id} title={`Album ${i + 1}: ${c.title}`} right={<MoveDel onUp={() => up((d) => move(d.collages.items, i, -1))} onDown={() => up((d) => move(d.collages.items, i, 1))} onDel={() => up((d) => { d.collages.items.splice(i, 1); })} confirmText="Ye album hatayein?" />}>
                <Text label="Naam" value={c.title} onChange={(v) => up((d) => { d.collages.items[i].title = v; })} />
                <Text label="Category (gol story ka naam, jaise Couple / Wedding)" value={c.category} onChange={(v) => up((d) => { d.collages.items[i].category = v; })} />
                <Text label="Badge (optional, jaise: Only ₹99 / Trending)" value={c.badge} onChange={(v) => up((d) => { d.collages.items[i].badge = v; })} />
                <Text label="Description (optional)" area value={c.text} onChange={(v) => up((d) => { d.collages.items[i].text = v; })} />
                <UrlField label="Link — card par kahin bhi click karne par yahi khulega" value={c.url} test onChange={(v) => up((d) => { d.collages.items[i].url = v; })} />
                {[0, 1, 2].map((k) => (
                  <ImageField key={k} label={`Photo ${k + 1}${k === 0 ? ' (badi)' : ''}`} value={c.images[k] || ''} max={1200}
                    onChange={(v) => up((d) => { const im = d.collages.items[i].images; while (im.length <= k) im.push(''); im[k] = v; })} {...img} />
                ))}
              </Card>
            ))}
            <Btn onClick={() => up((d) => { d.collages.items.push({ id: rid(), title: 'New Album', category: '', badge: '', text: '', url: '', images: ['', '', ''] }); })}>＋ Album jodo</Btn>
          </>
        )}

        {tab === 'text' && (
          <>
            <Card title="₹ Offer box (sabse upar, bada price)">
              <Toggle label="Dikhao" value={s.offer.enabled} onChange={(v) => up((d) => { d.offer.enabled = v; })} />
              <Text label="Chhota badge (jaise 🔥 OFFER)" value={s.offer.pill} onChange={(v) => up((d) => { d.offer.pill = v; })} />
              <Text label="Price se pehle ki line" value={s.offer.kicker} onChange={(v) => up((d) => { d.offer.kicker = v; })} />
              <Text label="Bada price (jaise ₹9)" value={s.offer.price} onChange={(v) => up((d) => { d.offer.price = v; })} />
              <Text label="Price ke baad (jaise se shuru)" value={s.offer.suffix} onChange={(v) => up((d) => { d.offer.suffix = v; })} />
              <Text label="Neeche ki line" value={s.offer.text} onChange={(v) => up((d) => { d.offer.text = v; })} />
            </Card>
            <Card title="Intro text (albums ke neeche)">
              <Toggle label="Dikhao" value={s.hero.enabled} onChange={(v) => up((d) => { d.hero.enabled = v; })} />
              <Text label="Badge" value={s.hero.badge} onChange={(v) => up((d) => { d.hero.badge = v; })} />
              <Text label="Heading" value={s.hero.title} onChange={(v) => up((d) => { d.hero.title = v; })} />
              <Text label="Heading ka gulabi tirchha hissa" value={s.hero.highlight} onChange={(v) => up((d) => { d.hero.highlight = v; })} />
              <Text label="Paragraph" area value={s.hero.text} onChange={(v) => up((d) => { d.hero.text = v; })} />
            </Card>
            <Card title="Neeche wala box (buttons ke saath)">
              <Toggle label="Dikhao" value={s.bottomCta.enabled} onChange={(v) => up((d) => { d.bottomCta.enabled = v; })} />
              <Text label="Heading" value={s.bottomCta.title} onChange={(v) => up((d) => { d.bottomCta.title = v; })} />
              <Text label="Text" area value={s.bottomCta.text} onChange={(v) => up((d) => { d.bottomCta.text = v; })} />
            </Card>
          </>
        )}

        {tab === 'services' && (
          <>
            <Card title="Services section">
              <Toggle label="Dikhao" value={s.services.enabled} onChange={(v) => up((d) => { d.services.enabled = v; })} />
              <Text label="Heading" value={s.services.title} onChange={(v) => up((d) => { d.services.title = v; })} />
              <Text label="Sub-heading" value={s.services.subtitle} onChange={(v) => up((d) => { d.services.subtitle = v; })} />
            </Card>
            {s.services.items.map((x, i) => (
              <Card key={i} title={`Service ${i + 1}`} right={<MoveDel onUp={() => up((d) => move(d.services.items, i, -1))} onDown={() => up((d) => move(d.services.items, i, 1))} onDel={() => up((d) => { d.services.items.splice(i, 1); })} />}>
                <IconPick label="Icon" value={x.icon} onChange={(v) => up((d) => { d.services.items[i].icon = v; })} />
                <Text label="Naam" value={x.title} onChange={(v) => up((d) => { d.services.items[i].title = v; })} />
                <Text label="Description" area value={x.text} onChange={(v) => up((d) => { d.services.items[i].text = v; })} />
              </Card>
            ))}
            <Btn onClick={() => up((d) => { d.services.items.push({ icon: 'fas fa-star', title: 'New Service', text: '' }); })}>＋ Service jodo</Btn>
          </>
        )}

        {tab === 'footer' && (
          <Card title="Footer">
            <Text label="Address" value={s.footer.address} onChange={(v) => up((d) => { d.footer.address = v; })} />
            <Text label="Phone" value={s.footer.phone} onChange={(v) => up((d) => { d.footer.phone = v; })} />
            <Text label="Email (Contact Us page par dikhega)" value={s.footer.email} onChange={(v) => up((d) => { d.footer.email = v; })} />
            <UrlField label="Contact Support link" value={s.footer.supportUrl} onChange={(v) => up((d) => { d.footer.supportUrl = v; })} />
            <Text label="Privacy Policy" area value={s.footer.privacy} onChange={(v) => up((d) => { d.footer.privacy = v; })} />
            <Text label="Terms of Service" area value={s.footer.terms} onChange={(v) => up((d) => { d.footer.terms = v; })} />
            <Text label="Refund Policy" area value={s.footer.refund} onChange={(v) => up((d) => { d.footer.refund = v; })} />
            <Text label="Disclaimer (Meta ads ke liye)" area value={s.footer.disclaimer} onChange={(v) => up((d) => { d.footer.disclaimer = v; })} />
          </Card>
        )}

        {tab === 'theme' && (
          <>
            <Card title="Website ke rang">
              <div className="flex flex-wrap gap-4">
                {([['rose', 'Rose (gulabi)'], ['peach', 'Peach'], ['lilac', 'Lilac'], ['background', 'Background'], ['card', 'Cards'], ['text', 'Text'], ['muted', 'Halka text']] as const).map(([k, l]) => (
                  <Color key={k} label={l} value={s.theme[k]} onChange={(v) => up((d) => { d.theme[k] = v; })} />
                ))}
              </div>
            </Card>
            <Card title="Factory reset">
              <Hint>Saari settings shuru wali ho jayengi (stats nahi hatenge).</Hint>
              <div className="mt-2.5"><Btn small kind="red" onClick={async () => {
                if (!confirm('Pakka? Saare links/text/photos default ho jayenge.')) return;
                try { setS(await api<Settings>('/reset-settings', { method: 'POST' })); setDirty(false); toast('Reset ho gaya'); } catch (e) { fail(e); }
              }}>Reset all settings</Btn></div>
            </Card>
          </>
        )}

        {tab === 'password' && <Password toast={toast} fail={fail} />}
      </main>

      {!NO_SAVE.includes(tab) && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-black border-t border-[#2a2a2a] p-3 flex items-center justify-center gap-3">
          <span className="text-xs">{dirty ? <span className="text-gold">● Unsaved changes</span> : liveAt && <span className="text-[#7ddc7d]">✓ Live {liveAt}</span>}</span>
          <Btn onClick={save} disabled={saving}>💾 {saving ? 'Save ho raha…' : 'Save karein'}</Btn>
        </div>
      )}
      {msg && <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-lg text-sm shadow-lg ${msg.err ? 'bg-[#3a1d1d] text-[#f99]' : 'bg-[#1d3a1d] text-[#9f9]'}`}>{msg.t}</div>}
      {dirty && <BadLinkWarn s={s} />}
    </div>
  );
}

function BadLinkWarn({ s }: { s: Settings }) {
  const bad = s.buttons.filter((b) => b.enabled && !GOOD_LINK.test(b.url.trim())).length + s.collages.items.filter((c) => c.url && !GOOD_LINK.test(c.url.trim())).length;
  if (!bad) return null;
  return <div className="fixed bottom-[68px] inset-x-0 text-center text-xs text-[#ff8a8a] z-30">⚠ {bad} link sahi nahi hai — wo button/album home page par hi rahega</div>;
}

function Login({ onDone, toast, msg }: { onDone: () => Promise<void>; toast: (m: string, e?: boolean) => void; msg: { t: string; err?: boolean } | null }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await api('/login', { method: 'POST', body: JSON.stringify({ password: pw }) }); setPw(''); await onDone(); }
    catch (err) { toast((err as Error).message, true); } finally { setBusy(false); }
  }
  return (
    <div className="max-w-[360px] mx-auto pt-[15vh] px-5">
      <form onSubmit={submit} className="bg-[#151515] border border-[#2a2a2a] rounded-2xl p-5">
        <h1 className="text-gold font-semibold text-lg mb-3">📷 Admin Login</h1>
        <input type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password"
          className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-base outline-none focus:border-gold" />
        <button disabled={busy} className="w-full mt-3.5 bg-gold text-black font-semibold rounded-lg py-2.5 disabled:opacity-50">{busy ? 'Ruko…' : 'Login'}</button>
      </form>
      {msg && <p className={`text-center text-sm mt-3 ${msg.err ? 'text-[#f99]' : 'text-[#9f9]'}`}>{msg.t}</p>}
    </div>
  );
}

function Password({ toast, fail }: { toast: (m: string, e?: boolean) => void; fail: (e: unknown) => void }) {
  const [o, setO] = useState({ current: '', next: '', again: '' });
  const f = (k: keyof typeof o, label: string) => (
    <div><label className="block text-xs text-[#999] mt-3 mb-1">{label}</label>
      <input type="password" autoComplete={k === 'current' ? 'current-password' : 'new-password'} value={o[k]} onChange={(e) => setO({ ...o, [k]: e.target.value })}
        className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-base outline-none focus:border-gold" /></div>
  );
  return (
    <Card title="Admin password badlo">
      {f('current', 'Purana password')}{f('next', 'Naya password (kam se kam 8)')}{f('again', 'Naya password dobara')}
      <Hint>Badalte hi baaki sab phone/laptop se logout ho jayega.</Hint>
      <div className="mt-3"><Btn onClick={async () => {
        if (o.next !== o.again) return toast('Dono naye password same nahi hain', true);
        if (o.next.length < 8) return toast('Kam se kam 8 characters', true);
        try { await api('/password', { method: 'POST', body: JSON.stringify({ current: o.current, next: o.next }) }); setO({ current: '', next: '', again: '' }); toast('Password badal gaya ✓'); }
        catch (e) { fail(e); }
      }}>🔑 Password badlo</Btn></div>
    </Card>
  );
}
