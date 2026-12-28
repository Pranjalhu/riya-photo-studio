import { LegalShell, legalMeta, ContactList } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';
import { safeUrl } from '@/lib/safe';

export const dynamic = 'force-static';
const PATH = '/contact-us';
export const generateMetadata = async () => legalMeta('Contact Us', 'Contact Riya Photo Studio for support with album purchases, payments and delivery.', PATH);

export default function Page() {
  const s = getSettings();
  const support = safeUrl(s.footer.supportUrl);
  return (
    <LegalShell title="Contact Us" path={PATH} summary="Album, payment ya delivery mein koi bhi problem ho to Telegram par message karein. Hum jaldi reply karte hain.">
      <p>Have a question about an album, a payment or delivery? We are happy to help.</p>
      <ContactList />
      <h2>Support hours</h2>
      <p>Every day, 10:00 AM to 9:00 PM (India time). Messages sent outside these hours are answered the next day. We usually reply within 24 hours.</p>
      <h2>Payment or delivery problem?</h2>
      <p>Please send your payment screenshot or transaction / UTR number with your message, so we can check it quickly. Read our <a href="/refund-policy">Refund &amp; Cancellation Policy</a> for details.</p>
      {support !== '#' && <p className="lgcta"><a className="jn rose" href={support} rel="nofollow noopener"><span className="jt"><span>Telegram par message karein</span></span></a></p>}
    </LegalShell>
  );
}
