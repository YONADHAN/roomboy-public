export default function Loading() {
    return (
        <section className="container mx-auto px-4 py-8" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading properties…</span>
            <div className="h-7 w-64 rounded bg-muted animate-pulse mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border overflow-hidden">
                        <div className="aspect-[4/3] bg-muted animate-pulse" />
                        <div className="p-4 space-y-3">
                            <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
                            <div className="h-5 w-3/4 rounded bg-muted animate-pulse" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
