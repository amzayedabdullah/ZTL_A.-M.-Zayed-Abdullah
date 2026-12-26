# Verification · 26 December 2026

Production URL [bidforge-ztl.vercel.app](https://bidforge-ztl.vercel.app) · Vercel deployment dpl_HUSxJS1gc3FG6MNQp7UjDDhdPp85.

## Results

- The expanded browser workflow checks spotlight navigation, mandatory reviewer confirmation for both evidence repairs, the resulting 70% readiness and continuing submission block, a three-claim draw, restoration of all twelve checks and navigation through eight slides.
- The first production rerun exceeded the original 5.5-second navigation timeout on /architecture. The test now allows 30 seconds for navigation. Interaction assertions retain their original timeout.

- Vite production build passed locally and on Vercel. The local build reported ignored React client directives from Lucide. This SPA is client-rendered.
- Node test runner passed 18 of 18 domain tests in engine.test.js. These include empty inputs, traceability, ranking, weights, overrides, expiry, approvals, invalid citations, checklist, amendments, deadline, generation and CSV escaping.
- Playwright smoke.js passed locally and over production HTTPS in fresh Chrome profiles. The suite selected a guided demo, edited the matrix, persisted changes across reload, linked and unlinked evidence, rejected invalid weights, regenerated drafts, reopened approval on edit, repaired both climate blockers, recorded a synthetic submission, compared an amendment, downloaded and inspected CSV and verified an audit entry.
- The same runs exercised a new opportunity and actual TXT, generated text PDF and minimal DOCX XML archive inputs. Empty, oversized, unsupported and malformed examples were rejected. A script-like opportunity title remained data. No page or console errors remained on the final run.
- Direct loads returned 200 and rendered an article with no page-level horizontal overflow at 390 × 844 on the 24 paths in smoke.js, including /features, /app, /demo-user, /demo-admin, /prompt, /documentation, /presentation, /pitchdeck, /security, /architecture, /admin, /data and /audit. Desktop and mobile dashboard screenshots were visually inspected.
- npm audit reported zero known vulnerabilities at check time. A targeted build scan found no matching common API token or private key patterns. The production /features response included CSP with self-hosted scripts and frame-ancestors none, HSTS, nosniff, no-referrer and camera, microphone and geolocation restrictions.
- Manual verification steps for claims 01–12 are on [/features](https://bidforge-ztl.vercel.app/features). Admin reset restores independent examples. The browser suite tests the underlying workflows together. It does not automate every wording or visual detail of each instruction.

## Scope

The project uses JavaScript with no separate type-check or lint configuration. No penetration test, accessibility certification, cross-browser matrix, malware analysis, external model evaluation, printer driver or procurement portal test was performed. Authentication, server access control and remote synchronization do not apply to this local demo. No claims of regulatory certification, model accuracy or measured savings are made.
