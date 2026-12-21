# 🔒 Sakinah: A Private Support App That Never Phones Home

**A confidential companion app for members of a faith-based behaviour-change programme, run by a UK community charity.** Everything is encrypted on the user's own phone. The app makes zero network requests and keeps no account, server or analytics. If the phone is lost, a PIN protects it; if someone walks in, one tap makes it vanish.

🔗 **[Try the live prototype](https://aamir-u-hamza.github.io/Portfolio/03-sakinah-private-recovery-app/app/)**: open it, set any PIN, and explore. Your data never leaves your browser.

---

## Why it's built like this

People who join a confidential support programme need help at 1am, when they're alone, and they need to be sure **nobody can ever see their data**: not a family member, not the charity, not a hacker. So privacy isn't a feature here; it's the architecture.

| Threat | Design answer |
|---|---|
| Server breach | There is no server. No `fetch`, XHR, WebSocket or beacon anywhere; the CSP sets `connect-src 'none'` |
| Someone picks up the phone | PIN lock, AES-GCM encryption with a PBKDF2 key (250,000 iterations), 60-second auto-lock |
| Someone walks in | Quick exit: a button, a triple-tap or Escape jumps straight to a weather page |
| The name gives it away | A neutral name and icon, nothing in notifications, and banned words never appear in the UI |
| Shame-driven drop-out | No streak counter that resets to zero; a setback is never shown in red or called a failure |

## Features

- **"I need a moment"**: a 7-step guided reset with a 10-minute timer, available offline in one tap
- **Nightly reflection**: five taps plus an optional note
- **Patterns**: a 90-day heatmap, day-of-week chart and gentle correlations, so users spot their own triggers
- **My Plan**: the programme worksheet, autosaved and encrypted
- **Library and crisis numbers**, fully offline
- **Export** to plain text, and **delete everything** for real
- Dark and light themes that follow the system setting

## Repository contents

| Path | What it is |
|---|---|
| [`app/index.html`](app/index.html) | The entire app: one file, no dependencies, no build step |
| [`docs/01-product-requirements.md`](docs/01-product-requirements.md) | Product requirements: jobs to be done, design rules, scope |
| [`docs/02-privacy-and-threat-model.md`](docs/02-privacy-and-threat-model.md) | Technical guide: threat model, data flows, GDPR position |
| [`docs/03-build-and-deploy-options.md`](docs/03-build-and-deploy-options.md) | Build and deployment options, go-live checklist |

## Verified

- ✔ JavaScript syntax valid (`node --check`)
- ✔ Encryption round-trip correct, and a wrong PIN throws
- ✔ Key derivation takes ~120 ms on desktop
- ✔ Zero network requests (the only URLs are the SVG namespace and the quick-exit destination)
- ✔ `noindex`, `no-referrer`, strict CSP

## Status

Working prototype. Before go-live, the programme still needs: content sign-off by the charity's trustees and religious lead, device testing, a PWA manifest and service worker for home-screen install, and a data protection impact assessment.

## Tech stack

`JavaScript (vanilla)` · `Web Crypto API (AES-GCM, PBKDF2)` · `HTML5` · `CSS` · `Content Security Policy` · `localStorage`

## Skills demonstrated

Privacy-by-design architecture · Threat modelling · Applied cryptography (Web Crypto) · Offline-first web apps · Trauma-informed UX · Product requirements writing

## Code composition

JavaScript ~73% · CSS ~18% · HTML ~9%
