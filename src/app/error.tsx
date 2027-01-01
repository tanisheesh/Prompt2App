'use client';

import Link from 'next/link';
import {
  MessagePage,
  primaryActionClass,
  secondaryActionClass,
} from '@/components/message-page';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <MessagePage
      eyebrow="500 · Application Error"
      title="Something went wrong"
      description="An unexpected error interrupted this page. Your saved apps are still in this browser."
      reference={error.digest}
    >
      <button type="button" onClick={reset} className={primaryActionClass}>
        Try Again
      </button>
      <Link href="/" className={secondaryActionClass}>
        Back to Home
      </Link>
    </MessagePage>
  );
}
