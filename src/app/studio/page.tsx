import { Suspense } from 'react';
import { StudioWorkspace } from '@/components/studio/studio-workspace';
import { buildPageMetadata } from '@/lib/page-metadata';

export const metadata = buildPageMetadata({
  title: 'Studio: Build and Refine Your App',
  description:
    'Build a web app from a prompt, watch the code stream in, preview it on desktop, tablet and mobile sizes, switch between versions, and download the HTML file.',
  path: '/studio',
});

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-[100dvh] w-full items-center justify-center bg-background text-sm text-muted-foreground">
          <h1>Loading Studio...</h1>
        </main>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
