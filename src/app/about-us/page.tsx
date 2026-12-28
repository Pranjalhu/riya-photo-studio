import { LegalShell, legalMeta } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-static';
const PATH = '/about-us';
export const generateMetadata = async () => legalMeta('About Us', 'About Riya Photo Studio — photo and short clip albums for editing your reels.', PATH);

export default function Page() {
  const n = getSettings().brand.name;
  return (
    <LegalShell title="About Us" path={PATH} summary="Hum khud photos aur short clips shoot karte hain, aur unke albums bechte hain taaki aap apni reels edit kar sakein.">
      <p>{n} is an Indian online studio. We shoot our own photos and short video clips and sell them as ready-to-use <b>digital albums</b>. Creators use these albums as material for editing their own Instagram reels, short videos and social media posts.</p>
      <h2>How it works</h2>
      <ol>
        <li>Look at our albums on this website and watch the free demo in our Telegram bot.</li>
        <li>Choose a plan in the bot. All plans and prices are shown there before you pay.</li>
        <li>Pay once through a secure payment gateway.</li>
        <li>The bot sends your album in Telegram, usually within a few minutes.</li>
      </ol>
      <h2>Why people choose us</h2>
      <ul>
        <li>Our own shoots, in HD.</li>
        <li>One-time payment with lifetime access to the album you bought.</li>
        <li>Free demo before you buy.</li>
        <li>Quick delivery and support on Telegram.</li>
      </ul>
      <p>Read our <a href="/terms-and-conditions">Terms &amp; Conditions</a>, <a href="/privacy-policy">Privacy Policy</a> and <a href="/refund-policy">Refund Policy</a>, or <a href="/contact-us">contact us</a> with any question.</p>
    </LegalShell>
  );
}
