
// src/app/properties/page.tsx
import { propertyService, FieldDefinition, SearchParams } from '@/services/property.service';
import Link from 'next/link';
import type { Metadata } from 'next';
import { absoluteUrl, humanizeSlug } from '@/lib/seo';
import PropertyCard from '@/components/properties/PropertyCard';
import SearchLayout from '@/components/properties/search/SearchLayout';
import Pagination from '@/components/properties/search/Pagination';
import { MapPin, Search } from 'lucide-react';

interface PageProps {
    searchParams: Promise<SearchParams>;
}

const firstValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const params = await searchParams;
    const location = firstValue(params.location);
    const page = Number(firstValue(params.page) ?? '1');
    const place = location ? humanizeSlug(location) : null;

    // Only the plain listing and per-location listings are canonical; other filter
    // combinations point back to them to avoid duplicate-content indexing.
    const canonicalPath = location ? `/properties?location=${encodeURIComponent(location)}` : '/properties';
    const hasExtraFilters = Object.keys(params).some((key) => key !== 'location' && key !== 'page');

    return {
        title: place ? `Rooms & properties for rent in ${place}` : 'Rooms & properties for rent',
        description: place
            ? `Browse verified rooms, PGs and apartments for rent in ${place}.`
            : 'Browse verified rooms, PGs and apartments for rent.',
        alternates: { canonical: absoluteUrl(canonicalPath) },
        robots: hasExtraFilters || page > 1 ? { index: false, follow: true } : undefined,
    };
}

export default async function PropertiesPage({ searchParams }: PageProps) {
    const resolvedParams = await searchParams;

    // Fetch properties and field definitions in parallel. Filters are optional:
    // if they fail to load, the listing is still shown without them.
    const [propertiesData, fieldDefinitions] = await Promise.all([
        propertyService.getPublicProperties(resolvedParams),
        propertyService.getFieldDefinitions('property').catch((error: unknown): FieldDefinition[] => {
            console.error('Failed to load filter definitions', error);
            return [];
        }),
    ]);

    const { data: properties, meta } = propertiesData;

    const locationQuery = firstValue(resolvedParams?.location);
    const locationDisplay = locationQuery ? humanizeSlug(locationQuery) : null;
    // Compact Header Logic
    const heading = locationDisplay ? `Properties in ${locationDisplay}` : 'Available Properties';

    return (
        <section className="min-h-screen pb-20 bg-background">
            {/* 1. Compact Location Header */}
            <div className="border-b border-border bg-background/80 backdrop-blur-md sticky top-[64px] z-20"> {/* Adjusted sticky top to account for navbar */}
                <div className="container mx-auto px-4 py-3 md:py-4">
                    <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight flex items-center gap-2">
                        {locationQuery && <MapPin className="text-indigo-600 flex-shrink-0" size={20} />}
                        {heading}
                        <span className="text-sm font-normal text-muted-foreground ml-1">
                            ({meta?.total ?? properties.length})
                        </span>
                    </h1>
                </div>
            </div>

            {/* 2. Main Search Layout (Sidebar + Grid) */}
            <SearchLayout fieldDefinitions={fieldDefinitions}>
                {/* Grid Content */}
                {properties.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl bg-muted/30">
                        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                            <Search size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-foreground mb-2">No matches found</h3>
                        <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-6">
                            Try adjusting your filters or search for a different location.
                        </p>
                        <Link
                            href="/properties"
                            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                            Clear all filters
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {properties.map((property) => (
                                <PropertyCard key={property._id} property={property} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {meta && <Pagination meta={meta} />}
                    </>
                )}
            </SearchLayout>
        </section>
    );
}
