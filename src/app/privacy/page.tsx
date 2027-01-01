import {
  ContactLink,
  LegalPage,
  LegalSection,
  legalLinkClass,
} from '@/components/legal-page';
import { buildPageMetadata } from '@/lib/page-metadata';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description:
    'What Prompt2App sends to its AI provider, what stays in your browser, which services are involved, and how to contact us about your data.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <LegalSection heading="1. Information We Process">
        <p>
          Prompt2App has no accounts and no database. When you generate or
          refine an app, your prompt and, for follow-up edits, the current HTML
          of that app are sent through our server to Groq, which runs the AI
          models. If you use voice input, your recording is sent to Groq the
          same way to turn it into text. Our server passes this content on and
          does not store it.
        </p>
        <p>
          A prompt submitted on the home page is passed to the Studio in the
          page address, so it can appear in hosting request logs and in your
          browser history. Please do not put passwords or other secrets into
          prompts.
        </p>
      </LegalSection>

      <LegalSection heading="2. Hosting & Third-Party Services">
        <p>
          The site is hosted on Vercel, which may process technical data such as
          IP address, user agent and request time. We also keep your IP address
          in server memory for a short time to limit how many requests one
          client can send. Groq handles prompts, code and audio under its own{' '}
          <a
            href="https://groq.com/privacy-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className={legalLinkClass}
          >
            privacy policy
          </a>
          .
        </p>
        <p>
          Generated apps can load libraries and fonts from public CDNs, and the
          API Docs page loads its viewer from jsDelivr. Those services then see
          your IP address. We do not sell personal data, and this site has no
          ads and no analytics.
        </p>
      </LegalSection>

      <LegalSection heading="3. Cookies & Local Storage">
        <p>
          Prompt2App sets no cookies. Your saved apps, their versions and
          prompts are kept in the local storage of your own browser. You can
          remove them in the Studio with &ldquo;Clear all&rdquo;, or by clearing
          the site data in your browser. We cannot restore them.
        </p>
      </LegalSection>

      <LegalSection heading="4. Contact">
        <p>
          For questions or requests about your data, email <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
