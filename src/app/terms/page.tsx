import {
  ContactLink,
  LegalPage,
  LegalSection,
  legalLinkClass,
} from '@/components/legal-page';
import { buildPageMetadata } from '@/lib/page-metadata';
import { REPO_URL } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Terms of Use',
  description:
    'Rules for using Prompt2App: acceptable use, the GPL-3.0 open-source license, AI-generated output without warranty, and how to reach us.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <LegalSection heading="1. Use of Service">
        <p>
          By using Prompt2App, you agree to use it lawfully and responsibly. Do
          not try to bypass rate limits, disrupt the service, or use it to
          create malware, phishing pages or other harmful content.
        </p>
      </LegalSection>

      <LegalSection heading="2. Open-Source License">
        <p>
          The source code of Prompt2App is available at{' '}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={legalLinkClass}
          >
            github.com/tanisheesh/Prompt2App
          </a>{' '}
          under the GNU General Public License (GPL-3.0).
        </p>
      </LegalSection>

      <LegalSection heading="3. No Warranty">
        <p>
          Prompt2App is provided &ldquo;as is&rdquo; without warranties of any
          kind. Apps are written by AI models and can contain mistakes or
          security problems. Review the code before you publish it or rely on
          it.
        </p>
      </LegalSection>

      <LegalSection heading="4. Contact">
        <p>
          Send questions about these terms to <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
