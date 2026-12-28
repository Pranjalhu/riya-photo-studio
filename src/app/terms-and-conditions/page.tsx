import { LegalShell, legalMeta, ContactList } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-static';
const PATH = '/terms-and-conditions';
export const generateMetadata = async () => legalMeta('Terms & Conditions', 'Terms for buying and using Riya Photo Studio photo and clip albums.', PATH);

export default function Page() {
  const s = getSettings();
  const n = s.brand.name;
  return (
    <LegalShell title="Terms & Conditions" path={PATH} summary={s.footer.terms || 'Album ke photos aur clips aap apni reels mein use kar sakte hain. Unhe dobara bechna allowed nahi hai.'}>
      <p>These Terms &amp; Conditions (&quot;Terms&quot;) apply when you visit this website or buy an album from {n} (&quot;we&quot;, &quot;us&quot;). By using the website or buying an album you agree to these Terms. If you do not agree, please do not use the website.</p>

      <h2>1. What we sell</h2>
      <p>We sell <b>digital albums</b> of photos and short video clips shot by us. Albums are meant to be used as material for editing your own reels and social media posts. Albums are delivered digitally through our Telegram bot. No physical product is shipped.</p>

      <h2>2. Eligibility</h2>
      <p>You must be <b>18 years or older</b> to use this website and to buy an album. By buying, you confirm that you are 18 or older.</p>

      <h2>3. Prices and payment</h2>
      <ul>
        <li>All prices are in Indian Rupees (INR). The current plans and prices are shown inside our Telegram bot before you pay.</li>
        <li>Payment is a one-time payment unless clearly stated otherwise in the bot. There is no automatic renewal.</li>
        <li>Payments are processed by a third-party payment gateway. We do not see or store your card, UPI or bank details.</li>
        <li>We may change prices or plans at any time. A change does not affect albums you have already bought.</li>
      </ul>

      <h2>4. Delivery and access</h2>
      <ul>
        <li>After a successful payment, the bot sends the album or its access link in your Telegram chat, usually within a few minutes.</li>
        <li>&quot;Lifetime access&quot; means you can keep using the album you bought for as long as we run this service and Telegram allows the content to stay available.</li>
        <li>If you do not receive your album, see our <a href="/refund-policy">Refund &amp; Cancellation Policy</a>.</li>
      </ul>

      <h2>5. Licence — how you may use the content</h2>
      <p>When you buy an album we give you a personal, non-exclusive, non-transferable licence to use its photos and clips:</p>
      <ul>
        <li><b>Allowed:</b> using the photos and clips in your own reels, short videos and social media posts.</li>
        <li><b>Not allowed:</b> reselling, sharing, uploading or giving the album files to others; making your own album or pack from our content and selling it; claiming the content as your own shoot; using it in any illegal, hateful, misleading or adult content; or using it to impersonate or defame any person.</li>
      </ul>
      <p>All rights in the content stay with {n}. We may stop your access, without a refund, if you break these rules.</p>

      <h2>6. Free demo</h2>
      <p>The free demo lets you see sample content before you pay. The demo is only for preview; it may not be downloaded for reuse or shared.</p>

      <h2>7. Acceptable use</h2>
      <p>You agree not to misuse the website or bot, for example by trying to hack it, sending spam, using fake payment proofs or harming other users.</p>

      <h2>8. Third-party services</h2>
      <p>The bot runs on Telegram and payments run through a payment gateway. Their own terms and privacy policies also apply. We are not responsible for outages or changes on Telegram, payment gateways or Meta (Facebook / Instagram).</p>

      <h2>9. Disclaimer and limitation of liability</h2>
      <p>The website and albums are provided &quot;as is&quot;. We do not promise any number of views, followers, likes or earnings from using our content. To the extent allowed by law, our total liability for any claim is limited to the amount you paid for the album related to that claim.</p>

      <h2>10. Governing law</h2>
      <p>These Terms are governed by the laws of India. Any dispute will be handled by the courts of India.</p>

      <h2>11. Changes</h2>
      <p>We may update these Terms from time to time. The updated Terms will be posted on this page with a new &quot;Last updated&quot; date.</p>

      <h2>12. Contact</h2>
      <ContactList />
    </LegalShell>
  );
}
