"use client";

import { siteConfig } from "@/data/resume";

/** Last resort, if the page frame itself fails: no shared styles or components to depend on. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", padding: 24, fontFamily: "system-ui, sans-serif", background: "#e6e9e8", color: "#12171d" }}>
        <title>{siteConfig.name}</title>
        <h1>{siteConfig.name}</h1>
        <p>
          This page stopped working. <a href="/resume">Read my resume</a> or write to{" "}
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
        </p>
      </body>
    </html>
  );
}
