'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <section className="container mx-auto px-4 py-24 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Something went wrong</h1>
            <p className="mt-3 text-muted-foreground">
                We couldn&apos;t load this page right now. Please try again in a moment.
            </p>
            <div className="mt-8 flex justify-center gap-4">
                <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                >
                    Try again
                </button>
                <Link href="/" className="inline-flex items-center px-6 py-2.5 text-sm font-medium text-foreground hover:underline">
                    Go home
                </Link>
            </div>
        </section>
    );
}
