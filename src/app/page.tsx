import type { Metadata, Viewport } from 'next';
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
      {list.filter((b) => b.enabled).map((b, i) => (
        <a key={b.id} className={`xb ${b.icon === 'fab fa-telegram' ? 'tg' : b.style}${still ? ' nofu' : ''}`} href={`/go/${encodeURIComponent(b.id)}`} rel="nofollow noopener" style={d(0.45 + i * 0.08)}>
          <span>{b.label}</span>
          {b.icon && <i><Icon name={b.icon} /></i>}
        </a>
      ))}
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
  const buyBtn = s.buttons.find((b) => b.enabled && b.id === 'buy') || s.buttons.find((b) => b.enabled);
  const demoBtn = s.buttons.find((b) => b.enabled && b.id === 'demo' && b !== buyBtn);

  return (
    <div className="rp" style={vars}>
      {s.top.enabled && (
        <header className="top">
          <div className="mesh" aria-hidden="true"><i className="m1" /><i className="m2" /><i className="m3" /></div>
          <div className="grain" aria-hidden="true" />
          <div className="sparks" aria-hidden="true">{SPARKS.map(([x, y, dl], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${dl}s` }} />)}</div>
          <div className="wrap">
            <div className="brand fu">
              <Monogram s={s} />
              <h1 aria-label={s.brand.name}>{s.brand.wordmark || s.brand.name}</h1>
              {s.brand.tagline && <p>{s.brand.tagline}</p>}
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
            <nav aria-label="Contact"><Buttons list={s.buttons} /></nav>
            {main && (
              <div className={`stack n${photos.length}`} aria-label={s.top.label || 'Photos'}>
                {left && <div className="c c1"><Photo src={left} alt={`${s.brand.name} photo 2`} sizes="(max-width:520px) 44vw, 200px" priority /></div>}
                {right && <div className="c c2"><Photo src={right} alt={`${s.brand.name} photo 3`} sizes="(max-width:520px) 44vw, 200px" priority /></div>}
                <div className="c c0">
                  <Photo src={main} alt={`${s.brand.name} photo 1`} sizes="(max-width:520px) 56vw, 220px" w={720} priority />
                  {s.top.label && <span className="chip">{s.top.label}</span>}
                </div>
              </div>
            )}
          </div>
        </header>
      )}
      <main>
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
                  ? <a key={c.id} id={`a-${c.id}`} className="acard" href={href} rel="nofollow noopener" aria-label={`${c.title} — ${s.collages.linkLabel}`} style={d(n * 0.08)}>{inner}</a>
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
          {f.privacy && <details><summary>Privacy Policy</summary><p>{f.privacy}</p></details>}
          {f.terms && <details><summary>Terms of Service</summary><p>{f.terms}</p></details>}
          {f.refund && <details><summary>Refund Policy</summary><p>{f.refund}</p></details>}
          {safeUrl(f.supportUrl) !== '#' && <a href={safeUrl(f.supportUrl)} rel="nofollow noopener">Contact Support</a>}
        </div>
        <p>&copy; {new Date().getFullYear()} {s.brand.name}. All Rights Reserved.</p>
        {f.disclaimer && <p className="disc">{f.disclaimer}</p>}
      </footer>
      {buyBtn && (
        <>
          <div className="sbsp" aria-hidden="true" />
          <div className="sbar" id="sbar">
            <a className={`b1${buyBtn.icon === 'fab fa-telegram' ? ' tg' : ''}`} href={`/go/${encodeURIComponent(buyBtn.id)}`} rel="nofollow noopener">{buyBtn.icon && <i><Icon name={buyBtn.icon} /></i>}<span>{buyBtn.label}</span></a>
            {demoBtn && <a className="b2" href={`/go/${encodeURIComponent(demoBtn.id)}`} rel="nofollow noopener"><Icon name="fas fa-gift" /><span>Demo</span></a>}
          </div>
          <script dangerouslySetInnerHTML={{ __html: "(function(){var b=document.getElementById('sbar'),n=document.querySelector('nav[aria-label=Contact]');if(!b)return;if(!n||!('IntersectionObserver' in window)){b.classList.add('on');return}new IntersectionObserver(function(e){b.classList.toggle('on',!e[0].isIntersecting)}).observe(n)})()" }} />
        </>
      )}
      <script dangerouslySetInnerHTML={{ __html: BEACON }} />
    </div>
  );
}
