import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const site = (process.env.SITE_URL || 'https://riyaphotostudio.shop').replace(/\/$/, '');
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/go/', '/album/'] }, sitemap: `${site}/sitemap.xml` };
}
