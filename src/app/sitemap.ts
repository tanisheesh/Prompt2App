import type { MetadataRoute } from 'next';
import { LEGAL_LAST_UPDATED, SITE_URL } from '@/lib/site';

/** Dates are the last real content change of a page, never the build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: '2027-01-01',
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/studio`,
      lastModified: '2027-01-01',
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/api-docs`,
      lastModified: '2027-01-01',
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
