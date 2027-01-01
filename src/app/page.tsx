import { CapabilitiesSection } from '@/components/landing/capabilities-section';
import { ExamplesSection } from '@/components/landing/examples-section';
import { FaqSection } from '@/components/landing/faq-section';
import { HeroComposer } from '@/components/landing/hero-composer';
import { LaunchProvider } from '@/components/landing/launch-provider';
import { ShowcaseWindow } from '@/components/landing/showcase-window';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { buildPageMetadata } from '@/lib/page-metadata';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Prompt2App — Turn Plain English into Working Web Apps',
  description:
    'Describe any web app in plain English or by voice. Prompt2App builds it live, lets you refine it with follow-up prompts, and exports one runnable HTML file.',
  path: '/',
  absoluteTitle: true,
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  url: SITE_URL,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description:
    'AI web application builder that turns plain English or voice prompts into working, downloadable single-file HTML5 web apps.',
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <LaunchProvider>
        <main className="flex-1">
          <section className="mx-auto max-w-5xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
                What do you want to build?
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Describe any tool, dashboard, or interactive app in plain
                English. Preview it live, refine with follow-up prompts, and
                export a single runnable HTML file.
              </p>
            </div>
            <HeroComposer />
            <ShowcaseWindow />
          </section>

          <CapabilitiesSection />
          <ExamplesSection />
          <FaqSection />
        </main>
      </LaunchProvider>

      <SiteFooter />
    </div>
  );
}
