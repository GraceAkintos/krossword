# Infrastructure and running costs

Figures are estimates for planning. Check current AWS pricing pages before relying on them; prices
and free-tier terms change. **No new paid resources were created for this release.**

## Hosting (existing: S3 + CloudFront, us-east-2)

| Item | What drives cost | Expectation at launch |
| --- | --- | --- |
| S3 storage | ~1 MB build (54 precached files) | Fractions of a cent per month. |
| S3 requests | Only CloudFront cache misses and deploy uploads | Negligible. |
| CloudFront transfer | First visit downloads ~250 KB gzipped app shell, plus ~11–13 KB per world's puzzles; repeat visits are served by the service worker | AWS's always-free CloudFront allowance (check the current amount on the CloudFront pricing page) should cover a small launch. |
| CloudFront invalidations | One `/*` invalidation per deploy | The first 1,000 paths a month are free. `/*` counts as one path. |
| Logging | Off unless enabled. If enabled, S3 storage for log files | Small, but it's personal data (IPs): see the compliance matrix. |
| Response headers policy (recommended) | — | No charge. |
| OIDC role (recommended) | — | No charge. |

## Puzzle content (Claude API, run on demand, never by players)

| Run | Command | Estimate |
| --- | --- | --- |
| Clue the answers used in the 100 levels (**done 27 Dec 2026**) | `cd generator && npm run clues -- --from-levels --words 800` | Actual: **$0.118** for 701 words (536 approved, 162 rejected, 3 still failing format checks), including repair rounds and the judge. |
| Top-up for answers added when the levels were rebuilt (not run) | same command | 286 answers, estimated **about $0.05**. |
| Rebuild levels after clueing | `npm run build-levels` | Free (local). |

The game itself makes no API calls, so player numbers don't affect this cost.

## Things that would add cost later

Online accounts or multiplayer (a backend and database), analytics, ads SDKs, a custom domain
(Route 53 hosted zone ~$0.50/month plus the domain fee), or WAF. Each also changes the privacy analysis.
