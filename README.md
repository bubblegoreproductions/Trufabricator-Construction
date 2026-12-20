# Trufabricator Construction · Project handoff

[Active development website](https://trufabricator-website.netlify.app/) · Netlify project `trufabricator-website`

The owner connected this public GitHub repository to Netlify. Pushing to `main` automatically republishes the development site. Keep Squarespace, domain registration, renewal and DNS untouched until explicit migration approval. See [AGENTS.md](AGENTS.md) for standing instructions.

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

## Publish and verify an authorized edit

After testing and reviewing the diff, commit the intended files and push to `origin main`. Confirm the remote SHA with `git ls-remote origin refs/heads/main`. From the same built checkout, run the following.

```sh
EXPECTED_COMMIT="$(git rev-parse HEAD)" node scripts/check-deploy.mjs
```

Netlify supplies `COMMIT_REF` at build time. The shared layout exposes this public SHA as `build-revision`. The check waits up to five minutes for that revision on the development homepage. It checks every generated HTML page for that SHA and the noindex meta tag, every generated response for the noindex header, and robots.txt for crawl access. The [GitHub Actions verification workflow](https://github.com/bubblegoreproductions/Trufabricator-Construction/actions/workflows/verify-development.yml) runs this check on every push to main. If the revision has not appeared after one minute, the checker also reports indexing results for the currently served site. These interim results do not count as a successful release. Check the changed page or interaction on the live site too. Return its link and the commit link. A successful push alone does not verify deployment.

## Original snapshot and recovery

The original [Version 1.0 tag](https://github.com/bubblegoreproductions/Trufabricator-Construction/tree/v1.0) points to [875e2e1](https://github.com/bubblegoreproductions/Trufabricator-Construction/commit/875e2e198ea0a89c06d7b1b8daca0ca5c8bd3b0d). Check it with `git rev-parse 'v1.0^{commit}'`. For offline recovery, extract `git archive v1.0` into a new empty directory and run the local setup there. The original predates the revision marker. For an authorized rollback, restore the affected files in a new tested commit, preserving the safeguards and the tag. Never rewrite shared history.

## Editing guide

- Shared business details, navigation, inquiry destinations, artwork descriptions and project summaries live in `src/content.ts`.
- Edit the header, footer and search directive in `src/components/Layout.astro`. Shared typography and layout are in `src/styles/site.css`.
- The home page is `src/pages/index.astro`. See `src/pages/framing.astro` and `src/pages/jobs/[slug].astro` for service and project layouts. Project cards and detail pages use the same records.
- Drawings are original illustrative studies in `public/`. Replace an image by updating its record and corresponding WebP file. Check the alt text and review the mobile and desktop crops. The temporary mark and locally served Anton, DM Sans and IBM Plex Mono typography await comparison with the existing identity.
- `src/pages/contact-1.astro` handles both inquiry paths in memory. Only the inquiry type enters the URL. No uploads, email delivery, analytics or form processing are configured. Keep submissions disabled pending separate approval.

## Review status

The empty repository had no prior revision. This first draft adapts the supplied inventory and links to the existing archive. It is not a complete Squarespace backup or migration. Original site retrieval was blocked. The original wordmark, licensed title face, photos, project credits, full archive, legacy redirects and live contact workflow still need review. The three project studies refer to field notes and make no claim of completed company contracts. Verify scope, geography, credentials and preferred contact details before launch.

Local checks passed on the static build, including HTML metadata, internal links, assets, both inquiry flows, validation, editing, navigation and drawing controls. Chromium viewport checks covered 320, 390, 768, 1024 and 1440 pixels. Physical devices, external destinations and inbox delivery remain untested. Verify the current Netlify deployment on each update.
