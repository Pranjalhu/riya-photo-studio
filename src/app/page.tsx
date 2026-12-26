import type { Metadata, Viewport } from 'next';
import { PIXEL_SCRIPT } from '@/lib/pixel';
import { tgTarget } from '@/lib/tg';
import { SLIDER_SCRIPT } from '@/lib/slider';
import type { CSSProperties } from 'react';
import { getSettings } from '@/lib/settings';
import { safeUrl, safeColor } from '@/lib/safe';
import type { Btn, Settings } from '@/lib/types';
import { Icon } from '@/components/Icon';
import { Photo, smallUrl } from '@/components/Photo';

// Static page, rebuilt instantly whenever the admin saves (revalidatePath('/'))
export const dynamic = 'force-static';

const SITE = process.env.SITE_URL || '';
const abs = (u: string) => (u.startsWith('/') && SITE ? SITE.replace(/\/$/, '') + u : u);

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const og = s.brand.logo || s.top.photos[0];
  return {
    title: s.brand.pageTitle,
    description: s.brand.metaDescription,
    ...(SITE ? { metadataBase: new URL(SITE) } : {}),
    openGraph: { type: 'website', title: s.brand.pageTitle, description: s.brand.metaDescription, ...(og ? { images: [abs(safeUrl(og))] } : {}) },
  };
}
export async function generateViewport(): Promise<Viewport> {
  return { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: safeColor(getSettings().theme.background, '#0d0a10') };
}

// Visit counter + live ping (every 25 s while visible, stops after ~17 min)
const BEACON = "(function(){var s;try{s=sessionStorage.getItem('riya_sid');if(!s){s=Math.random().toString(36).slice(2,12);sessionStorage.setItem('riya_sid',s)}}catch(e){s=Math.random().toString(36).slice(2,12)}function p(u){try{navigator.sendBeacon?navigator.sendBeacon(u):fetch(u,{method:'POST',keepalive:true})}catch(e){}}p('/api/hit?s='+s);var n=0,t=setInterval(function(){if(document.visibilityState==='visible'){p('/api/ping?s='+s);if(++n>40)clearInterval(t)}},25000);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&n<=40)p('/api/ping?s='+s)})})();";

const d = (n: number) => ({ '--d': `${n}s` }) as CSSProperties;

