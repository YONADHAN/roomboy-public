import { afterEach, describe, expect, it, vi } from 'vitest';
import { propertyService, propertyPath } from './property.service';
import { contactService } from './contact.service';
import { ApiError } from '@/lib/api';

const jsonResponse = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const mockFetch = (impl: (url: string) => Response | Promise<Response>) => {
    const fn = vi.fn((input: string | URL | Request) => Promise.resolve(impl(String(input))));
    vi.stubGlobal('fetch', fn);
    return fn;
};

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('property service', () => {
    it('serialises filters, repeating array params and skipping empty values', async () => {
        const fetchMock = mockFetch(() => jsonResponse(200, { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } }));
        await propertyService.getPublicProperties({ amenities: ['WiFi', 'AC'], search: '', location: 'kakkanad-kochi', page: undefined });
        const url = new URL(fetchMock.mock.calls[0][0] as string);
        expect(url.pathname).toMatch(/\/properties$/);
        expect(url.searchParams.getAll('amenities')).toEqual(['WiFi', 'AC']);
        expect(url.searchParams.has('search')).toBe(false);
        expect(url.searchParams.get('location')).toBe('kakkanad-kochi');
    });

    it('returns null for unknown/unpublished slugs so the page can render a 404', async () => {
        mockFetch(() => jsonResponse(404, { message: 'Property not found' }));
        await expect(propertyService.getPropertyBySlug('does-not-exist')).resolves.toBeNull();
    });

    it('propagates server errors instead of pretending the property is missing', async () => {
        mockFetch(() => jsonResponse(500, { message: 'Internal server error' }));
        await expect(propertyService.getPropertyBySlug('some-slug-500')).rejects.toBeInstanceOf(ApiError);
    });

    it('encodes slugs in request paths and links', async () => {
        const fetchMock = mockFetch(() => jsonResponse(404, {}));
        await propertyService.getPropertyBySlug('a/b?c');
        expect(String(fetchMock.mock.calls[0][0])).toContain('/properties/slug/a%2Fb%3Fc');
        expect(propertyPath({ slug: 'sea-view', propertyId: 'uuid' })).toBe('/properties/sea-view');
        expect(propertyPath({ slug: '', propertyId: 'uuid' })).toBe('/properties/uuid');
    });

    it('turns network failures into ApiError(503)', async () => {
        vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('fetch failed'))));
        await expect(propertyService.getPublicProperties()).rejects.toMatchObject({ status: 503 });
    });
});

describe('contact service', () => {
    it('loads the contact from the API (no hard-coded fallback data)', async () => {
        const contact = { displayName: 'Roomboy', phoneNumbers: [{ label: 'Primary', number: '9876543210' }] };
        const fetchMock = mockFetch(() => jsonResponse(200, contact));
        await expect(contactService.getActiveContact()).resolves.toEqual(contact);
        expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/contact$/);
    });

    it('returns null when no contact is configured', async () => {
        mockFetch(() => jsonResponse(404, { message: 'Contact information not found' }));
        await expect(contactService.getActiveContact()).resolves.toBeNull();
    });

    it('throws on server errors so the modal can show its error state', async () => {
        mockFetch(() => jsonResponse(500, { message: 'Internal server error' }));
        await expect(contactService.getActiveContact()).rejects.toBeInstanceOf(ApiError);
    });
});
