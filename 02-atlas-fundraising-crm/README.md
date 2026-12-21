# 🗺️ Atlas CRM: 4,349 UK Organisations Turned into a Fundraising Pipeline

**A complete fundraising CRM in a single web page.** It maps every UK masjid, Islamic centre and madrasah on the public charity registers onto an interactive map, then lets a volunteer team run the whole appeal from it: pipeline, gifts, Gift Aid, consent, letters and reports. I built it for a UK non-profit's community-centre appeal, and it's live and in use.

🔗 **[Try the public demo](https://aamir-u-hamza.github.io/Portfolio/02-atlas-fundraising-crm/demo/)** (full public dataset, map and filters; no sign-in) · **[Live team app](https://claude.ai/artifact/MMJxmnfFJnKeoYqA2zG9XJ)** · 📖 **[User manual](https://claude.ai/artifact/VH28v5T54gXpUVGnJpkdb8)**

> Anyone can browse the directory and map. CRM records are only visible to signed-in Contributors and Editors.

---

## What it does

| Area | Features |
|---|---|
| **Directory & map** | 4,349 organisations from public registers, income for the last 3 years and trend, Leaflet map with council boundaries, filters by region, type and capacity |
| **Pipeline** | Stages, ask amounts, owners, tags, next actions, opportunities with confidence scores, pledges, events |
| **Income** | Gifts with receipts, campaigns and funds; CSV import with one-click undo |
| **Gift Aid** | Donor declarations, an HMRC-ready claim schedule (one row per gift) and marking gifts as claimed |
| **Compliance** | Per-channel consent with an audit log (UK GDPR / PECR / Fundraising Code), privacy policy page, role-based access |
| **Documents** | 18 letter and form templates (appeal requests, thank-yous, Gift Aid declaration), exported as Word files |
| **Operations** | Service-desk tickets, Ramadan appeal checklist, reports, light/dark theme, phone layout |

## How it's built

```
Charity Commission + OSCR registers, mosque directory, postcodes.io API
        │  scripts/build.py  ── classify, geocode, 3-year income trend
        ▼
site/data.json  (public dataset, published in demo/)
        │  scripts/build_site.py ── inline Leaflet CSS + data into the template
        ▼
atlas.html  ──▶ published as a single-page app
        │
        └── page database (collections: crm, consent, giftaid, accounts, settings…)
            with per-collection read/write rules: Contributors vs Editors vs own-records-only
```

- **One source of truth:** [`src/scripts/template.html`](src/scripts/template.html) holds all the HTML, CSS and JavaScript (~300 KB, no framework).
- **Security:** every value is escaped (`esc()`) before it reaches HTML; Gift Aid personal data is readable only by the owner and Editors.
- **Stable IDs:** permanent organisation IDs that are never renumbered, and separate ID ranges for directory records and user-created accounts.
- **Tested:** 20 headless-browser test scripts (jsdom / Playwright) covering every tab, reports, Gift Aid, accounts, dark mode, phone layout, plus regression tests from an independent code review.

📘 **[Technical guide / maintenance manual](MAINTENANCE.md)** covers the data model, access rules, compliance calendar, release process (CI/CD and ALM) and known technical debt.

## Repository contents

| Path | What it is |
|---|---|
| `src/scripts/template.html` | The app: all HTML, CSS and JavaScript |
| `src/scripts/build.py` | Builds the organisation dataset from the public registers |
| `src/scripts/build_site.py` | Inlines assets and data into the published page |
| `src/scripts/scan.py` | Scans organisation websites for appeal and collection pages |
| `src/scripts/policy.html` | Privacy policy page |
| `src/tests/*.js` | Headless-browser test suite |
| `MAINTENANCE.md` | Technical guide |

## Data

The public demo in [`demo/`](demo/) ships the full generated dataset: 4,349 organisations built from the Charity Commission and OSCR registers (Open Government Licence) and a public mosque directory, plus ONS council boundaries and GeoNames place names. It contains public organisation details only. CRM records, Gift Aid donors and personal data live in the team app's access-controlled database and are never in this repo.

## Tech stack

`JavaScript (vanilla)` · `HTML5` · `CSS` · `Leaflet` · `Python` · `jsdom` · `Playwright` · `Claude Code` · `Claude artifacts (hosting + database)`

## Skills demonstrated

Full-stack web development · Data engineering (ETL from public registers, geocoding) · Role-based access design · UK GDPR / PECR compliance by design · Automated testing · Release management · Technical documentation

## Code composition

JavaScript ~72% · HTML ~13% · CSS ~11% · Python ~5%
