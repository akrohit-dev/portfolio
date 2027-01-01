# AK Rohit: portfolio

Portfolio of AK Rohit, a mechanical engineering student at TKM College of Engineering. It has interactive 3D models of a planetary gearbox, a steel wire rope and a nanofluid test, plus a printable resume at `/resume`.

![The portfolio's share image, showing the planetary gearbox](app/opengraph-image.png)

Built with Next.js, React, TypeScript, Tailwind CSS, shadcn/ui-style components and Three.js. Hosted on Vercel.

## Run it locally

CI uses Node.js 24.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Animations are choppier in development, so judge them with `npm run build` followed by `npm start`.

## Change the content

All text about education, projects, skills and contact details is in [`data/resume.ts`](data/resume.ts). The home page, the resume page, the contact card and the search engine data all read from it.

If you change a 3D model, also replace its still picture in `assets/`. Visitors see that picture while the model loads, or instead of it when 3D graphics aren't available.

## Where things are

| Folder | Contents |
| --- | --- |
| `app/` | Pages, global styles, icons, sitemap and contact card |
| `components/` | Page sections and motion |
| `components/three/` | 3D models, generated in code |
| `components/ui/` | Shared buttons, badges, slider and menu panel |
| `data/` | Site content |
| `assets/` | Fonts and still pictures of the models |
| `e2e/` | Browser tests, run at desktop and phone sizes |

## Check your changes

```bash
npm run lint
npm run typecheck
npm run build
npx playwright install chromium   # first time only
npm test                          # tests the last build
```

GitHub Actions runs the same checks on every pull request, and looks for known vulnerabilities in the packages the site ships.

## Deploy

Vercel builds the site with no extra settings. Links, the sitemap and share previews use the project's production domain from `VERCEL_PROJECT_PRODUCTION_URL`, so keep "Automatically expose System Environment Variables" on. The security headers are in [`next.config.ts`](next.config.ts); any new outside script, font or image host has to be allowed there.
