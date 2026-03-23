import type { Metadata } from "next";
import "./globals.css";
import { Dock } from "@/components/dock";

export const metadata: Metadata = {
  metadataBase: new URL("https://akrohit.dev"),
  title: {
    default: "AK Rohit — Mechanical Engineering Portfolio",
    template: "%s | AK Rohit",
  },
  description:
    "Portfolio of AK Rohit — a Mechanical Engineering student at TKM College of Engineering, specializing in thermal analysis, materials science, and advanced manufacturing.",
  keywords: [
    "AK Rohit",
    "Mechanical Engineering",
    "TKMCE",
    "TKM College of Engineering",
    "Nanofluid",
    "Thermal Analysis",
    "Portfolio",
    "Kerala",
    "Engineering Student",
  ],
  authors: [{ name: "AK Rohit", url: "https://akrohit.dev" }],
  creator: "AK Rohit",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://akrohit.dev",
    title: "AK Rohit — Mechanical Engineering Portfolio",
    description:
      "Explore the projects, research, and skills of AK Rohit, a Mechanical Engineering student from Kerala.",
    siteName: "AK Rohit Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "AK Rohit — Mechanical Engineering Portfolio",
    description:
      "Explore the projects, research, and skills of AK Rohit, a Mechanical Engineering student from Kerala.",
  },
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
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "AK Rohit",
  url: "https://akrohit.dev",
  email: "rohitak202395@gmail.com",
  telephone: "+91-9188335983",
  jobTitle: "Mechanical Engineering Student",
  worksFor: {
    "@type": "EducationalOrganization",
    name: "TKM College of Engineering",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Trivandrum",
    addressRegion: "Kerala",
    addressCountry: "IN",
  },
  sameAs: ["https://linkedin.com/in/ak-rohit"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-background text-text-primary antialiased">
        {children}
        <Dock />
      </body>
    </html>
  );
}
