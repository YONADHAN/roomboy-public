import { permanentRedirect } from 'next/navigation';

interface Props {
    params: Promise<{ slug: string }>;
}

/** /locations/<slug> is served by the filtered property listing. */
export default async function LocationPropertiesPage({ params }: Props) {
    const { slug } = await params;
    permanentRedirect(`/properties?location=${encodeURIComponent(slug)}`);
}
