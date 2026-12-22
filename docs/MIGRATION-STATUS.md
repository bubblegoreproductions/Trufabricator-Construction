# V2.0 reproduction review · December 22, 2026

The branch is ready for a local comparison. **Do not merge or deploy it yet.**
The existing Netlify project remains on the earlier development site. Production
services, Squarespace and DNS have not changed. The [handoff](../README.md)
is the starting point for another session.

## Inventory reconciliation

| Measure | December 20 inventory | December 22 retrieval and reconstruction |
| --- | ---: | --- |
| Source URLs | 91 | 132 requested, 129 returned HTML and 3 returned 404 |
| Views | 90 | 90 reference views plus 39 additional offset views built |
| Images | 676 URLs | 676 retrieved and measured, 674 distinct SHA-256 digests |
| Placements | 713 | All 713 matched in order. There are 975 including extra archive views |
| Gallery instances | 20 | All 20 matched in sequence. There are 42 including overlapping archives |
| Gallery placements | 665 | 665 matched, 825 including overlapping archives |
| Web copies | — | 488 approved source IDs, 969 WebP files, 184,599,022 bytes |
| Publication gaps | — | 188 source IDs pending review, 219 reference placements withheld |

The [crawl](https://github.com/bubblegoreproductions/Trufabricator-Construction/actions/runs/50981396233)
downloaded 489,097,204 bytes from the supplied public CDN URLs without resizing
parameters. Those are public web sources. Camera originals and larger unpublished
versions are outside this acquisition. Identical file pairs are preserved as separate
IDs. See [retrieval records](capture/retrieval.json) for the checksums.

The owner approved metadata-stripped derivatives for Home, About, Framing,
Residential, Jobs, Tilt-up and Gallery. All 494 reference placements there are
included. All ten of those galleries have their complete photography. The other
ten retain their membership, order and geometry with explicit missing-image labels.
No generated substitutes are included. See [pending assets](PENDING-ASSETS.md).

The [route inventory](SITE-MAP.md) records the source status and destination.
The live roofing article uses a double slash. Its single-slash alias returned 404.
Both spellings reached the reconstructed article locally. The old sculpture and
matching-construction-bids paths also returned 404. Corresponding links now
point to the design and bidding pages. These are local mappings only.
Original offset links resolve to static archive pages via the Links entry point.

## Visual and functional comparison

The source was observed in isolated Chromium without personal cookies.
Measurements and screenshots are in [reference](reference/). The [layout
capture](https://github.com/bubblegoreproductions/Trufabricator-Construction/actions/runs/50983579642)
covers the homepage, archive and representative portfolio pages. The values
below are the vertical differences in CSS pixels between the local homepage
and the source. Positive values mean V2 starts lower.

| Width | Wordmark | First heading | First paragraph | First gallery |
| ---: | ---: | ---: | ---: | ---: |
| 1440 | 0 | 0 | 0 | 0 |
| 1280 | 0 | 0 | 0 | 0 |
| 1024 | 0 | 0 | 0 | 26 |
| 768 | 0 | 0 | 0 | −1 |
| 390 | 0 | 0 | 0 | 27 |
| 375 | 0 | 1 | 0 | 0 |

- The original wordmark uses Arial bold at 56 px on desktop and approximately
  41 px at 390 px. Preserve its two-line mobile wrap. The subtitle specifies
  Iceland. The captured browser used a serif fallback. The original content
  type is Futura PT from Adobe. No reusable web license or font file was supplied.
  The local OFL Jost fallback changes some line endings and glyph shapes.
- In desktop and phone comparisons, Framing shows the same opening images,
  square crops, order, six desktop columns, two phone columns and 20 px gutters.
  The first Framing group has a 96-image lightbox. Five reference groups use
  a stacked presentation on the live site despite a four-column inventory
  value. The live presentation takes precedence. No separate caption nodes
  were found by the gallery selectors. Verify any lightbox-only captions visually.
- The browser suite exercised all 129 routes at 1440 px and representative
  routes at the other five widths. It tested mobile navigation, both roofing
  spellings, archive offsets, image decoding and lightbox controls. No console
  errors or outbound page requests were recorded. Physical devices, every
  hover transition and every possible gallery crop have not been reviewed.
- Recovered 44 distinct video references including 16 from short legacy posts.
  Direct links preserve provider destinations without automatic player requests.
  Playback, inline player parity, and individual external content rights remain
  unverified. The [outbound HEAD checks](capture/outbound.json) covered 51
  targets including six successful Blurb links. There were 45 HTTP 200 results,
  four redirects, a ResearchGate 403 and an Amazon 405. The later 16 video
  references were checked for presence locally, not external playback.
- The public contact page exposes contact information. V2 has no live
  submission path, tracking, credentials or inbox integration. No inquiries
  were sent. Registration, insurance, service boundaries, historical authorship,
  legacy alt text and contact accuracy still require review before publication.
- Local tests check robots metadata, crawl permission and Netlify configuration.
  No V2 HTTP header or deployed SHA can be verified until publication.
  The earlier [Netlify check](https://github.com/bubblegoreproductions/Trufabricator-Construction/actions/runs/50683578005)
  verified the V1 development build at 8dc736e only.

## Storage and next decision

GitHub Actions ran the acquisition in temporary storage. Source bytes were not
published or retained there. No permanent private master store has been
provisioned. Retain the independent owner backup. Before retiring Squarespace,
run the acquisition in a persistent private location and compare the checksums
with the repository records. Back up this directory separately from public Git.
No new service is required.

Review the typography and portfolio against the comparison images. Resolve
the outstanding rights by group or image, including legacy concept artwork,
and agree on treatment of embedded content before replacing the development
site. Do not start V2.1 until Brice reviews the reproduction.
