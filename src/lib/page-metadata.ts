import type { Metadata } from 'next';
import { SITE_NAME } from './site';

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  /** Use the title as it is instead of adding the site name. */
  absoluteTitle?: boolean;
}

/** Gives a page its own canonical URL and matching social preview text. */
export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      url: path,
      title: socialTitle,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      creator: '@tanisheesh',
      title: socialTitle,
      description,
    },
  };
}