function Buttons({ list, still }: { list: Btn[]; still?: boolean }) {
  return (
    <div className="btns">
      {list.filter((b) => b.enabled && b.id !== 'albums').map((b, i) => {
        const tg = b.icon === 'fab fa-telegram';
        const demo = !tg && b.id === 'demo';
        const title = tg ? 'Join Now' : demo ? 'Free Demo' : b.label;
        const sub = tg ? 'Telegram par kharidein' : demo ? 'Pehle dekh lo, phir kharido' : '';
        return (
          <a key={b.id} className={`jn jc ${b.style}${still ? ' nofu' : ''}`} href={`/go/${encodeURIComponent(b.id)}`} data-tg={tgTarget(b.url) || undefined} rel="nofollow noopener" style={d(0.45 + i * 0.08)} aria-label={b.label}>
            <span className="jt">{tg ? <b aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M21.5 3.5 2.8 10.8c-1.2.5-1.2 1.2 0 1.6l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.5-1.6zM9.4 14.6l9-5.7c.4-.3.8-.1.5.2l-7.6 6.9-.3 3.2-1.6-4.6z" /></svg></b> : b.icon && <b aria-hidden="true"><Icon name={b.icon} /></b>}<span>{title}</span></span>
            {sub && <em>{sub}</em>}
          </a>
        );
      })}
    </div>
  );
}

function Monogram({ s }: { s: Settings }) {
  return (
    <div className="mono" aria-hidden={!s.brand.logo}>
      <div className="mono-in">
        {s.brand.logo ? <Photo src={s.brand.logo} alt={s.brand.name} sizes="72px" w={240} priority /> : <span>{s.brand.monogram || s.brand.name.slice(0, 1)}</span>}
      </div>
    </div>
  );
}

const SPARKS = [[12, 18, 0], [86, 12, 1.2], [70, 42, 2.1], [8, 56, 0.6], [92, 64, 1.7], [24, 78, 2.6]];

export default function Page() {
  const s = getSettings();
  const t = s.theme;
  const photos = s.top.photos.filter(Boolean).slice(0, 3);
  const albums = s.collages.items;
  const stories = albums.filter((a) => a.category && a.images.some(Boolean));
  const avatars = s.proof.avatars.filter(Boolean).slice(0, 5);
  const vars = {
    '--bg': safeColor(t.background, '#0d0a10'), '--card': safeColor(t.card, '#171219'), '--ro': safeColor(t.rose, '#ff6996'),
    '--pe': safeColor(t.peach, '#ffb07a'), '--li': safeColor(t.lilac, '#b98cff'), '--tx': safeColor(t.text, '#ffffff'), '--mu': safeColor(t.muted, '#e9c3cf'),
  } as CSSProperties;
  const f = s.footer;
  const [main, left, right] = photos;
  const slides = main ? [main, ...s.top.slides].slice(0, 5) : [];

  return (
    <div className="rp" style={vars}>
      {s.top.enabled && (
        <header className="top">
          <div className="mesh" aria-hidden="true"><i className="m1" /><i className="m2" /><i className="m3" /></div>
          <div className="grain" aria-hidden="true" />
          <div className="sparks" aria-hidden="true">{SPARKS.map(([x, y, dl], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${dl}s` }} />)}</div>
          <div className="wrap">
            <div className="brand bar fu">
              <Monogram s={s} />
              <div className="bn">
                <h1 aria-label={s.brand.name}>{s.brand.wordmark || s.brand.name}</h1>
                {s.brand.tagline && <p>{s.brand.tagline}</p>}
              </div>
            </div>
            {s.offer.enabled && s.offer.price && (
              <a className="offer fu" href="/go/buy" rel="nofollow noopener" style={d(0.08)} aria-label={`${s.offer.kicker} ${s.offer.price} ${s.offer.suffix}`}>
                {s.offer.pill && <span className="opill">{s.offer.pill}</span>}
                {s.offer.kicker && <span className="okick">{s.offer.kicker}</span>}
                <span className="oprice"><b>{s.offer.price}</b>{s.offer.suffix && <em>{s.offer.suffix}</em>}</span>
                {s.offer.text && <span className="otext">{s.offer.text}</span>}
              </a>
            )}
            {s.proof.enabled && (s.proof.rating || s.proof.text) && (
              <div className="proof fu" style={d(0.1)}>
                {avatars.length > 0 && <span className="avs" aria-hidden="true">{avatars.map((a, i) => <img key={i} src={smallUrl(a)} alt="" loading="lazy" decoding="async" />)}</span>}
                <span>{s.proof.rating && <b>★ {s.proof.rating}</b>}{s.proof.rating && s.proof.text && ' • '}{s.proof.text}</span>
              </div>
            )}
            {main && (
              <div className={`stack n${photos.length}${slides.length > 1 ? ' has-sld' : ''}`} aria-label={s.top.label || 'Photos'}>
                {left && <div className="c c1"><Photo src={left} alt={`${s.brand.name} photo 2`} sizes="(max-width:520px) 44vw, 200px" priority /></div>}
                {right && <div className="c c2"><Photo src={right} alt={`${s.brand.name} photo 3`} sizes="(max-width:520px) 44vw, 200px" priority /></div>}
                {slides.length > 1 ? (
                  <div className="c c0 sld" id="sld" aria-roledescription="carousel" aria-label="Photos">
                    {slides.map((p, k) => (
                      <div key={k} className={`sl${k === 0 ? ' on' : ' nx'}`} aria-hidden={k !== 0}>
                        <Photo src={p} alt={`${s.brand.name} photo ${k + 1}`} sizes="(max-width:520px) 56vw, 220px" w={720} priority={k === 0} eager={k > 0} />
                      </div>
                    ))}
                    <div className="pbs" aria-hidden="true">{slides.map((_, k) => <i key={k} className={k === 0 ? 'run' : ''}><b /></i>)}</div>
                    <span className="cnt" aria-live="polite"><span id="sldn">1</span> / {slides.length}</span>
                    <button type="button" className="ar l" aria-label="Pichhli photo">‹</button>
                    <button type="button" className="ar r" aria-label="Agli photo">›</button>
                    {s.top.label && <span className="chip">{s.top.label}</span>}
                  </div>
                ) : (
                  <div className="c c0">
                    <Photo src={main} alt={`${s.brand.name} photo 1`} sizes="(max-width:520px) 56vw, 220px" w={720} priority />
                    {s.top.label && <span className="chip">{s.top.label}</span>}
                  </div>
                )}
                {slides.length > 1 && (
                  <div className="sldt" id="sldt">
                    {slides.map((p, k) => <button type="button" key={k} className={k === 0 ? 'on' : ''} aria-label={`Photo ${k + 1} dekhein`}><img src={smallUrl(p)} alt="" decoding="async" /></button>)}
                  </div>
                )}
              </div>
            )}
            {slides.length > 1 && <script dangerouslySetInnerHTML={{ __html: SLIDER_SCRIPT }} />}
            <nav aria-label="Contact">
            <a className="shint" id="shint" href="#albums" aria-label="Neeche albums dekhein">
              <svg viewBox="0 0 32 42" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <defs><linearGradient id="shg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe1d0" /><stop offset="1" stopColor="#ff7aa8" /></linearGradient></defs>
                <path className="a1" stroke="url(#shg)" d="M7 6l9 9 9-9" /><path className="a2" stroke="url(#shg)" d="M7 16l9 9 9-9" /><path className="a3" stroke="url(#shg)" d="M7 26l9 9 9-9" />
              </svg>
            </a>
              <Buttons list={s.buttons} />
            </nav>
          </div>
        </header>
      )}
      <script dangerouslySetInnerHTML={{ __html: "(function(){var h=document.getElementById('shint'),d=document.documentElement;if(!h)return;try{if('scrollRestoration' in history)history.scrollRestoration='manual';if(!location.hash)window.scrollTo(0,0)}catch(e){}var done=false;function hide(){if(done)return;done=true;h.classList.remove('on');d.classList.remove('rp-nudge')}window.addEventListener('scroll',function(){if(window.scrollY>40)hide()},{passive:true});setTimeout(function(){if(done||window.scrollY>40)return;h.classList.add('on');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('rp-nudge');setTimeout(function(){d.classList.remove('rp-nudge')},3300)}},1000)})()" }} />
      <main id="albums">
        {s.collages.enabled && albums.length > 0 && (
          <section className="sec">
            <div className="row">
              <h2>{s.collages.title} {s.collages.titleEm && <em>{s.collages.titleEm}</em>}</h2>
              {s.collages.countLabel && <span>{albums.length} {s.collages.countLabel}</span>}
            </div>
            {s.collages.showStories && stories.length > 0 && (
              <div className="stories">
                {stories.map((a) => (
                  <a key={a.id} className="st" href={`#a-${a.id}`}>
                    <span><Photo src={a.images.find(Boolean)!} alt={a.category} sizes="66px" w={240} /></span>
                    <em>{a.category}</em>
                  </a>
                ))}
              </div>
            )}
            <div className="agrid">
              {albums.map((c, n) => {
                const pics = c.images.filter(Boolean).slice(0, 3);
                const href = safeUrl(c.url) !== '#' ? `/album/${encodeURIComponent(c.id)}` : '';
                const inner = (
                  <>
                    <div className={`ag n${pics.length}`}>
                      {pics.map((im, k) => <div className="cf" key={k}><Photo src={im} alt={c.title} sizes={k === 0 ? '(max-width:640px) 60vw, 280px' : '(max-width:640px) 36vw, 180px'} /></div>)}
                      {c.badge && <span className="abadge">{c.badge}</span>}
                    </div>
                    <div className="afoot">
                      <div className="at"><b>{c.title}</b>{c.text && <small>{c.text}</small>}</div>
                      {href && <span className="go"><i><Icon name="fas fa-gift" /></i><span>{s.collages.linkLabel}</span><em aria-hidden="true">→</em></span>}
                    </div>
                  </>
                );
                return href
                  ? <a key={c.id} id={`a-${c.id}`} className="acard" href={href} data-tg={tgTarget(c.url) || undefined} rel="nofollow noopener" aria-label={`${c.title} — ${s.collages.linkLabel}`} style={d(n * 0.08)}>{inner}</a>
                  : <div key={c.id} id={`a-${c.id}`} className="acard" style={d(n * 0.08)}>{inner}</div>;
              })}
            </div>
          </section>
        )}
        {s.hero.enabled && (
          <section className="sec">
            <div className="glass intro">
              {s.hero.badge && <span className="pill">{s.hero.badge}</span>}
              <h3>{s.hero.title} <em>{s.hero.highlight}</em></h3>
              {s.hero.text && <p>{s.hero.text}</p>}
            </div>
          </section>
        )}
        {s.services.enabled && s.services.items.length > 0 && (
          <section className="sec">
            <div className="sh"><h2>{s.services.title}</h2>{s.services.subtitle && <p>{s.services.subtitle}</p>}</div>
            <div className="sgrid">
              {s.services.items.map((x, i) => <div className="glass svc" key={i}><i className="si"><Icon name={x.icon} /></i><h4>{x.title}</h4><p>{x.text}</p></div>)}
            </div>
          </section>
        )}
        {s.bottomCta.enabled && (
          <section className="sec">
            <div className="glass cta"><h3>{s.bottomCta.title}</h3>{s.bottomCta.text && <p>{s.bottomCta.text}</p>}<Buttons list={s.buttons} still /></div>
          </section>
        )}
      </main>
      <footer id="contact">
        <p className="fname">{s.brand.name}</p>
        {(f.address || f.phone) && <p>{f.address}{f.address && f.phone && ' | '}{f.phone && <a href={`tel:${f.phone.replace(/[^+\d]/g, '')}`}>{f.phone}</a>}</p>}
        <div className="fl">
          <details><summary>Privacy Policy</summary>{f.privacy && <p>{f.privacy}</p>}<p>Is website par Meta Pixel (Facebook) ka use hota hai, taaki hum apne ads ka asar maap sakein aur sahi logon ko ad dikha sakein. Ye aapke browser se page visit aur button click jaisi jaankari Meta ko bhejta hai. Meta ise apni Privacy Policy ke hisaab se use karta hai. Aap apni Facebook ad settings mein ad preferences badal sakte hain.</p><p>Jab aap hamare Telegram bot se kharidari karte hain, to us kharidari ki rakam aur samay (bina naam, phone ya plan ke naam ke) Meta ko bheja jaata hai, taaki hum dekh sakein ki kaunsa ad kaam kar raha hai.</p></details>
          {f.terms && <details><summary>Terms of Service</summary><p>{f.terms}</p></details>}
          {f.refund && <details><summary>Refund Policy</summary><p>{f.refund}</p></details>}
          {safeUrl(f.supportUrl) !== '#' && <a href={safeUrl(f.supportUrl)} rel="nofollow noopener">Contact Support</a>}
        </div>
        <p>&copy; {new Date().getFullYear()} {s.brand.name}. All Rights Reserved.</p>
        {f.disclaimer && <p className="disc">{f.disclaimer}</p>}
      </footer>
      <script dangerouslySetInnerHTML={{ __html: BEACON }} />
      <script dangerouslySetInnerHTML={{ __html: PIXEL_SCRIPT }} />
    </div>
  );
}
