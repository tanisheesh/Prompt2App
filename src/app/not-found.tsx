import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MessagePage,
  primaryActionClass,
  secondaryActionClass,
} from '@/components/message-page';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested page could not be found.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <MessagePage
      eyebrow="404 · Not Found"
      title="This page does not exist"
      description="The link may be outdated, or the page may have moved."
    >
      <Link href="/" className={primaryActionClass}>
        Back to Home
      </Link>
      <Link href="/studio" className={secondaryActionClass}>
        Open Studio
      </Link>
    </MessagePage>
  );
}
