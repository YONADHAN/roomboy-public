import { cache } from 'react';
import { api, isNotFoundError } from '@/lib/api';

export type AttributeValue = string | number | boolean | string[];

// Public-safe property interface (mirrors roomboy-api PublicPropertyDTO)
export interface PublicProperty {
    _id: string;
    propertyId: string;
    slug: string; // Used as the URL identifier
    title: string;
    price: number;
    location: {
        address: string;
        city: string;
    };
    mainImage: string;
    images?: string[];
    coordinates?: {
        lat: number;
        lng: number;
    };
    attributes: Record<string, AttributeValue>; // Dynamic backend attributes (active fields only)
    createdAt?: string;
    updatedAt?: string;
}

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface PropertyListResponse {
    data: PublicProperty[];
    meta: PaginationMeta;
}

export interface FieldDefinition {
    _id: string;
    fieldKey: string;
    label: string;
    dataType: 'string' | 'number' | 'boolean' | 'select' | 'multi-select';
    options?: string[];
}

export type SearchParams = Record<string, string | string[] | undefined>;

/** Path segment used in /properties/[slug] links (legacy documents fall back to propertyId). */
export const propertyPath = (property: Pick<PublicProperty, 'slug' | 'propertyId'>) =>
    `/properties/${encodeURIComponent(property.slug || property.propertyId)}`;

const toQueryString = (searchParams?: SearchParams) => {
    const params = new URLSearchParams();
    Object.entries(searchParams ?? {}).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        if (Array.isArray(value)) {
            value.forEach((v) => params.append(key, v));
        } else {
            params.append(key, value);
        }
    });
    const query = params.toString();
    return query ? `?${query}` : '';
};

export const propertyService = {
    /**
     * Fetch field definitions for filters. Revalidated every 5 minutes so that
     * fields added in the admin dashboard appear without a redeploy.
     */
    getFieldDefinitions: async (entityType: string = 'property'): Promise<FieldDefinition[]> => {
        return api.get<FieldDefinition[]>(`/field-definitions?entityType=${encodeURIComponent(entityType)}`, {
            next: { revalidate: 300 },
        });
    },

    /**
     * Fetch public properties (optionally filtered by query params)
     * cache: 'no-store' ensures newly created properties show immediately
     */
    getPublicProperties: async (searchParams?: SearchParams): Promise<PropertyListResponse> => {
        return api.get<PropertyListResponse>(`/properties${toQueryString(searchParams)}`, {
            cache: 'no-store',
        });
    },

    /**
     * Fetch a single active property by slug (or legacy propertyId).
     * Returns null when it does not exist or is not published.
     * Wrapped in React `cache` so generateMetadata and the page share one request.
     */
    getPropertyBySlug: cache(async (slug: string): Promise<PublicProperty | null> => {
        try {
            return await api.get<PublicProperty>(`/properties/slug/${encodeURIComponent(slug)}`, {
                cache: 'no-store',
            });
        } catch (error) {
            if (isNotFoundError(error)) return null;
            throw error;
        }
    }),
};
