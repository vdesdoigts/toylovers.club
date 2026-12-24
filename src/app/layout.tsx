import { LayoutNavigation } from "@/components/organisms/layout-navigation/layout-navigation";
import { getArticleSummaries } from "@/lib/mdx";
import { siteName, siteUrl } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { ViewTransition } from "react";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Toy Lovers: Toy Photographers Stories",
    template: "%s | Toy Lovers",
  },
  description:
    "Discover talented toy photographers through interviews, stunning galleries, and behind-the-scenes stories. Explore creative toy photography from artists around the globe.",
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "Photography",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName,
    title: "Toy Lovers: Toy Photographers Stories",
    description:
      "Discover talented toy photographers through interviews, stunning galleries, and behind-the-scenes stories.",
  },
  twitter: {
    card: "summary_large_image",
    site: "@toylovers",
    creator: "@toylovers",
    title: "Toy Lovers: Toy Photographers Stories",
    description:
      "Discover talented toy photographers through interviews, stunning galleries, and behind-the-scenes stories.",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": siteName,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

const organizationStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteName,
  url: siteUrl,
  description:
    "A platform showcasing talented toy photographers from around the world through interviews and galleries.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "editorial",
    email: "v.desdoigts@gmail.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const articles = getArticleSummaries();

  return (
    <html lang="en" className="overflow-x-hidden">
      <body className={`${poppins.variable} antialiased overflow-x-hidden`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationStructuredData),
          }}
        />
        <LayoutNavigation articles={articles} />
        <ViewTransition name="main-content">
          <main className="min-h-screen pt-12">{children}</main>
        </ViewTransition>
        <Analytics />
      </body>
    </html>
  );
}
