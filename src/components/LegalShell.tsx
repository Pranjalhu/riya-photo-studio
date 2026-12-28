import type { CSSProperties, ReactNode } from 'react';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { safeColor, safeUrl } from '@/lib/safe';

// Policy / info pages (Privacy, Terms, Refund, Contact, About, Disclaimer).
// Meta and payment gateways look for these as real pages linked from the site footer.
export const LEGAL_LINKS = [
  { href: '/about-us', label: 'About Us' },
  { href: '/contact-us', label: 'Contact Us' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/refund-policy', label: 'Refund & Cancellation' },
  { href: '/disclaimer', label: 'Disclaimer' },
] as const;

export const UPDATED = '28 December 2026';

export function legalMeta(title: string, description: string, path: string): Metadata {
  const s = getSettings();
  const site = process.env.SITE_URL || '';
  return {
    title: `${title} | ${s.brand.name}`,
    description,
    ...(site ? { metadataBase: new URL(site) } : {}),
    alternates: { canonical: path },
    robots: { index: true, follow: true },
  };
}

export function LegalFooterLinks({ current }: { current?: string }) {
  return (
    <nav className="fl lgl" aria-label="Policies">
      {LEGAL_LINKS.map((l) => (
        <a key={l.href} href={l.href} aria-current={current === l.href ? 'page' : undefined}>{l.label}</a>
      ))}
    </nav>
  );
}

export function LegalShell({ title, path, summary, children }: { title: string; path: string; summary?: ReactNode; children: ReactNode }) {
  const s = getSettings();
  const t = s.theme;
  const vars = {
    '--bg': safeColor(t.background, '#0d0a10'), '--card': safeColor(t.card, '#171219'), '--ro': safeColor(t.rose, '#ff6996'),
    '--pe': safeColor(t.peach, '#ffb07a'), '--li': safeColor(t.lilac, '#b98cff'), '--tx': safeColor(t.text, '#ffffff'), '--mu': safeColor(t.muted, '#e9c3cf'),
  } as CSSProperties;
  const support = safeUrl(s.footer.supportUrl);
  return (
    <div className="rp" style={vars}>
      <header className="lgh">
        <a href="/" className="lgb" aria-label={`${s.brand.name} home`}>
          <span className="lgm">{s.brand.monogram || s.brand.name.slice(0, 1)}</span>
          <span>{s.brand.name}</span>
        </a>
      </header>
      <main className="lg">
        <h1>{title}</h1>
        <p className="lgu">Last updated: {UPDATED}</p>
        {summary && <div className="lgs"><b>Saaf shabdon mein:</b> {summary}</div>}
        {children}
        <p className="lgback"><a href="/">← Home par wapas jaayein</a></p>
      </main>
      <footer>
        <p className="fname">{s.brand.name}</p>
        <LegalFooterLinks current={path} />
        {support !== '#' && <p><a href={support} rel="nofollow noopener">Telegram Support</a></p>}
        <p>&copy; {new Date().getFullYear()} {s.brand.name}. All Rights Reserved.</p>
        {s.footer.disclaimer && <p className="disc">{s.footer.disclaimer}</p>}
      </footer>
    </div>
  );
}

// Contact lines used on several pages (only what the admin has filled in)
export function ContactList() {
  const s = getSettings();
  const f = s.footer;
  const support = safeUrl(f.supportUrl);
  const tgName = support.match(/t\.me\/([A-Za-z0-9_]{4,64})/)?.[1];
  return (
    <ul>
      <li><b>Business name:</b> {s.brand.name}</li>
      {support !== '#' && <li><b>Telegram support:</b> <a href={support} rel="nofollow noopener">{tgName ? `@${tgName}` : support}</a></li>}
      {f.email && <li><b>Email:</b> <a href={`mailto:${f.email}`}>{f.email}</a></li>}
      {f.phone && <li><b>Phone:</b> <a href={`tel:${f.phone.replace(/[^+\d]/g, '')}`}>{f.phone}</a></li>}
      {f.address && <li><b>Address:</b> {f.address}</li>}
      <li><b>Website:</b> <a href="/">{(process.env.SITE_URL || 'https://riyaphotostudio.shop').replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></li>
    </ul>
  );
}
