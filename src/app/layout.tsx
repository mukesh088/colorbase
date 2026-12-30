import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { RouteProgress } from "@/components/layout/route-progress";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingSocialDockClient } from "@/components/layout/floating-social-dock-client";
import { GoogleAdSense } from "@/components/analytics/google-adsense";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { WebMcpTools } from "@/components/agent/webmcp-tools";
import { JsonLd } from "@/components/seo/json-ld";
import { createPageMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { ADSENSE_CLIENT_ID, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/site-config";
import "./globals.css";

const display = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

const searchConsoleVerification = process.env.GSC_VERIFICATION?.trim();
const bingVerification = process.env.BING_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...createPageMetadata({
    title: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    path: "/",
    keywords: [
      "colorbase",
      "color library",
      "oklch",
      "tailwind colors",
      "wcag contrast",
      "palette generator",
      "design tokens",
    ],
  }),
  // Set GSC_VERIFICATION / BING_VERIFICATION at build time (static pages bake them in).
  verification: {
    ...(searchConsoleVerification ? { google: searchConsoleVerification } : {}),
    ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        {/* Explicit head tags so AdSense crawler can verify without running JS */}
        <meta name="google-adsense-account" content={ADSENSE_CLIENT_ID} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <GoogleAdSense />
        <GoogleAnalytics />
        <WebMcpTools />
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <Providers>
          <a
            href="#main-content"
            className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2"
          >
            Skip to main content
          </a>
          <RouteProgress />
          <div className="flex min-h-dvh flex-col">
            <Header />
            <main
              id="main-content"
              className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 overflow-x-clip"
            >
              {children}
            </main>
            <Footer />
            <FloatingSocialDockClient />
          </div>
        </Providers>
      </body>
    </html>
  );
}
