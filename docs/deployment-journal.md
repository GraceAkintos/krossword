# Krossword!: Deployment Journal

## 2026-12-16: Project setup
**What I did:** Checked my Node/npm/Git versions and created a Git repository.
**Why:** Version control is the foundation of everything else (CI/CD, collaboration, rollbacks).
**What I learned:**
- Git only commits files saved to disk; an unsaved editor tab is invisible to it
- Github repo names can't contain '!' so the brand is "krossword!" but the repo is 'krossword'
- Github redirects old URLs after a repo is renamed

## 2026-12-18: AWS account set up securely
**what I did:**
- Created an AWS account using the new sign-up experience (Github sign-in, project in us-east-2)
- Turned on MFA for both github and my AWS Builder ID, with backup methods and recovery codes
- created a zero spend budget alert before creating any resources
**Why:**
- The login that owns the account is the most valuable target; MFA stops a stolen password from being enough.
- Since my GitHub login can access AWS, securing GitHub also secures AWS.
- A budget alert catches unexpected costs early.
**Decisions and trade-offs:**
- Chose the AWS Free plan: it can't charge me, but it ends after 6 months or when credits run out, so I must upgrade before then if the game is live.
- Chose S3 + CloudFront + GitHub Actions over AWS Amplify: Amplify is faster to set up but hides the parts I want to learn, and doesn't clearly support real-time duels.
- Using one project for now; real teams often use separate accounts for dev and prod.
**Problems I hit:**
- The MFA email code didn't arrive and I ran out of attempts. I waited for the lock to clear and tried again.
**What I learned:**
- AWS's new sign-up has no root user; a Builder ID owns project accounts inside an organization that AWS manages.
- Free Tier: $100 credits at sign-up, up to $100 more, plus always-free allowances.
- Budgets without automatic actions are free.
**Interview talking point:** "Before creating any resources, I secured the account with MFA and set a zero-spend budget alert, and I chose to build hosting by hand rather than use Amplify so I'd understand each layer."

## 2026-12-18: First deploy, live on AWS with HTTPS

**What I did:**
- Created a React + TypeScript app with Vite in a `web/` folder (monorepo layout: `web/`, later `backend/` and `infra/`).
- Ran `npm run build` and `npm run lint`, and added a root `.gitignore` that blocks `.env` files.
- Created a private S3 bucket (Block Public Access on) and uploaded the `dist/` build.
- Created a CloudFront distribution with the S3 bucket as its origin, using Origin Access Control (OAC).
- Set the default root object to `index.html`. The site is live at https://d3uoxoi2382hv1.cloudfront.net/

**Why:**
- Deploy early: real teams put a "walking skeleton" online first, so every later feature ships through a working pipeline.
- A private bucket plus OAC means only my CloudFront distribution can read the files (least privilege).
- CloudFront gives HTTPS (required for PWAs) and fast loading worldwide from edge locations.

**Decisions and trade-offs:**
- Chose pay-as-you-go CloudFront: the always-free tier (1 TB, 10M requests a month) covers us, and flat-rate plans aren't available on Free Tier accounts.
- Didn't enable WAF: it costs money monthly and isn't needed yet.
- Using the free cloudfront.net address for now; a custom domain can be added later.

**How I verified it:**
- The S3 object URL returns AccessDenied (the bucket is private).
- The CloudFront URL loads over HTTPS on my laptop and iPhone; http:// redirects to https://.

**What I learned:**
- The `dist/` folder from `npm run build` is what gets deployed, not the source code.
- Never commit `node_modules`; always commit `package-lock.json`.
- Modern browsers no longer show a padlock for HTTPS; they only warn when a site isn't secure.

**Interview talking point:** "I host the frontend in a private S3 bucket behind CloudFront with Origin Access Control, so the bucket is never publicly reachable, and CloudFront handles HTTPS and global caching."

## 2026-12-23: CI/CD, automatic deploys with GitHub Actions

**What I did:**
- Created a least-privilege IAM policy (`krossword-deploy-web`): it can only list/write my site bucket and invalidate my one CloudFront distribution.
- Created an IAM user (`krossword-github-deploy`) with no console access and only that policy, and stored its access key in GitHub Secrets.
- Stored non-secret config (Region, bucket, distribution ID) as GitHub repository Variables.
- Wrote `.github/workflows/deploy-web.yml`: on push to `main` (only when `web/` changes) it runs `npm ci`, lint, build, `aws s3 sync --delete`, then a CloudFront invalidation.

**Why:**
- Manual uploads are slow and error-prone; with CI/CD every change ships the same way.
- Lint and build act as a quality gate: if either fails, nothing gets deployed.
- One narrowly scoped identity per pipeline limits the damage if a key leaks.

**Decisions and trade-offs:**
- Used an IAM user access key instead of OIDC: my account type needs "advanced features" for OIDC identity providers, and activating them is one-way. Plan: migrate to OIDC (no stored keys) later.
- Pushing straight to `main` for now; branch protection with pull requests comes later.

**Problems I hit:**
- Put the distribution ID where the account ID belonged in the policy ARN. Fixed by copying the full ARN from the CloudFront distribution's General tab.
- Ran `npm` from the repo root and got ENOENT; `package.json` lives in `web/`.

**How I verified it:**
- First run all green; secrets showed as `***` in the logs.
- Changed the title and heading to "Krossword!", pushed, and saw it live on laptop and iPhone within ~2 minutes.

**What I learned:**
- An ARN contains both the account ID (who owns it) and the resource ID (which one).
- `npm ci` installs exactly what's in the lockfile, which keeps CI builds repeatable.
- Invalidating `/*` counts as one path (1,000 free paths per month).

**Interview talking point:** "Every push to main is linted, built and deployed to S3/CloudFront by GitHub Actions, using a least-privilege IAM identity scoped to one bucket and one distribution. My next step is replacing the stored key with OIDC."

## 2026-12-24: Installable PWA with offline support

**What I did:**
- Added `vite-plugin-pwa`, which generates the web app manifest and a Workbox service worker during the build.
- Added my Sprouting Tiles brand kit to `brand/`, and its icons (192, 512, maskable, apple-touch, favicons) to `web/public/`.
- Added iPhone and theme tags to `index.html`. Renamed the app to Krossworld!

**Why:**
- A PWA installs from the browser with no app store, works offline and loads fast from the cache, which suits a mobile-first game.
- `autoUpdate` means installed apps pick up each new deploy instead of getting stuck on an old version.

**Decisions and trade-offs:**
- Used a plugin built on Workbox instead of writing a service worker by hand, because hand-written caching logic is easy to get wrong.
- Used the hand-designed maskable icon from my brand kit instead of auto-generated padding.

**How I verified it:**
- `dist/` contains `sw.js` and `manifest.webmanifest`, and the CI deploy went green.
- Added to my iPhone home screen: it shows my icon, opens full screen, and loads in Airplane Mode.

**What I learned:**
- A PWA needs HTTPS, a manifest and a service worker.
- iOS reads the home-screen icon from `<link rel="apple-touch-icon">`, not from the manifest.
- Maskable icons keep the artwork inside a safe zone so Android can crop them to any shape.

**Interview talking point:** "The app is a PWA: a Workbox service worker precaches the build for offline play and updates automatically, and every push deploys through GitHub Actions to S3/CloudFront."
