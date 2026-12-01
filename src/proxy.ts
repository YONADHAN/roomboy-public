import { NextRequest, NextResponse } from 'next/server';
import { buildCsp, createNonce } from '@/lib/csp';
import { publicEnv } from '@/lib/public-env';

/**
 * Adds a per-request nonce-based Content Security Policy to every page.
 *
 * Next.js reads the nonce from the request's CSP header and attaches it to its own
 * scripts and styles during rendering (pages are rendered per request for that; see
 * the root layout). CSP_REPORT_ONLY=true sends the policy as report-only, which is
 * how new sources should be trialled before enforcing them.
 */
export function proxy(request: NextRequest) {
    const nonce = createNonce();
    const csp = buildCsp({
        nonce,
        apiOrigin: publicEnv.apiOrigin,
        isDev: process.env.NODE_ENV === 'development',
    });
    const headerName =
        process.env.CSP_REPORT_ONLY === 'true' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-nonce', nonce);
    requestHeaders.set(headerName, csp);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set(headerName, csp);
    return response;
}

export const config = {
    matcher: [
        {
            // Pages only: static files, images and metadata routes need no CSP.
            source: '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
            missing: [
                { type: 'header', key: 'next-router-prefetch' },
                { type: 'header', key: 'purpose', value: 'prefetch' },
            ],
        },
    ],
};
