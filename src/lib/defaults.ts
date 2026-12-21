import type { Settings } from './types';

const U = (id: string, w = 600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const WA = (t: string) => `https://wa.me/919999999999?text=${encodeURIComponent(t)}`;

// Default content — everything can be changed from the admin panel.
export const DEFAULTS: Settings = {
  theme: { rose: '#ff6996', peach: '#ffb07a', lilac: '#b98cff', background: '#0d0a10', card: '#171219', text: '#ffffff', muted: '#e9c3cf' },
  brand: {
    name: 'Riya Photo Studio',
    wordmark: 'RIYA',
    tagline: 'PHOTO STUDIO',
    monogram: 'R',
    logo: '',
    pageTitle: 'Riya Photo Studio | Wedding Albums, Photography & Reels',
    metaDescription: 'Trending wedding albums, couple albums, photography and cinematic reels by Riya Photo Studio.',
  },
  proof: {
    enabled: true,
    rating: '4.9',
    text: '5,000+ khush couples',
    avatars: [U('photo-1519689680058-324335c77eba', 120), U('photo-1519741497674-611481863552', 120), U('photo-1537633552985-df8429e8048b', 120), U('photo-1511285560929-80b456fea0bc', 120)],
  },
  top: {
    enabled: true,
    photos: [U('photo-1583939003579-730e3918a45a'), U('photo-1519741497674-611481863552', 500), U('photo-1511285560929-80b456fea0bc', 500)],
    label: '💍 Wedding Collection',
  },
  buttons: [
    { id: 'dm', enabled: true, label: 'DM Now', url: WA('Hello Riya Photo Studio'), icon: 'fas fa-paper-plane', style: 'rose' },
    { id: 'join', enabled: true, label: 'Join Now', url: WA('I want to join'), icon: 'fab fa-telegram', style: 'glass' },
    { id: 'offers', enabled: true, label: 'Get Offers', url: WA('Please share offers'), icon: 'fas fa-gift', style: 'glass' },
  ],
  collages: {
    enabled: true,
    showStories: false,
    title: 'Trending',
    titleEm: 'albums',
    countLabel: 'collections',
    linkLabel: 'View Demo',
    items: [
      { id: 'royal', title: 'Royal Wedding Album', category: 'Wedding', badge: '✨ Only ₹99', text: '', url: WA('Royal Wedding Album'), images: [U('photo-1606800052052-a08af7148866'), U('photo-1537633552985-df8429e8048b', 500), U('photo-1520854221256-17451cc331bf', 500)] },
      { id: 'couple', title: 'Couple Love Story', category: 'Couple', badge: '💞 Trending', text: '', url: WA('Couple Love Story Album'), images: [U('photo-1511285560929-80b456fea0bc'), U('photo-1519741497674-611481863552', 500), U('photo-1583939003579-730e3918a45a', 500)] },
      { id: 'family', title: 'Baby & Family Story', category: 'Family', badge: '', text: '', url: WA('Baby & Family Album'), images: [U('photo-1519689680058-324335c77eba'), U('photo-1511895426328-dc8714191300', 500), U('photo-1542038784456-1ea8e935640e', 500)] },
    ],
  },
  hero: {
    enabled: true,
    badge: '✨ PREMIUM STUDIO',
    title: 'Har pal ko banaiye',
    highlight: 'yaadgaar',
    text: 'Wedding albums, couple shoots, cinematic reels aur custom printing — sab kuch Riya Photo Studio mein.',
  },
  services: {
    enabled: true,
    title: 'Our Services',
    subtitle: 'Professional lighting, expert editing aur premium printing.',
    items: [
      { icon: 'fas fa-camera-retro', title: 'Photography', text: 'Wedding, Pre-Wedding, Portraits, Events & Studio Shoots.' },
      { icon: 'fas fa-video', title: 'Videography', text: '4K Cinematic Reels, Highlight Films & Traditional Coverage.' },
      { icon: 'fas fa-book-open', title: 'Album Designing', text: 'Collage Albums, Video Albums, Photo Albums & Desi Albums.' },
      { icon: 'fas fa-gift', title: 'Printing & Gifts', text: 'Instant Photo Printing, LED Frames, Mugs & Custom Gifts.' },
    ],
  },
  bottomCta: { enabled: true, title: 'Apni yaadein humein sonpiye', text: 'Abhi message karein ya is season ke offers paayein.' },
  footer: {
    address: 'Main Market Road, Your City, India',
    phone: '+91 99999 99999',
    privacy: 'Your contact details are used only to respond to your photography and album enquiries. We never sell or share your data with third parties.',
    terms: 'All studio bookings and custom album orders are confirmed upon mutual agreement of package details.',
    supportUrl: 'https://wa.me/919999999999',
    disclaimer: 'This site is not a part of the Meta™ website or Meta Platforms, Inc. Additionally, this site is NOT endorsed by Meta™ in any way.',
  },
};
