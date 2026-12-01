import { MetadataRoute } from 'next';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/seo';
import { propertyPath, PropertyListResponse } from '@/services/property.service';
import { PublicLocation } from '@/services/location.service';

// Regenerate at most once per hour.
export const revalidate = 3600;

const PAGE_SIZE = 50;
const MAX_PAGES = 200; // 10k properties

async function fetchAllProperties() {
    const properties: PropertyListResponse['data'] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
        const res = await api.get<PropertyListResponse>(`/properties?page=${page}&limit=${PAGE_SIZE}`, {
            next: { revalidate },
        });
        properties.push(...res.data);
        if (page >= res.meta.totalPages) break;
    }
    return properties;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const staticRoutes: MetadataRoute.Sitemap = [
        { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
        { url: `${SITE_URL}/properties`, changeFrequency: 'daily', priority: 0.9 },
        { url: `${SITE_URL}/locations`, changeFrequency: 'weekly', priority: 0.7 },
    ];

    const [properties, locations] = await Promise.allSettled([
        fetchAllProperties(),
        api.get<PublicLocation[]>('/locations', { next: { revalidate } }),
    ]);

    const propertyRoutes: MetadataRoute.Sitemap =
        properties.status === 'fulfilled'
            ? properties.value.map((property) => ({
                  url: `${SITE_URL}${propertyPath(property)}`,
                  lastModified: property.updatedAt ? new Date(property.updatedAt) : undefined,
                  changeFrequency: 'weekly',
                  priority: 0.6,
              }))
            : [];

    const locationRoutes: MetadataRoute.Sitemap =
        locations.status === 'fulfilled'
            ? locations.value.map((location) => ({
                  url: `${SITE_URL}/properties?location=${encodeURIComponent(location.slug)}`,
                  changeFrequency: 'daily',
                  priority: 0.7,
              }))
            : [];

    for (const result of [properties, locations]) {
        if (result.status === 'rejected') console.error('Sitemap: failed to load dynamic routes', result.reason);
    }

    return [...staticRoutes, ...locationRoutes, ...propertyRoutes];
}
