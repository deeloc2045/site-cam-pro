import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cam.tonssproduction.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Tonss Cam Pro — Caméra Cinéma Android & Cloud Sync",
  description:
    "Transformez votre smartphone Android en caméra cinéma manuelle : 4K 60fps 10-bit, LUTs .cube temps réel, audio USB-C/Jack pro et synchronisation cloud.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Tonss Cam Pro — Caméra Cinéma Android & Cloud Sync",
    description:
      "Transformez votre smartphone Android en caméra cinéma manuelle : 4K 60fps 10-bit, LUTs .cube temps réel, audio USB-C/Jack pro et synchronisation cloud.",
    url: siteUrl,
    siteName: "Tonss Cam Pro",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <body className="min-h-screen bg-[#0E0E0E] text-[#F5F5F7] antialiased selection:bg-[#FFD700] selection:text-[#0E0E0E]">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
