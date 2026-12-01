/**
 * Validated public configuration.
 *
 * NEXT_PUBLIC_* values are inlined at build time, so a production build must never
 * fall back to localhost: canonical URLs, Open Graph URLs and the sitemap would all
 * point at the wrong host. The validation runs when next.config.ts loads (failing
 * `next build` / `next start`) and again wherever the values are used.
 */

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

const DEV_DEFAULTS = {
    siteUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:5000/api/v1/public',
};

export interface PublicEnvInput {
    NODE_ENV?: string;
    NEXT_PUBLIC_BASE_URL?: string;
    NEXT_PUBLIC_API_URL?: string;
}

export interface PublicEnv {
    /** Site origin without trailing slash, e.g. https://www.roomboy.in */
    siteUrl: string;
    /** Public API base URL without trailing slash. */
    apiUrl: string;
    /** Origin of the API, for the CSP connect-src directive. */
    apiOrigin: string;
}

export class PublicEnvError extends Error {
    constructor(public readonly problems: string[]) {
        super(`Invalid public site configuration:\n  - ${problems.join('\n  - ')}`);
        this.name = 'PublicEnvError';
    }
}

const parseUrl = (value: string): URL | null => {
    try {
        return new URL(value);
    } catch {
        return null;
    }
};

export const resolvePublicEnv = (input: PublicEnvInput): PublicEnv => {
    const production = input.NODE_ENV === 'production';
    const problems: string[] = [];

    const rawSite = input.NEXT_PUBLIC_BASE_URL?.trim() || (production ? '' : DEV_DEFAULTS.siteUrl);
    const rawApi = input.NEXT_PUBLIC_API_URL?.trim() || (production ? '' : DEV_DEFAULTS.apiUrl);

    const site = rawSite ? parseUrl(rawSite) : null;
    if (!rawSite) {
        problems.push('NEXT_PUBLIC_BASE_URL is required for production builds (the public https URL of this site)');
    } else if (!site || !['http:', 'https:'].includes(site.protocol)) {
        problems.push(`NEXT_PUBLIC_BASE_URL must be an absolute http(s) URL (got "${rawSite}")`);
    } else {
        if (site.pathname !== '/' || site.search || site.hash) {
            problems.push('NEXT_PUBLIC_BASE_URL must be an origin without path, query or hash (e.g. https://www.example.com)');
        }
        if (production && site.protocol !== 'https:') {
            problems.push(`NEXT_PUBLIC_BASE_URL must use https in production (got "${rawSite}")`);
        }
        if (production && LOOPBACK_HOSTS.has(site.hostname)) {
            problems.push(`NEXT_PUBLIC_BASE_URL must be the public domain in production, not ${site.hostname}`);
        }
    }

    const api = rawApi ? parseUrl(rawApi) : null;
    if (!rawApi) {
        problems.push('NEXT_PUBLIC_API_URL is required for production builds (e.g. https://api.example.com/api/v1/public)');
    } else if (!api || !['http:', 'https:'].includes(api.protocol)) {
        problems.push(`NEXT_PUBLIC_API_URL must be an absolute http(s) URL (got "${rawApi}")`);
    } else if (production && api.protocol !== 'https:' && !LOOPBACK_HOSTS.has(api.hostname)) {
        // Plain http is only tolerated for an API on this machine (local production test).
        problems.push(`NEXT_PUBLIC_API_URL must use https in production (got "${rawApi}")`);
    }

    if (problems.length > 0 || !site || !api) throw new PublicEnvError(problems);

    return {
        siteUrl: site.origin,
        apiUrl: rawApi.replace(/\/+$/, ''),
        apiOrigin: api.origin,
    };
};

// Literal process.env references so Next.js inlines them into client bundles.
export const publicEnv: PublicEnv = resolvePublicEnv({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
