# Security review

Reviewed 27 December 2026 on branch `feat/krossworld-adventure-release`.

## Attack surface

Krossworld! is a static single-page app: HTML, JS, CSS, fonts and images served from a private S3
bucket through CloudFront (Origin Access Control). There is no backend, no API, no login and no
user-generated content shared between people. The only input is a local display name.

| Area | Finding | Status |
| --- | --- | --- |
| Secrets in frontend | None. No API keys or tokens in `web/`. The Claude API is used only by the offline generator on the developer's machine via `ant auth login`; credentials never enter the repo. | OK |
| Secrets in repo | `.env*` ignored; scanned the branch for key patterns (Anthropic, AWS access keys) and personal emails: none. | OK |
| XSS | All text, including the display name and puzzle clues, is rendered by React as text. No `dangerouslySetInnerHTML`, `eval` or `innerHTML`. Names are stripped of control/format characters and capped at 16 characters (`cleanName`). | OK |
| Stored data tampering | Every `localStorage` value is parsed defensively (`parseProgress`, `parseProfile`, `parseSettings`, `parseHints`, `isGameState`); bad data falls back to defaults instead of crashing. Tampering only affects the player's own device. | OK |
| Content Security Policy | Production builds include a meta CSP: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`. No inline scripts or third-party origins are needed. | Added |
| Clickjacking | `frame-ancestors` can't be set by a meta tag. Recommend a CloudFront response headers policy (below). Impact is low: there are no account actions to trick a user into. | Recommendation |
| Referrer leakage | `<meta name="referrer" content="no-referrer">`. External links use `rel="noreferrer"`. | Added |
| Service worker | Workbox `generateSW` precaches only same-origin build files; `autoUpdate` replaces old caches on deploy. No runtime caching of third-party requests. | OK |
| Dependencies | `npm audit --omit=dev`: **0 vulnerabilities** (web and generator). Full audit: 4 moderate advisories in `glob`/`minimatch`, reached only through `workbox-build` at build time (dev dependency). The suggested fix downgrades `vite-plugin-pwa` to 1.x, so it is not applied; revisit when the plugin updates. | Accepted (dev-only) |
| CI/CD | Deploy workflow has `permissions: contents: read`, runs only on `main`, and uses a least-privilege IAM user limited to one bucket and one distribution. Long-lived access keys are the main weakness: see `OIDC-MIGRATION.md`. | Recommendation |

## Recommended CloudFront response headers policy (not applied)

Changing live infrastructure needs the owner's approval, so this is a recommendation only. A custom
response headers policy on the distribution costs nothing extra.

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload   (only if every subdomain is HTTPS)
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
X-Frame-Options: DENY
```

Also recommended: cache `index.html` and `sw.js` with `Cache-Control: no-cache` so updates reach
players promptly (hashed assets can stay long-lived).
