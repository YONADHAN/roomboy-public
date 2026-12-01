import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Page Not Found',
    robots: { index: false },
};

export default function NotFound() {
    return (
        <section className="container mx-auto px-4 py-24 text-center">
            <p className="text-sm font-semibold text-indigo-600">404</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">We couldn&apos;t find that page</h1>
            <p className="mt-3 text-muted-foreground">
                The property may have been rented out or removed, or the link may be incorrect.
            </p>
            <div className="mt-8 flex justify-center gap-4">
                <Link
                    href="/properties"
                    className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                >
                    Browse properties
                </Link>
                <Link href="/" className="inline-flex items-center px-6 py-2.5 text-sm font-medium text-foreground hover:underline">
                    Go home
                </Link>
            </div>
        </section>
    );
}
