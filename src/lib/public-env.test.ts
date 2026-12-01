import { describe, expect, it } from 'vitest';
import { resolvePublicEnv, PublicEnvError } from './public-env';
import { buildCsp, createNonce } from './csp';

const PROD = {
    NODE_ENV: 'production',
    NEXT_PUBLIC_BASE_URL: 'https://www.roomboy.example',
    NEXT_PUBLIC_API_URL: 'https://api.roomboy.example/api/v1/public',
};

describe('public environment', () => {
    it('uses localhost defaults only outside production', () => {
        expect(resolvePublicEnv({ NODE_ENV: 'development' })).toEqual({
            siteUrl: 'http://localhost:3000',
            apiUrl: 'http://localhost:5000/api/v1/public',
            apiOrigin: 'http://localhost:5000',
        });
        expect(() => resolvePublicEnv({ NODE_ENV: 'production' })).toThrow(/NEXT_PUBLIC_BASE_URL is required/);
        expect(() => resolvePublicEnv({ NODE_ENV: 'production' })).toThrow(/NEXT_PUBLIC_API_URL is required/);
    });

    it('accepts an https production configuration and normalises it', () => {
        const env = resolvePublicEnv({ ...PROD, NEXT_PUBLIC_BASE_URL: 'https://www.roomboy.example/' });
        expect(env.siteUrl).toBe('https://www.roomboy.example');
        expect(env.apiOrigin).toBe('https://api.roomboy.example');
    });

    it('rejects http, localhost, invalid URLs and paths for the site URL in production', () => {
        const cases: [string, RegExp][] = [
            ['http://www.roomboy.example', /must use https/],
            ['https://localhost:3000', /not localhost/],
            ['https://127.0.0.1', /not 127.0.0.1/],
            ['roomboy.example', /absolute http\(s\) URL/],
            ['javascript:alert(1)', /absolute http\(s\) URL/],
            ['https://www.roomboy.example/en', /without path/],
        ];
        for (const [value, message] of cases) {
            expect(() => resolvePublicEnv({ ...PROD, NEXT_PUBLIC_BASE_URL: value }), value).toThrow(message);
        }
    });

    it('requires an https API in production, except for an API on this machine', () => {
        expect(() => resolvePublicEnv({ ...PROD, NEXT_PUBLIC_API_URL: 'http://api.roomboy.example/api/v1/public' })).toThrow(
            /NEXT_PUBLIC_API_URL must use https/
        );
        expect(resolvePublicEnv({ ...PROD, NEXT_PUBLIC_API_URL: 'http://127.0.0.1:5000/api/v1/public' }).apiOrigin).toBe(
            'http://127.0.0.1:5000'
        );
    });

    it('reports all problems at once', () => {
        try {
            resolvePublicEnv({ NODE_ENV: 'production', NEXT_PUBLIC_BASE_URL: 'http://localhost' });
            throw new Error('expected an error');
        } catch (error) {
            expect(error).toBeInstanceOf(PublicEnvError);
            expect((error as PublicEnvError).problems.length).toBeGreaterThanOrEqual(3);
        }
    });
});

describe('content security policy', () => {
    const csp = buildCsp({ nonce: 'abc123==', apiOrigin: 'https://api.roomboy.example', isDev: false });
    const directive = (name: string) => csp.split('; ').find((d) => d.startsWith(`${name} `)) ?? '';

    it('allows scripts only via self + nonce, never unsafe-inline or unsafe-eval in production', () => {
        expect(directive('script-src')).toBe("script-src 'self' 'nonce-abc123==' 'strict-dynamic'");
        expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/);
    });

    it('lists the API, embeds and lockdown directives', () => {
        expect(directive('connect-src')).toBe("connect-src 'self' https://api.roomboy.example");
        expect(directive('frame-src')).toBe('frame-src https://www.youtube-nocookie.com https://www.openstreetmap.org');
        expect(directive('object-src')).toBe("object-src 'none'");
        expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'");
        expect(directive('base-uri')).toBe("base-uri 'self'");
    });

    it('adds unsafe-eval only in development', () => {
        expect(buildCsp({ nonce: 'n', apiOrigin: 'http://localhost:5000', isDev: true })).toMatch(/'unsafe-eval'/);
    });

    it('creates unpredictable base64 nonces', () => {
        const a = createNonce();
        expect(a).toMatch(/^[A-Za-z0-9+/]{22}==$/);
        expect(createNonce()).not.toBe(a);
    });
});
