import { LegalShell, legalMeta, ContactList } from '@/components/LegalShell';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-static';
const PATH = '/privacy-policy';
export const generateMetadata = async () => legalMeta('Privacy Policy', 'How Riya Photo Studio collects, uses and protects your information, including Meta Pixel and Telegram purchase data.', PATH);

export default function Page() {
  const s = getSettings();
  const n = s.brand.name;
  return (
    <LegalShell title="Privacy Policy" path={PATH} summary={s.footer.privacy || 'Hum sirf utni jaankari lete hain jitni album dene, support aur apne ads maapne ke liye zaroori hai. Hum aapka data bechte nahi hain.'}>
      <p>This Privacy Policy explains how {n} (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) collects, uses and protects information when you visit this website or buy an album through our Telegram bot. By using this website you agree to this policy.</p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><b>Website visit data:</b> pages you open, buttons you tap, the time of the visit, your browser and device type, and your IP address. This is collected automatically when the page loads.</li>
        <li><b>Ad click data:</b> if you arrive from a Facebook or Instagram ad, the ad click ID (fbclid / fbc) and the Meta browser ID (fbp) stored in your browser.</li>
        <li><b>Telegram data:</b> when you start our Telegram bot, Telegram shares your Telegram user ID, name and username with the bot. We use these only to deliver your album and to give support.</li>
        <li><b>Payment data:</b> the amount, time and status of your payment. Payments are processed by a third-party payment gateway. We do <b>not</b> receive or store your card number, UPI PIN, bank password or CVV.</li>
      </ul>
      <p>We do not ask for, and do not knowingly collect, sensitive personal data such as health, religion or government ID numbers.</p>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To deliver the album you bought and to give you access to it.</li>
        <li>To answer your support messages and solve payment or delivery problems.</li>
        <li>To count visits and see which pages and buttons are used, so we can improve the website.</li>
        <li>To measure our Facebook and Instagram ads and show them to people who are more likely to be interested.</li>
        <li>To prevent fraud, spam and misuse of the website or bot.</li>
      </ul>

      <h2>3. Meta Pixel and Conversions API</h2>
      <p>This website uses the <b>Meta Pixel</b>, a tool from Meta Platforms, Inc. (Facebook / Instagram). It sends information such as page views and button taps from your browser to Meta. When you buy an album through our Telegram bot, our server also sends a purchase event to Meta through the <b>Meta Conversions API</b>. This event contains the purchase amount and time, your IP address and browser details from your website visit, the ad click and browser IDs, and a one-way scrambled (hashed) form of your Telegram user ID. It does <b>not</b> contain your name, phone number, username or the name of the plan you bought.</p>
      <p>Meta may use this information as described in the <a href="https://www.facebook.com/privacy/policy/" rel="noopener nofollow" target="_blank">Meta Privacy Policy</a>. You can control the ads you see in your <a href="https://www.facebook.com/adpreferences/" rel="noopener nofollow" target="_blank">Facebook Ad Preferences</a>, and you can block cookies in your browser settings.</p>

      <h2>4. Cookies and browser storage</h2>
      <p>We and Meta use small files in your browser (cookies, session storage and local storage) to remember your visit, to link an ad click to a purchase and to count unique visitors. Examples are the Meta cookies <b>_fbp</b> and <b>_fbc</b> and our own visit code. You can delete or block these in your browser settings; the website will still work, but ad measurement may not.</p>

      <h2>5. Sharing of information</h2>
      <p>We do <b>not</b> sell or rent your personal information. We share information only with:</p>
      <ul>
        <li><b>Meta Platforms, Inc.</b> — for ad measurement, as explained above.</li>
        <li><b>Telegram</b> — the bot runs on Telegram, so your messages with the bot pass through Telegram.</li>
        <li><b>Payment gateway</b> — to process your payment.</li>
        <li><b>Hosting provider</b> — our server stores the website data.</li>
        <li><b>Law enforcement or government authorities</b> — only when required by law.</li>
      </ul>

      <h2>6. How long we keep data</h2>
      <p>Ad click details saved for purchase tracking are deleted automatically after about 95 days. Visit counts are kept as totals. Purchase records are kept as long as needed for delivery, support, accounting and legal requirements.</p>

      <h2>7. Security</h2>
      <p>The website uses HTTPS (SSL) encryption. Tracking keys are kept only on our server, and access to the admin panel is protected by a password. No method of storage or transfer on the internet is 100% secure, but we take reasonable steps to protect your information.</p>

      <h2>8. Your choices and rights</h2>
      <ul>
        <li>You can ask us what information we hold about you, or ask us to correct or delete it, by messaging our support.</li>
        <li>You can stop using the bot at any time by blocking it in Telegram.</li>
        <li>You can block cookies or use your browser&apos;s private mode.</li>
      </ul>

      <h2>9. Age</h2>
      <p>This website and our albums are meant only for people who are <b>18 years or older</b>. We do not knowingly collect information from anyone under 18.</p>

      <h2>10. Changes to this policy</h2>
      <p>We may update this policy from time to time. The new version will be posted on this page with a new &quot;Last updated&quot; date.</p>

      <h2>11. Contact / Grievance</h2>
      <p>For any privacy question, request or complaint, contact us:</p>
      <ContactList />
      <p>We try to reply within 48 hours and to resolve complaints within 15 days.</p>
    </LegalShell>
  );
}
