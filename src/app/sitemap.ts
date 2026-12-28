import type { MetadataRoute } from 'next';
import { LEGAL_LINKS } from '@/components/LegalShell';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = (process.env.SITE_URL || 'https://riyaphotostudio.shop').replace(/\/$/, '');
  return [
    { url: `${site}/`, changeFrequency: 'daily', priority: 1 },
    ...LEGAL_LINKS.map((l) => ({ url: `${site}${l.href}`, changeFrequency: 'monthly' as const, priority: 0.3 })),
  ];
}
