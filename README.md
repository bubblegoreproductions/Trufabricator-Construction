# Trufabricator Construction · Version 1.0

Public design draft for review. The source branch is `main` and the first review snapshot is tagged `v1.0`. The existing website, registration and DNS stay in place. Netlify deployment is deferred to the owner’s separate integration.

## Run and check

Use Node 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

For a review of the static output, stop the development server and run the following.

```sh
npm run build
npm test
npm run preview -- --port 4321
```

Run `npm run test:browser` in another terminal while preview is running. Set `CHROMIUM_PATH` to the installed Chromium executable if it differs from /usr/bin/chromium. The smoke test uses sample data and makes no submissions.

## Draft deployment safeguards

Use Git-based Netlify builds from the repository root so Netlify reads `netlify.toml`. It sets Node 24, runs the build and static tests, publishes `dist` and applies `X-Robots-Tag: noindex` on `/*`. The HTML layout includes a robots noindex tag on every page. Keep `public/robots.txt` open to crawlers so they can read these directives. **Keep both noindex directives in every draft deployment until the owner explicitly approves production migration.** Noindex leaves the draft publicly readable. Do not connect the draft to Search Console or a Business Profile.

After the separate deployment, build the same commit locally and run `node scripts/check-deploy.mjs https://YOUR-DRAFT.netlify.app` against the actual Netlify URL. It requests every generated page and asset, checks the header, inspects page markup and checks robots.txt. Repeat for subsequent draft deployments. Live headers remain unverified until this check runs. Recover the first draft by building tag `v1.0` or restoring its verified Netlify deploy when available.

## Editing guide

- Shared business details, navigation, inquiry destinations, artwork descriptions and project summaries live in `src/content.ts`.
- Edit the header, footer and search directive in `src/components/Layout.astro`. Shared typography and layout are in `src/styles/site.css`.
- The home page is `src/pages/index.astro`. See `src/pages/framing.astro` and `src/pages/jobs/[slug].astro` for service and project layouts. Project cards and detail pages use the same records.
- Drawings are original illustrative studies in `public/`. Replace an image by updating its record and corresponding WebP file. Check the alt text and review the mobile and desktop crops. The temporary mark and locally served Anton, DM Sans and IBM Plex Mono typography await comparison with the existing identity.
- `src/pages/contact-1.astro` handles both inquiry paths in memory. Only the inquiry type enters the URL. No uploads, email delivery, analytics or form processing are configured. Keep submissions disabled pending separate approval.

## Review status

The empty repository had no prior revision. This first draft adapts the supplied inventory and links to the existing archive. It is not a complete Squarespace backup or migration. Original site retrieval was blocked. The original wordmark, licensed title face, photos, project credits, full archive, legacy redirects and live contact workflow still need review. The three project studies refer to field notes and make no claim of completed company contracts. Verify scope, geography, credentials and preferred contact details before launch.

Local checks passed on the static build, including HTML metadata, internal links, assets, both inquiry flows, validation, editing, navigation and drawing controls. Chromium viewport checks covered 320, 390, 768, 1024 and 1440 pixels. Physical devices, live Netlify responses, external destinations and inbox delivery remain untested.
