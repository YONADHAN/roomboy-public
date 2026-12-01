import { notFound, permanentRedirect } from 'next/navigation';
import { Metadata } from 'next';
import { propertyService, propertyPath, PublicProperty } from '@/services/property.service';
import { createPropertyViewModel } from '@/models/property.view-model';
import { PropertySections } from '@/components/properties/PropertySections';
import { PropertyHero } from '@/components/properties/layout/HeroSection';
import { PricingCard } from '@/components/properties/layout/PricingCard';
import { absoluteUrl, formatInr, jsonLd, SITE_NAME } from '@/lib/seo';

interface Props {
    params: Promise<{ slug: string }>;
}

const describe = (property: PublicProperty) => {
    const place = [property.location.address, property.location.city].filter(Boolean).join(', ');
    const parts = [`${property.title}${place ? ` in ${place}` : ''}.`];
    if (property.price > 0) parts.push(`Rent ${formatInr(property.price)} per month.`);
    const description = property.attributes?.description;
    if (typeof description === 'string' && description.trim()) parts.push(description.trim());
    return parts.join(' ').slice(0, 160);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const property = await propertyService.getPropertyBySlug(slug);

    if (!property) {
        return {
            title: 'Property Not Found',
            description: 'The requested property could not be found.',
            robots: { index: false },
        };
    }

    const url = absoluteUrl(propertyPath(property));
    const title = property.location.city ? `${property.title} in ${property.location.city}` : property.title;
    const description = describe(property);
    const images = property.mainImage ? [{ url: property.mainImage, alt: property.title }] : undefined;

    return {
        title,
        description,
        alternates: {
            canonical: url,
        },
        openGraph: {
            title: `${title} | ${SITE_NAME}`,
            description,
            url,
            type: 'website',
            siteName: SITE_NAME,
            images,
        },
        twitter: {
            card: images ? 'summary_large_image' : 'summary',
            title: `${title} | ${SITE_NAME}`,
            description,
            images: images?.map((image) => image.url),
        },
    };
}

export default async function PropertyDetailPage({ params }: Props) {
    const { slug } = await params;
    const property = await propertyService.getPropertyBySlug(slug);

    if (!property) {
        notFound();
    }

    // Old links used the UUID propertyId: send them to the canonical slug URL.
    if (property.slug && decodeURIComponent(slug) !== property.slug) {
        permanentRedirect(propertyPath(property));
    }

    const viewModel = createPropertyViewModel(property);
    const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        name: property.title,
        description: describe(property),
        url: absoluteUrl(propertyPath(property)),
        image: viewModel.images,
        datePosted: property.createdAt,
        ...(property.price > 0 && {
            offers: {
                '@type': 'Offer',
                price: property.price,
                priceCurrency: 'INR',
                availability: 'https://schema.org/InStock',
            },
        }),
        contentLocation: {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress',
                streetAddress: property.location.address || undefined,
                addressLocality: property.location.city || undefined,
                addressCountry: 'IN',
            },
            ...(property.coordinates && {
                geo: {
                    '@type': 'GeoCoordinates',
                    latitude: property.coordinates.lat,
                    longitude: property.coordinates.lng,
                },
            }),
        },
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in duration-500">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
            <PropertyHero viewModel={viewModel} />

            <div className="grid lg:grid-cols-3 gap-12 mt-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-12">
                    <PropertySections viewModel={viewModel} />
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 relative">
                    <div className="sticky top-24">
                        <PricingCard viewModel={viewModel} />
                    </div>
                </div>
            </div>
        </div>
    );
}
