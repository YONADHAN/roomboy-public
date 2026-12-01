/**
 * Content Security Policy for the public site.
 *
 * Scripts: only Next.js/React bundles and inline scripts carrying the per-request
 * nonce ('strict-dynamic' lets those trusted scripts load their own chunks). No
 * 'unsafe-inline'; 'unsafe-eval' only in development (React debugging needs it).
 *
 * Sources actually used by the site (verified in a browser, see the report):
 * - images: property photos (Cloudinary, plus older photos that may live on other
 *   https hosts) and YouTube thumbnails -> https: (images cannot execute code);
 * - frames: YouTube (privacy-enhanced domain) and the OpenStreetMap embed;
 * - connect: the public API (the contact dialog calls it from the browser);
 * - fonts and styles: self-hosted only.
 */

export const FRAME_SOURCES = ['https://www.youtube-nocookie.com', 'https://www.openstreetmap.org'];

export interface CspOptions {
    nonce: string;
    /** Origin of the public API (connect-src). */
    apiOrigin: string;
    isDev: boolean;
}

export const buildCsp = ({ nonce, apiOrigin, isDev }: CspOptions): string => {
    const directives: Record<string, string[]> = {
        'default-src': ["'self'"],
        'script-src': ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : [])],
        'style-src': ["'self'", `'nonce-${nonce}'`],
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'font-src': ["'self'"],
        'connect-src': ["'self'", apiOrigin, ...(isDev ? ['ws:'] : [])],
        'frame-src': FRAME_SOURCES,
        'media-src': ["'self'"],
        'manifest-src': ["'self'"],
        'worker-src': ["'self'"],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
    };
    return Object.entries(directives)
        .map(([name, sources]) => `${name} ${[...new Set(sources)].join(' ')}`)
        .join('; ');
};

/** 128-bit random nonce, base64 encoded (works in the Node.js and Edge runtimes). */
export const createNonce = (): string => {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return btoa(String.fromCharCode(...bytes));
};
