import type { Metadata } from "next";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-white text-neutral-900 font-sans antialiased dark:bg-neutral-950 dark:text-neutral-50">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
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
