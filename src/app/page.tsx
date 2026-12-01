import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/seo';
import HeroSection from '@/components/home/HeroSection';
import TrustStrip from '@/components/home/TrustStrip';
import FeaturedLocations from '@/components/home/FeaturedLocations';
import FeaturedProperties from '@/components/home/FeaturedProperties';
import HowItWorks from '@/components/home/HowItWorks';
import WhyRoomboy from '@/components/home/WhyRoomboy';
import CallToAction from '@/components/home/CallToAction';

// Always render with fresh data from the API (listings change frequently).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  // Absolute https URL built from the validated NEXT_PUBLIC_BASE_URL.
  alternates: { canonical: absoluteUrl('/') },
  openGraph: { url: absoluteUrl('/') },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <HeroSection />
      <TrustStrip />
      <FeaturedLocations />
      <FeaturedProperties />
      <HowItWorks />
      <WhyRoomboy />
      <CallToAction />
    </div>
  );
}
