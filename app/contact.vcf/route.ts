import { siteConfig } from "@/data/resume";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

/** Contact card that phones and mail apps can save. */
export function GET() {
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${siteConfig.name}`,
    `N:;${siteConfig.name};;;`,
    "TITLE:Mechanical Engineering Student",
    `EMAIL;TYPE=INTERNET:${siteConfig.email}`,
    `TEL;TYPE=CELL:${siteConfig.phone}`,
    `URL:${siteUrl}`,
    `URL:${siteConfig.linkedin.url}`,
    "END:VCARD",
  ];
  return new Response(card.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${siteConfig.name.replaceAll(" ", "-")}.vcf"`,
    },
  });
}
