# Release checklist (launch window 1–14 January 2027)

Merging to `main` deploys to production automatically, so everything above the line must be done
on the feature branch first.

## Owner decisions and details (blocking)

- [ ] Fill in `web/src/legal/owner.ts`: publisher name, contact email, governing law and venue.
      Until then, the policies show visible "[… to be added before launch]" placeholders.
- [ ] Check the CloudFront distribution's standard logging setting and set `hostingLogsEnabled`
      (and a retention period) to match.
- [ ] Decide a retention period for support emails and put it in the Privacy Policy.
- [ ] Attorney review of the Privacy Policy, Terms and the rows marked **Attorney** in
      `docs/legal/COMPLIANCE-MATRIX.md` (children/COPPA, PECR/ePrivacy reliance, UK Children's code,
      AI-content copyright).
- [ ] Trademark search for KROSSWORLD (USPTO, EUIPO, UKIPO) with an attorney.

## Content (recommended)

- [ ] Approve the paid clue run (about $0.12, at most ~$0.25):
      `cd generator && npm run clues -- --from-levels --words 800 --dry-run` to preview, then without
      `--dry-run`. Then `npm run build-levels` and commit the new level files. Today only 22 of 2,677
      level clues are reviewed AI clues; the rest are WordNet definitions, which makes levels harder.
- [ ] Play-test a few levels from each world on a real phone.

## Engineering

- [ ] CI green on the PR (lint, unit tests, build; generator tests).
- [ ] `cd web && npm run build && npm run e2e` passes locally; skim the screenshots.
- [ ] Optional, recommended: CloudFront response headers policy (`docs/SECURITY.md`).
- [ ] Optional, recommended: move deploys to OIDC (`docs/OIDC-MIGRATION.md`).

---

## Launch

- [ ] Merge the PR to `main` (this deploys).
- [ ] Watch the "Deploy web" workflow finish green.
- [ ] Open the site on a phone: onboarding, play a turn, reload, go offline, reload again.
- [ ] Install it to the home screen and check the icon and splash.
- [ ] Existing players: confirm a pre-adventure save resumes as Canopy Gardens level 1, and the hint
      balance is unchanged.
