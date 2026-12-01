import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ClientShell } from '@/components/layout/ClientShell';
import { ThemeProvider } from "@/components/theme-provider"
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Roomboy – Find your perfect room",
    template: "%s | Roomboy",
  },
  description: "Find your perfect room: verified rentals, PGs and apartments managed by a local broker.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Reading the request headers renders every page per request, which the CSP nonce
  // (set by src/proxy.ts) requires; static HTML could not carry a fresh nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-white text-neutral-900 font-sans antialiased dark:bg-neutral-950 dark:text-neutral-50">
        {/* next-themes injects an inline script to avoid a theme flash; it needs the nonce. */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem nonce={nonce}>
          <ClientShell>
            <Header />
            <main className="flex-1 w-full">{children}</main>
            <Footer />
          </ClientShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
