# Trufabricator Construction · Project handoff

[Active development website](https://trufabricator-website.netlify.app/) · Netlify project `trufabricator-website`

The owner connected this public GitHub repository to Netlify. Pushing to `main` automatically republishes the development site. Keep Squarespace, domain registration, renewal and DNS untouched until explicit migration approval. See [AGENTS.md](AGENTS.md) for standing instructions.

## Design reference and milestones

The owner’s existing Squarespace website is the design reference. Preserve the
photography, authorship, wordmark, typographic character and artistic sensibility.
Use the original gallery groupings, image sequence, captions and controls.
Never substitute generated imagery for missing assets. Creating any construction
photograph or illustration requires explicit approval.

| Version | Scope |
| --- | --- |
| V1.0 | Preserve the experimental Codex design at the existing tag. |
| V2.0 | Reproduce the supplied Squarespace site faithfully. |
| V2.1 | Simplify repetition while retaining service-specific search content. |
| V2.2 | Refine navigation and visual hierarchy. Lead with framing and rough carpentry for GCs, primes and small public works. Keep homeowners visible with Send Plans or Scope and Request a Quote. |
| V2.3 | Verify registration, insurance, award class, service area and logo rules before publishing credentials. |
| V2.4 | Introduce the optional 30-second photographic reel with poster, captions and direct service access. |
| V3.0 | Test one internal marketing recommendation manually. Read-only data and schedules require approval. No autonomous publishing. Defer avatars, estimating and Contractor Systems. Keep SEKDEK and Argus separate. |

Later milestones are a roadmap. Review the baseline before borrowing selected
V1 features or beginning later changes.

### V2.0 local review · publication on hold

Start with the [comparison report](docs/MIGRATION-STATUS.md), [site map](docs/SITE-MAP.md)
and [outstanding images](docs/PENDING-ASSETS.md). V2 builds 129 views, including
all 90 reference views and 39 additional archive offsets. Ten of 20 reference
galleries have all their photographs cleared. The development URL above still
shows the earlier site.

Continue on [v2-squarespace](https://github.com/bubblegoreproductions/Trufabricator-Construction/tree/v2-squarespace).
Use [the public website](https://www.trufabricator.com/) and its public Squarespace
image sources directly. The December 20 inventories are comparison records.
The prior archive is an independent backup only. No transfer or manual upload is needed.

The reference contains 91 URL spellings for 90 views, 676 source images,
713 placements and 20 galleries with 665 placements. Test both spellings of
the roofing article and preserve all pagination offsets. Reconcile against
current content. Record navigation, typography, layout, focal points, captions,
links, embeds and gallery behavior. Do not transfer tracking, credentials,
private metadata or live customer submissions.

Keep V2 work off the main deployment until the reproduction passes review for
significant differences. Test at 1440, 1280, 1024, 768, 390 and 375 pixels.
Keep the current main history and V1 tag intact. Do not start later milestones
until Brice reviews V2.0.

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

Run `npm run test:browser` in another terminal while preview is running. Set `CHROMIUM_PATH` to the installed Chromium executable if it differs from /usr/bin/chromium. The smoke test checks the actual portfolio images, links, keyboard controls and menu without submitting data.

With the preview running, `node migration/compare.mjs` writes side-by-side
homepage and Framing comparisons to `.migration/review/`. The source is on
the left. Run `node migration/offline.mjs` after building for a standalone HTML
review with smaller local WebP variants, embedded CSS and a bundled font.
Open the file in a current browser. Only external links require network access.

## Acquisition and reference records

- Use `node migration/acquire.mjs pages` to refresh public pages and
  `node migration/acquire.mjs images` to retrieve source images. The latter
  reuses existing files in the ignored `.migration/masters/` directory.
  For a fresh comparison, use a clean private working directory and keep the
  old files. Compare new digests against Git before accepting any changes.
- `node migration/measure.mjs` records rendered layout and approved screenshot
  samples in a clean browser. Set `CHROMIUM_PATH` to the Chrome or Chromium
  executable. `node migration/supplement.mjs` checks legacy video markup.
  `node migration/links.mjs --legacy` checks known external providers.
  Run `node migration/map.mjs` after reviewing changes. These commands can
  update comparison data. Inspect diffs before committing.
- The workspace proxy denied direct requests with HTTP 403 during CONNECT.
  The existing GitHub Actions runner retrieved public content without any
  Squarespace login. For direct runs allow HTTPS to www.trufabricator.com,
  trufabricator.com and images.squarespace-cdn.com. The [render log](docs/reference/measurements.json)
  lists additional stylesheet and font hosts. Use the existing Netlify hostname
  for live checks. Do not grant private browser access.
- The [image manifest](docs/IMAGE-MANIFEST.json) maps source URLs to stable IDs
  and placements. Join by ID with [source dimensions and checksums](docs/capture/retrieval.json)
  and the [web copy index](v2/static/media/index.json). The [gallery manifest](docs/GALLERY-MANIFEST.json)
  records measured layout, membership and order. Keep the inventory references
  separate from approved media. Never commit raw downloads.
- `node migration/acquire.mjs portfolio` downloads only approved portfolio
  records. `node migration/derive.mjs` checks their digests and strips metadata
  when creating local variants up to 480 and 1600 pixels wide. The approved
  variants are already in Git. For new approved assets stage only reviewed
  web copies and the regenerated index. A fresh build needs no CDN connection.
- The existing acquisition workflows operate on the V2 branch only.
  A change to `migration/refresh-inventory.txt` refreshes the public page
  records. A change to `migration/refresh-portfolio.txt` refreshes cleared
  portfolio variants. Run one capture at a time and fetch its data commit
  before pushing more work. Do not trigger captures for routine content edits.

## Draft deployment safeguards

Use Git-based Netlify builds from the repository root so Netlify reads `netlify.toml`. It sets Node 24, runs the build and static tests, publishes `dist` and applies `X-Robots-Tag: noindex` on `/*`. The HTML layout includes a robots noindex tag on every page. Keep `v2/static/robots.txt` open to crawlers so they can read these directives. **Keep both noindex directives in every draft deployment until the owner explicitly approves production migration.** Noindex leaves the draft publicly readable. Do not connect the draft to Search Console or a Business Profile.

## Publish and verify an authorized edit

For V2, commit changes to `v2-squarespace` with `[skip netlify]` while the
reproduction is under review. Keep branch previews restricted. The Netlify
command also runs `migration/release.mjs`, which rejects unresolved media.
Resolve or document approved exclusions and complete fidelity review before
merging into `main`. Never use a partial replacement for testing on the public site.
For an approved release, push the tested merge to `origin main`. Confirm the remote SHA with `git ls-remote origin refs/heads/main`. From the same built checkout, run the following.

```sh
EXPECTED_COMMIT="$(git rev-parse HEAD)" node scripts/check-deploy.mjs
```

Netlify supplies `COMMIT_REF` at build time. The shared layout exposes this public SHA as `build-revision`. The check waits up to five minutes for that revision on the development homepage. It checks every generated HTML page for that SHA and the noindex meta tag, every generated response for the noindex header, and robots.txt for crawl access. The [GitHub Actions verification workflow](https://github.com/bubblegoreproductions/Trufabricator-Construction/actions/workflows/verify-development.yml) runs this check on every push to main. If the revision has not appeared after one minute, the checker also reports indexing results for the currently served site. These interim results do not count as a successful release. Check the changed page or interaction on the live site too. Return its link and the commit link. A successful push alone does not verify deployment.

## Original snapshot and recovery

The original [Version 1.0 tag](https://github.com/bubblegoreproductions/Trufabricator-Construction/tree/v1.0) points to [875e2e1](https://github.com/bubblegoreproductions/Trufabricator-Construction/commit/875e2e198ea0a89c06d7b1b8daca0ca5c8bd3b0d). Check it with `git rev-parse 'v1.0^{commit}'`. For offline recovery, extract `git archive v1.0` into a new empty directory and run the local setup there. The original predates the revision marker. For an authorized rollback, restore the affected files in a new tested commit, preserving the safeguards and the tag. Never rewrite shared history.

## Editing the reproduction

Astro uses `v2/pages/[...route].astro`, `v2/render.mjs`, `v2/site.css` and
`v2/controls.js`. The former experiment in `src/` and `public/` is excluded from
V2 builds. Keep the [captured structure](docs/capture/structure.json) and
[page records](docs/capture/pages.json) as evidence of the live site.

- For an authorized future gallery change, use the gallery page and ordinal
  in the gallery manifest to identify the member. Use its image ID to update
  the source record once. Rebuild its derivatives and verify reused placements.
  For a sequence change, update the capture from the authority or apply a
  single ordered transformation in the renderer and document the approved
  deviation from the captured sequence in the tests.
- For a caption or feature image change, identify the page and page-wide
  position. Use the corresponding image record and preserve its focal point.
  Keep caption text separate from alternative text. Change the rendering of
  that record once for the thumbnail and lightbox.
- Keep future shared facts in one render-time mapping and avoid editing
  repeated capture rows. Update common styling and behavior in the shared
  files. Verify affected routes and regenerated screenshots after each change.

## Change history

- V1.0 is preserved by the original tag. Later main commits added Netlify
  verification, indexing safeguards and the public acquisition directive.
- V2.0 branch work added the direct crawl, responsive measurements, original
  portfolio assets, independent rendering, local viewer and verification tools.
  See the [branch history](https://github.com/bubblegoreproductions/Trufabricator-Construction/commits/v2-squarespace)
  for the change record. No later milestone has started.
