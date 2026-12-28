export type ButtonStyle = 'rose' | 'lilac' | 'glass';
export interface Btn { id: string; enabled: boolean; label: string; url: string; icon: string; style: ButtonStyle }
export interface Album { id: string; title: string; category: string; badge: string; text: string; url: string; images: string[] }
export interface Service { icon: string; title: string; text: string }
export interface Settings {
  theme: { rose: string; peach: string; lilac: string; background: string; card: string; text: string; muted: string };
  brand: { name: string; wordmark: string; tagline: string; monogram: string; logo: string; pageTitle: string; metaDescription: string };
  proof: { enabled: boolean; rating: string; text: string; avatars: string[] };
  top: { enabled: boolean; photos: string[]; label: string; slides: string[] };
  buttons: Btn[];
  collages: { enabled: boolean; showStories: boolean; title: string; titleEm: string; countLabel: string; linkLabel: string; items: Album[] };
  offer: { enabled: boolean; pill: string; kicker: string; price: string; suffix: string; text: string };
  hero: { enabled: boolean; badge: string; title: string; highlight: string; text: string };
  services: { enabled: boolean; title: string; subtitle: string; items: Service[] };
  bottomCta: { enabled: boolean; title: string; text: string };
  footer: { address: string; phone: string; email: string; privacy: string; terms: string; refund: string; supportUrl: string; disclaimer: string };
}
export interface DayStats { views: number; unique: number; clicks: Record<string, number> }
export interface Bucket { t: number; v: number; c: Record<string, number>; p: number }
export interface LiveSnapshot { now: number; live: number; active5: number; buckets: Bucket[]; recent: { id: string; t: number }[] }
