import type { Settings } from './types';

const BOT = 'https://t.me/Premium_members_ship_bot';
const DEMO = 'https://t.me/Premium_members_ship_bot?start=demo';
const U = (id: string, w = 600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// Default content — everything can be changed from the admin panel.
export const DEFAULTS: Settings = {
  theme: { rose: '#ff6996', peach: '#ffb07a', lilac: '#b98cff', background: '#0d0a10', card: '#171219', text: '#ffffff', muted: '#e9c3cf' },
  brand: {
    name: 'Riya Photo Studio',
    wordmark: 'RIYA',
    tagline: 'PHOTO STUDIO',
    monogram: 'R',
    logo: '',
    pageTitle: 'Riya Photo Studio | Photo & Reel Clip Albums',
    metaDescription: 'Photos aur short clips ke albums, apni reels edit karne ke liye. Telegram par kharidein, lifetime access.',
  },
  proof: {
    enabled: false,
    rating: '',
    text: '',
    avatars: [U('photo-1519689680058-324335c77eba', 120), U('photo-1519741497674-611481863552', 120), U('photo-1537633552985-df8429e8048b', 120), U('photo-1511285560929-80b456fea0bc', 120)],
  },
  top: {
    enabled: true,
    photos: [U('photo-1583939003579-730e3918a45a'), U('photo-1519741497674-611481863552', 500), U('photo-1511285560929-80b456fea0bc', 500)],
    label: '📸 Photo & Clip Albums',
  },
  buttons: [
    { id: 'buy', enabled: true, label: 'Telegram par kharidein', url: BOT, icon: 'fab fa-telegram', style: 'rose' },
    { id: 'demo', enabled: true, label: '🎁 Free Demos dekhein', url: DEMO, icon: 'fas fa-gift', style: 'lilac' },
    { id: 'albums', enabled: true, label: '📸 Saare Albums dekhein', url: BOT, icon: 'fas fa-camera-retro', style: 'glass' },
  ],
  collages: {
    enabled: true,
    showStories: false,
    title: 'Our',
    titleEm: 'albums',
    countLabel: 'albums',
    linkLabel: 'Free Demo',
    items: [
      { id: 'instagram', title: 'Instagram Albums', category: 'Instagram', badge: '', text: 'Photos + short clips, Instagram reels edit karne ke liye. Lifetime access.', url: DEMO, images: [U('photo-1606800052052-a08af7148866'), U('photo-1537633552985-df8429e8048b', 500), U('photo-1520854221256-17451cc331bf', 500)] },
      { id: 'viral', title: 'Viral Albums', category: 'Viral', badge: '', text: 'Trending style ke photos aur clips, apni reels ke liye. Lifetime access.', url: DEMO, images: [U('photo-1511285560929-80b456fea0bc'), U('photo-1519741497674-611481863552', 500), U('photo-1583939003579-730e3918a45a', 500)] },
      { id: 'latest', title: 'Latest Albums', category: 'Latest', badge: '', text: 'Naye shoot ke photos aur clips. Lifetime access.', url: DEMO, images: [U('photo-1519689680058-324335c77eba'), U('photo-1511895426328-dc8714191300', 500), U('photo-1542038784456-1ea8e935640e', 500)] },
    ],
  },
  offer: {
    enabled: true,
    pill: '🔥 OFFER',
    kicker: 'Saare plans sirf',
    price: '₹9',
    suffix: 'se shuru',
    text: 'Lifetime access • Ek baar payment • Telegram par album turant',
  },
  hero: {
    enabled: true,
    badge: '✨ PHOTOS & CLIPS',
    title: 'Apni reels ko banaiye',
    highlight: 'khaas',
    text: 'Hamare shoot kiye hue photos aur short clips ke albums. Inhe apni reels edit karne mein use karein. Har album ek baar kharido, lifetime access. Plans ₹9 se ₹199 tak, saare plans aur prices Telegram bot mein.',
  },
  services: {
    enabled: true,
    title: 'Album mein kya milta hai',
    subtitle: 'Ek baar payment, lifetime access.',
    items: [
      { icon: 'fas fa-camera-retro', title: 'Photos', text: 'Hamare shoot ki HD photos.' },
      { icon: 'fas fa-video', title: 'Short Clips', text: 'Chhote clips, reels edit karne ke liye ready.' },
      { icon: 'fas fa-paper-plane', title: 'Telegram par delivery', text: 'Payment ke baad bot album bhej deta hai.' },
      { icon: 'fas fa-star', title: 'Lifetime access', text: 'Ek baar kharido, hamesha ke liye aapka.' },
    ],
  },
  bottomCta: { enabled: true, title: 'Albums Telegram par paayein', text: 'Bot mein saare plans aur prices hain. Payment ke baad album wahi bhej deta hai.' },
  footer: {
    address: '',
    phone: '',
    privacy: 'Hum aapka Telegram username sirf album dene aur support ke liye use karte hain. Aapka data kisi ko bechte ya share nahi karte.',
    terms: 'Album kharidne par aap uske photos aur clips apni reels aur social media posts mein use kar sakte hain. Clips ko dobara bechna ya unka album bana kar aage bechna allowed nahi hai.',
    refund: 'Ye digital product hai, isliye album milne ke baad refund nahi hota. Agar payment ke baad album nahi mila, to Telegram par support ko message karein: hum album bhej denge ya poora refund karenge.',
    supportUrl: BOT,
    disclaimer: 'This site is not a part of the Meta™ website or Meta Platforms, Inc. Additionally, this site is NOT endorsed by Meta™ in any way.',
  },
};
