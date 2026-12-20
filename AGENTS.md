# Trufabricator development site

Use README.md as the project handoff. The active public development site is
https://trufabricator-website.netlify.app/ (Netlify project `trufabricator-website`).
The owner connected the public GitHub repository to Netlify. A push to `main`
republishes this development site. Do not create a new site or manually deploy.

## Permanent creative direction

- The existing Squarespace site is the design reference. Use the supplied
  Squarespace reconstruction as the V2.0 starting point. V1.0 is an experiment
  retained for recovery. Do not carry its illustrations, replacement mark or
  typography into V2.0. Revisit individual V1 ideas only after baseline review.
- Preserve the owner's photographs, authorship, credits, captions, image
  placements, gallery groupings, order and controls. Retain the original
  wordmark, typographic character and artistic intent.
- Never create construction photographs or illustrations without explicit
  approval. Never replace a missing asset with generated imagery. Record gaps
  and request the actual source if necessary.
- For V2.0, compare the supplied index.html and galleries with the local build
  on desktop and mobile. Reconcile the inventory in README.md, report deviations
  and keep changes incremental. Preserve text, navigation and styling before
  undertaking later phases. Keep source archives and private masters out of Git.

## For every authorized website edit

1. Inspect the working tree and remote `main`. Preserve other work and start from
   current source. Keep private documents, credentials and inquiry data out of Git.
2. Test the intended change, then run the build, static checks and browser checks
   in README.md. Review desktop and mobile views for visual edits.
3. Commit the tested changes and push to `origin main` without force. Confirm the
   remote commit. Leave the original annotated `v1.0` tag at
   `875e2e198ea0a89c06d7b1b8daca0ca5c8bd3b0d`. Never move or delete it.
4. Wait for Netlify to publish that commit. Follow README.md to verify the live
   revision, both noindex protections and crawl access. Check the changed content
   or behavior on its live route. If blocked or failed, report what is unverified.
5. Provide the updated live page link and GitHub commit link. Distinguish local
   tests, GitHub publication and live verification.

## Migration boundary

- Until the owner explicitly authorizes production migration, keep the global
  `X-Robots-Tag: noindex` header, a robots noindex meta tag on every HTML page
  and crawl access in robots.txt. Never submit this draft to Search Console or
  connect it to a Google Business Profile.
- Leave Squarespace, domain registration, renewals, custom domains and DNS
  untouched. No domain cutover, redirects from production or hosting cancellation.
- Keep inquiries in demo mode pending explicit approval for actual delivery.
  Only publish approved public assets and substantiated business claims.
