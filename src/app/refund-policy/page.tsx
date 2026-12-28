import { LegalShell, legalMeta, ContactList } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-static';
const PATH = '/refund-policy';
export const generateMetadata = async () => legalMeta('Refund & Cancellation Policy', 'Refund and cancellation rules for Riya Photo Studio digital albums.', PATH);

export default function Page() {
  const s = getSettings();
  return (
    <LegalShell title="Refund & Cancellation Policy" path={PATH} summary={s.footer.refund || 'Ye digital product hai, isliye album milne ke baad refund nahi hota. Album nahi mila to hum album bhejenge ya poora refund karenge.'}>
      <p>Our albums are <b>digital products</b> that are delivered instantly through our Telegram bot. Please watch the free demo before you buy, so you know what you will get.</p>

      <h2>1. When you can get a refund</h2>
      <ul>
        <li><b>Album not delivered:</b> your payment was successful but the album or its access link did not reach you.</li>
        <li><b>Double payment:</b> you were charged two times for the same order.</li>
        <li><b>Wrong or broken album:</b> you received a different album than you paid for, or the files do not open, and we cannot fix it.</li>
      </ul>
      <p>In these cases we will first try to send you the correct album. If we cannot, we will give you a <b>full refund</b>.</p>

      <h2>2. When a refund is not possible</h2>
      <ul>
        <li>After the album has been delivered and opened, because digital content cannot be returned.</li>
        <li>If you changed your mind after buying, or bought the wrong plan by mistake after the album was delivered.</li>
        <li>If you broke our <a href="/terms-and-conditions">Terms &amp; Conditions</a>, for example by sharing or reselling the content.</li>
      </ul>

      <h2>3. How to ask for a refund</h2>
      <ol>
        <li>Message our Telegram support within <b>7 days</b> of your payment.</li>
        <li>Share your payment screenshot or transaction / UTR number, and the date and amount.</li>
        <li>We check the payment and reply, usually within 48 hours.</li>
      </ol>

      <h2>4. Refund time</h2>
      <p>Approved refunds are sent back to the same payment method (UPI, card or bank) that you used. The money usually reaches you within <b>5 to 7 working days</b> after approval, depending on your bank or payment gateway.</p>

      <h2>5. Cancellation</h2>
      <p>Each album is a one-time purchase with no subscription and no automatic renewal, so there is nothing to cancel later. An order can be cancelled only before the payment is completed. If money was deducted but the order failed, it is either refunded automatically by the payment gateway or by us, as explained above.</p>

      <h2>6. Contact</h2>
      <ContactList />
    </LegalShell>
  );
}
