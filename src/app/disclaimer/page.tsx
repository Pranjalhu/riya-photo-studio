import { LegalShell, legalMeta } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-static';
const PATH = '/disclaimer';
export const generateMetadata = async () => legalMeta('Disclaimer', 'Disclaimer for Riya Photo Studio website and albums.', PATH);

export default function Page() {
  const s = getSettings();
  const n = s.brand.name;
  return (
    <LegalShell title="Disclaimer" path={PATH} summary="Ye website Meta (Facebook / Instagram) ya Telegram ka hissa nahi hai. Hum views ya earnings ki koi guarantee nahi dete.">
      <h2>Not affiliated with Meta or Telegram</h2>
      <p>{s.footer.disclaimer || 'This site is not a part of the Meta™ website or Meta Platforms, Inc. Additionally, this site is NOT endorsed by Meta™ in any way.'} FACEBOOK™ and INSTAGRAM™ are trademarks of Meta Platforms, Inc. This website is also not part of, or endorsed by, Telegram.</p>
      <h2>No guarantee of results</h2>
      <p>Our albums are material for editing your own content. We do not promise or guarantee any number of views, followers, likes, sales or earnings from using them. Results depend on how you use the content and on each platform&apos;s own rules.</p>
      <h2>Photos on this website</h2>
      <p>Photos shown on this website are samples from our albums. The exact photos and clips in each album may differ from the samples shown here. Please watch the free demo in our Telegram bot before buying.</p>
      <h2>Your responsibility</h2>
      <p>You are responsible for following the rules of Instagram, Facebook, YouTube or any other platform where you post content made with our albums.</p>
      <h2>Adults only</h2>
      <p>This website and {n} albums are only for people aged 18 years or older.</p>
    </LegalShell>
  );
}
