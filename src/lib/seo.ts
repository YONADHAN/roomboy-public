import { publicEnv } from '@/lib/public-env';

/**
 * Absolute site URL used for canonical links, sitemap and Open Graph (no trailing slash).
 * Validated: production requires an https public domain (see public-env.ts).
 */
export const SITE_URL = publicEnv.siteUrl;

export const SITE_NAME = 'Roomboy';

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Serialises JSON-LD safely for a <script> tag (prevents `</script>` injection). */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const formatInr = (value: number) =>
    value.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** "kakkanad-kochi" -> "Kakkanad Kochi" */
export const humanizeSlug = (slug: string) =>
    slug
        .split('-')
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
