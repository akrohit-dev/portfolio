import { education, siteConfig, skills } from "@/data/resume";
import { siteUrl } from "@/lib/site-url";

/** Tells search engines that this page is a profile, and whose. */
export function JsonLd() {
  const [degree, ...schools] = education;
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: siteUrl,
    name: siteConfig.title,
    mainEntity: {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: siteConfig.name,
      url: siteUrl,
      description: siteConfig.description,
      jobTitle: "Mechanical Engineering Student",
      email: siteConfig.email,
      telephone: siteConfig.phone,
      affiliation: { "@type": "CollegeOrUniversity", name: degree.institution },
      alumniOf: [...new Set(schools.map((s) => s.institution))].map((name) => ({ "@type": "School", name })),
      knowsAbout: Object.values(skills).flat(),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Trivandrum",
        addressRegion: "Kerala",
        addressCountry: "IN",
      },
      sameAs: [siteConfig.linkedin.url, siteConfig.github.url],
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
