# Nusratul Islam Fundraising CRM: maintenance guide

This guide lists everything in the CRM that goes out of date. For each item it says what triggers an update, where the code or data lives, and how to check the change. Read it before any update, and update this file in the same change as the code.

Live page: <https://claude.ai/artifact/MMJxmnfFJnKeoYqA2zG9XJ> · Team guide: <https://claude.ai/artifact/VH28v5T54gXpUVGnJpkdb8> · Last reviewed: 4 December 2026

---

## 1. Still to fill in (placeholders in the live app)

These are known gaps, not future maintenance. Close them before the CRM is used widely.

- [ ] **Charity number.** `LH` in the template prints `Registered charity no. [Charity number]` on every letter. Fill it in, or remove the line if the masjid isn't a registered charity.
- [ ] **HMRC charity reference and Charities Online access.** These are needed before any Gift Aid claim (see 4.4).
- [ ] **Impact report.** An Editor adds the public link (and optionally the PDF) on the Documents page. Until then, letters say "available on request".
- [ ] **Case for support and grant letter figures.** `TEMPLATES` → `case-support` and `foundation-grant` contain `[total]`, `[raised]` and `[amount]` placeholders.
- [ ] **Privacy policy approval.** The policy page shows "Draft for committee approval". Remove that banner once it's approved.
- [ ] **MuslimsInBritain permission** to reuse their mosque directory (register data is under the Open Government Licence).

---

## 2. How the app is built

| Part | File | Notes |
|---|---|---|
| Page source (all HTML, CSS and JavaScript) | `scripts/template.html` | **The single source of truth.** The `.js` files beside it (`crm.js`, `fund.js`, `giftaid.js`, `impact.js` …) are copies of sections already merged into the template. Edit the template, not them. |
| Map stylesheet | `scripts/leaflet.css` | Inlined at build time in place of `/*LEAFLET_CSS*/`. Must match the Leaflet version loaded from cdnjs. |
| Organisation data | `site/data.json` | 4,349 records built by `scripts/build.py` from the public registers, plus legal form (`lf`), website-scan hits (`fp`) and the 3-year trend (`tr`). |
| Council boundaries | `site/districts.json` | ONS Local Authority Districts (May 2024), simplified. |
| Map place names | `site/places.json` | GeoNames UK towns, cities and neighbourhoods. |
| Images | `site/img/` | Logo, masjid photos and service icons from nusratulislam.org. |
| Permanent IDs | `../nim-ids.json` | Maps each record to its NIM ID. **Never delete or renumber.** |
| Website scan | `scripts/scan.py`, `site/website-scan-*.json` | Finds collection and appeal application pages. |
| Build | `scripts/build_site.py` | Writes `site/atlas.html` (published) and `../UK-Masjid-Fundraising-Atlas.html` (offline copy, needs `../img`). |
| Spreadsheet export | `../uk-masjid-madrasah-foundations.csv` | Directory with NIM IDs. Regenerate after each data refresh. |
| Blank Word templates | `../templates/*.docx` | Exported from `TEMPLATES`. Regenerate whenever letters change. |
| Tests | `tests/*.js` | Headless-browser checks (section 6). |

### Data stored in the page's database (not in GitHub)

Back these up before any change that renames a field (section 6, "Backups").

| Collection / document | Holds | Read | Write |
|---|---|---|---|
| `crm/<NIM ID>` | stage, ask, owners, tags, next action, access fields, notes, gifts (income), opps, pledges, events | Contributors and Editors | Contributors and Editors |
| `consent/<NIM ID>` | overall status, channels, method, dates, evidence, change log | Contributors and Editors | **Editors only** |
| `settings/main` | `targets {"2026":…}`, `impact {url, fileId, name, at, by}` | Contributors and Editors | **Editors only** |
| `imports/<IMP-…>` | CSV import batches (for undo) | Contributors and Editors | **Editors only** |
| `tickets/<user id>` | that person's service desk tickets | Contributors and Editors | Own only (Editors all) |
| `ticketStatus/<SD-…>` | ticket status and reply | Contributors and Editors | **Editors only** |
| `checklists/ramadan-2027/items/<id>` | checklist ticks, removed items, custom tasks | Contributors and Editors | Contributors and Editors |
| `giftaid/<user id>` | Gift Aid donor details (**personal data**): `entries {<gift id>: {nim, title, first, last, house, pc, nonUK, spons, agg, declDate, claimRef, claimDate}}` | **Own only; Editors all** | **Own only; Editors all** |
| `accounts/<NIM id>` | Accounts added in the CRM (**personal data for individuals**): `{kind:"individual"\|"organisation", title, first, middle, last, prefName, suffix, employer, gaDecl, gaDeclDate \| name, orgType, legal, charityNo, companyNo, contact, web, reg, addresses[{type, house, street, town, pc, country, preferred}], phones[{type, number, preferred}], emails[{type, address, preferred}], inactive, createdAt, createdBy, updatedAt, updatedBy}` | Contributors and Editors | Contributors and Editors (deactivate: Editors, in the page) |
| `overrides/<NIM id>` | Editors' corrections to directory organisations: `{addresses[], phones[], emails[], web, contact, at, by, history[]}` | Contributors and Editors | **Editors only** |
| `counters/accounts` | `{next}`: the next NIM ID for a new account. Claimed with a lease so two people never get the same number | Contributors and Editors | Contributors and Editors |
| Uploaded files (assets) | the impact report PDF | People in your Claude organisation only | **Editors only** |

### Record fields (`crm/<NIM ID>`)

```text
stage, ask, next, nextDate, owners[user ids], tags[], codes[] (constituent codes), access, accessLink, slots, appealContact, accessNotes, at, by, name
notes[]   {id, text, at, by, editedAt, editedBy}
gifts[]   {id, date, amt, kind, pay, appeal, camp, fund, fr, rcpt, rcptNo, ga, gad, gaClaim, gaClaimDate, ref, link, via (NIM id it came through), note, status:"Received", src, imp, editedAt, editedBy}
opps[]    {id, name, type, amt, conf(0-10), status, camp, fund, fr, gtype, ga, askDate, date, note, incomeId}
pledges[] {id, name, amt, status, camp, fund, fr, gtype, ga, askDate, date, note, incomeId}
events[]  {id, name, date, kind, status, raised, att, note, editedAt, editedBy}
```

Opportunities and pledges also carry `editedAt`/`editedBy` once edited. A Gift Aid entry for an **individual account** is stored as `{nim, acct:true}`: `donorOf()` reads the name and home address live from `accounts/<id>`, so the HMRC schedule always uses the current details.

**NIM ID ranges.** Directory records: NIM10001 upwards, assigned by the data refresh from `../nim-ids.json`. Accounts created in the app: **NIM50001 upwards** (`ACCT_START`), from `counters/accounts`. Keep the directory below NIM50000 so the two ranges never meet.

If you rename or remove a field, write a one-off migration that rewrites existing documents, or old records will silently lose that value. Gift ids link income lines to Gift Aid donor entries, so never regenerate them.

### Capabilities and access rules (re-send exactly when publishing)

The page's permissions are declared at publish time. If a publish passes any `capabilities`, it **replaces** the whole set, so always send the full list:

```json
{
  "db": { "rules": [
    { "path": "", "read": "interact", "write": "interact" },
    { "path": "consent", "read": "interact", "write": "admin" },
    { "path": "settings", "read": "interact", "write": "admin" },
    { "path": "imports", "read": "interact", "write": "admin" },
    { "path": "ticketStatus", "read": "interact", "write": "admin" },
    { "path": "tickets", "read": "interact", "write": "admin" },
    { "path": "tickets/{self}", "read": "interact", "write": "interact" },
    { "path": "giftaid", "read": "admin", "write": "admin" },
    { "path": "giftaid/{self}", "read": "interact", "write": "interact" },
    { "path": "overrides", "read": "interact", "write": "admin" }
  ] },
  "user": { "scopes": ["profile"] },
  "downloads": true,
  "assets": {}
}
```

`interact` = Contributor, `admin` = Editor or owner. Publishing **without** `capabilities` keeps the stored set unchanged, which is the safe default for ordinary code changes.

---

## 3. Maintenance calendar

| When | Task | Section |
|---|---|---|
| Weekly | Triage service desk tickets | 5.11 |
| Monthly (Editors) | Review Gift Aid "need fixing" rows; claim when worthwhile | 4.4 |
| Quarterly | Refresh register data and the CSV export; re-run the website scan; review who has access and who is an Editor | 5.5, 5.6, 5.11 |
| Each April | Set the new yearly target; roll the income years once most charities have filed; check the Gift Aid claim deadline for the oldest unclaimed year | 5.3, 4.4 |
| Each year (by November) | Set the next Ramadan dates, checklist key and labels; update campaign names | 5.3 |
| Each year (November) | Review the privacy policy, consent options, PECR wording and HMRC Gift Aid rules against current guidance; bump the policy version | 4.1–4.4 |
| When the impact report is published | Update the link and PDF; update "about" text and figures in letters | 5.2 |
| When the law or guidance changes | Consent, policy, letters, Gift Aid wording and HMRC schedule format | section 4 |
| When the masjid's details change | Contact details, charity number, website links, services, images | 5.2 |
| When a campaign or service changes | Campaign panels, service cards, `SERVICES`, templates, Q&A | 5.2, 5.8 |
| When a dependency is updated | Leaflet, fonts, artifact runtime | 5.9 |

---

## 4. Compliance items (highest risk; check every year)

### 4.1 Consent and contact rules (UK GDPR, PECR, Fundraising Code)

| Item | Where | Trigger | Verify |
|---|---|---|---|
| Overall consent options and hints | `C_OVERALL`, `C_OVERALL_HINT` | ICO or Fundraising Regulator change, or committee decision | Consent tab; `consentSummary()` maps each option to ok / warn / stop |
| Per-channel options and channels | `C_CH_OPTS`, `C_CHANNELS`, `C_OK`, `C_STOP` | New channel or rule change | Badge colours; Consent report columns |
| How-obtained options | `C_METHODS` | Process change | Consent tab |
| Consent review period (24 months) | Consent change handler (`setMonth(...+24)`) and policy section 7 | Policy change | A new consent date sets the right review date |
| Email and text rules by legal form | `consentHtml()` → `pecr` text; policy section 4 table | ICO guidance update. **The ICO's business-to-business guidance was under review after the Data (Use and Access) Act 2025** | Consent tab for an incorporated and an unincorporated charity |
| Charitable purposes soft opt-in | Policy section 4; Q&A "Can I email any masjid" | ICO guidance update | Policy page |
| Opt-out lines in letters and emails | `PRIV` and the email templates in `TEMPLATES` | Guidance change | Documents page preview |
| Fundraising Code references | Policy sections 5–8, Q&A | New Code edition | Links still work |

### 4.2 Privacy policy page

| Item | Where |
|---|---|
| Draft banner, version and date | `<article id="viewPolicy">` → "Draft for committee approval · version 1, 30 November 2026" |
| Next review date | Policy section 10, "Next review due: November 2027" |
| Data inventory table | Policy section 2. **Add a row whenever you store a new kind of personal data** (the Gift Aid donor row was added December 2026) |
| Retention periods | Policy section 7 (notes 3 years without contact, consent records 2 years after contact ends, Gift Aid and gifts 6 years) |
| Sources and links | Policy "Sources" list; check they still resolve |

### 4.3 Personal data held (keep this list current for your data protection impact assessment)

| Data | Where | Who sees it |
|---|---|---|
| Named contacts and notes | `crm/*` notes, `appealContact` | Contributors and Editors |
| Consent records | `consent/*` | Contributors and Editors (Editors change) |
| Individual supporter accounts: names, addresses, phones, emails, codes, Gift Aid declaration | `accounts/*` (kind individual) | Contributors and Editors |
| Corrected contact details for directory organisations | `overrides/*` | Contributors and Editors (Editors change) |
| Gift Aid donor names and home addresses (organisation gifts) | `giftaid/*` | The fundraiser who entered them, and Editors |
| Fundraisers' identities | user ids in `owners`, `by`, tickets | Team members, shown by Claude account name |
| The "Your name" box | Browser storage on each device (`localStorage.docName`) | That device only. `validName()` rejects anything that isn't a name |

Because Editors can see every Gift Aid donor, keep the Editor list small and review it every quarter.

### 4.4 Gift Aid and HMRC

| Item | Where | Trigger | Verify |
|---|---|---|---|
| HMRC schedule column order and formats | `hmrcRow()`: Title · First name · Last name · House · Postcode · Aggregated · Sponsored · Date `DD/MM/YY` · Amount `0.00` | HMRC updates its schedule (check "Updates to this page" on GOV.UK each year) | Paste copied rows into a fresh HMRC `.ods`; its own checks must pass. `tests/gift-aid-hmrc.js` |
| HMRC field limits | `gaProblems()`: title 4, names 35 (no spaces in first name), house 40, UK postcode, aggregated line £1,000 (gifts of £20 or less) | HMRC rule change | Same as above |
| 1,000-row limit per claim | `hmrcAction("hmrcDl")` splits downloads | HMRC rule change | Download with more than 1,000 rows |
| Guide text, deadlines, GASDS note | `HMRC_GUIDE_HTML` (includes "Checked 1 December 2026") | Each annual review | Reports › HMRC Gift Aid schedule › guide |
| HMRC links | `HMRC_SCHEDULE_URL`, `HMRC_GUIDE_URL`, `CHARITIES_ONLINE_URL` | GOV.UK moves pages | Links open |
| Gift Aid statuses | `GA_OPTS`; `GA_ELIG`, `gaClaimed()` | New status needed | Gift Aid report and Fundraising Gift Aid panel |
| Declaration wording | `TEMPLATES` → `gift-aid` (HMRC model wording) | HMRC changes the model declaration | Compare with HMRC's current wording before printing |
| Claim deadline | 4 years from the end of the financial period the gift was received in (tax year for trusts; accounting period for CIOs and companies) | Annually | Claim the oldest year first |
| Masjid's HMRC status | HMRC charity reference, Charities Online authorised official | When officials change | Can sign in to Charities Online |

The Gift Aid Small Donations Scheme (cash gifts of £30 or less, no declaration) isn't built in. It needs HMRC's separate GASDS schedule.

---

## 5. Everything else to keep current

Search `scripts/template.html` for the names in `code` to find each one.

### 5.1 How to change something safely

1. Make the change in `scripts/template.html` (and data files if needed).
2. Update this guide and the Q&A (`QA`) if users will notice the change.
3. Build, test and publish (section 6).

### 5.2 The masjid's own details and content

| Item | Where | Notes |
|---|---|---|
| Phone `[phone number]`, email `info@nusratulislam.org`, address `Pitt Street, Oldham OL4 1AL` | `LH`, `TEMPLATES`, `PRIV`, policy page, `QA`, service desk notes, `HMRC_GUIDE_HTML` | **About 15 copies.** Search for each value and change all of them (or fix technical debt item 1) |
| Charity number | `LH` | Section 1 |
| Organisation and appeal names | `ORGNAME`, `APPEAL` | Used in every template and the Gift Aid declaration |
| Donation link | `GIVE`; hero "Donate page" link; services panel | Givebrite URL |
| About text ("over 50 years", "500 students", Beacon finalist) | `ABOUT`; `SERVICES` (Madrasah line); services panel; hero text | Update from each impact report |
| Services listed in letters | `SERVICES`, `SITE`; `MORE()` adds them to the appeal, partnership, grant, sponsorship, major-donor and case-for-support letters | Keep in step with nusratulislam.org/services |
| Impact report | Documents page (Editors) → `settings/main.impact`; `impactLine()` adds the link to 9 templates | Replace yearly. The uploaded PDF is only downloadable inside your organisation, so letters need the **public** link |
| Service cards and campaign panels | `<section id="services">` (9 cards; Beacon, Alimiyyah and Donate panels) | **"2026 finalist" and "Alimiyyah, starting January 2027" will expire** |
| Website links | Service cards, policy section 1 | Check every quarter; pages can move |
| Logo and photos | `site/img/` | Replace files with the same names, then re-publish them with the page |

### 5.3 Dates that expire

| Item | Where | Task |
|---|---|---|
| Ramadan start, Eid, checklist key | `RAMADAN`, `EID`, `RKEY` | Set from moonsighting announcements each year. **A new `RKEY` (for example `ramadan-2028`) starts a fresh checklist**; the old one stays in the database |
| Ramadan checklist tasks and timing | `RAM_ITEMS` `[group, id, text, daysBefore]` | Review after each Ramadan. Keep ids stable within a year |
| "Ramadan 2027" labels | Hero chip, `#ramPanel` heading, `CAMPAIGNS`, checklist text, report titles | Search for `2027` |
| Expected-date sentence | `renderRamadan()` → "Expected to begin…" | Update yearly |
| Three income-year columns | `YRS=["2023","2024","2025"]`, `fYear` filter options, column labels | Roll forward about 10 months after most charities' year ends |
| 3-year trend | Boot code (`trA`, `trB`, `trNew`) and `build.py` (`hist[-3:]`) | Definition: latest filed year compared with two filed years earlier. Keep both in step. `tests/trend-test.js` |
| Financial year | `fyOf()` (April to March) | Only if the masjid changes its year end |
| Yearly target | Fundraising page (Editors) | Each April |
| Website-scan date | `SCAN_DATE` | After each scan |
| Default campaign and fund | First item of `CAMPAIGNS` and `FUNDS` | When the main appeal changes |
| Text dates | Policy version line; `HMRC_GUIDE_HTML` "Checked …"; this guide's "Last reviewed" | At each review |

### 5.4 Business rules your committee may change

| Rule | Where |
|---|---|
| Capacity tiers (£50k / £250k / £1m) | `TIERS` |
| Donor levels (£1k mid-level, £10k major) | `levelOf()`; also mentioned in `QA` and the team guide |
| Stewardship stages | `STAGES`, `STAGE_HINT` (renaming a stage orphans records saved under the old name; migrate them) |
| Opportunity statuses and default likelihoods | `OPP_ST`, `OPP_W`; confidence override in `oppW()` (5/10 = 50%) |
| Pledge statuses and likelihoods | `PL_ST`, `PL_W` |
| Types and lists | `OPP_TYPES`, `GIFT_TYPES`, `PAY_METHODS`, `EVENT_KINDS`, `APP_TYPES`, `TAG_SUGGEST` |
| Constituent codes | `CODES` (Donor, Major donor, Regular giver, Prospect, Volunteer, Trustee, Committee member, Imam / scholar, Sponsor, Partner organisation, Staff, Supporter). Also listed in the `fCode` filter options in the filter bar: change both |
| Account types and options | `ORG_TYPES`, `LEGAL` (legal form drives the email and text rules), `ADDR_T`, `PH_T`, `EM_T`, `GA_DECL`; colours for each type in `TYPES` |
| Duplicate check | `dupCheck()`: same name and postcode, or same email |
| What can be edited | Edit forms: `giftForm`, `oppForm`, `pledgeForm`, `eventForm`, `notesHtml`. Claimed Gift Aid gifts lock amount, date and Gift Aid status; notes are editable by their author or an Editor |
| Suggested ask (1% of income) | `stewardHtml()` → `sug` |
| Fundraising access options | `ACCESS_OPTS`, `accessOf()` |
| Service desk lists | `T_CATS`, `T_PRIO`, `T_AREAS`, `T_ST` |
| Clickable headline figures | `KPI_ACT`. **Must stay in the same order as the figures in `render()`** |
| Signature name rules | `validName()`: 2–60 characters, up to 6 words, no `? ! : ; @` or web addresses |

### 5.5 Public data refresh (quarterly)

1. Download the sources:
   - Charity Commission: `ccewuksprdoneregsadata1.blob.core.windows.net/data/txt/publicextract.charity.zip` and `…charity_annual_return_history.zip`
   - OSCR: `oscr.org.uk/download/charity-register` (skip `Regulatory Type = Cross Border`)
   - MuslimsInBritain: `mosques.muslimsinbritain.org/MosquesNov26.csv`. **The file name changes with each edition**, so check their SatNav page.
2. Run `python3 -I scripts/build.py <downloads> <out>`, then assign NIM IDs from `../nim-ids.json`. Existing organisations keep their IDs; new ones get the next number.
3. Re-add legal form (`lf`) and website-scan results (`fp`), and recompute `tr` (last three filed years).
4. Check the record count, the top 25 by income, and a few known organisations.
5. Regenerate `../uk-masjid-madrasah-foundations.csv`.
6. Rebuild, test and publish, **including `data.json` in the published files**.

Things that break during a refresh:

- **ONS boundary names change.** Update `districts.json` when ONS publishes new boundaries, and check that every district name in `data.json` matches.
- **Directory-to-charity matches** use distance and name. Spot-check the "Charity record" line on profiles.
- **Charities removed from the register** disappear from `data.json`, but their CRM, consent and Gift Aid records remain under the old NIM ID. Keep them in `nim-ids.json`.

### 5.6 Website scan

`scripts/scan.py` finds collection and appeal application pages. The accept and reject patterns (`ACC`, `REJ`) were tuned in December 2026 to drop school "late collection" policies. Re-run it quarterly, review the new hits by hand, then update `SCAN_DATE`. The scan stores only URLs and link text, so treat everything it collects as untrusted.

### 5.7 Letters and documents

| Item | Where |
|---|---|
| 18 templates | `TEMPLATES` (`id`, `title`, `aud`, `kind`, `use`, `build(c)`). Keep `id`s stable; the profile's request letter uses `tplFor()` by organisation type |
| Letterhead and signature | `LH`, `SIGN` |
| Word file builder | `docxFrom()` and `zipStore()` (no external library). Re-test with `tests/documents.js` and open a file in Word after any change |
| Blank copies | Regenerate `../templates/*.docx` after changing letters |

### 5.8 Content

| Content | Where |
|---|---|
| Q&A (22 answers) | `QA`. Update whenever a feature changes |
| Reports (17) | `REPORTS` (the HMRC schedule report is added in the Gift Aid section; the Accounts report in the accounts section). Add a column when you add a field |
| CSV import column matching | `IMP_FIELDS`. Add patterns for new payment providers' exports |
| Team guide (Claude Doc) | Keep in step with the Q&A |

### 5.9 Light and dark themes

| Item | Where | Notes |
|---|---|---|
| Colour tokens | `:root` (light), `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]` (follow the device or Claude app), and `:root[data-ui="light"]` / `:root[data-ui="dark"]` (the header switch, which wins) | **Change a colour in every block it appears in.** `--warn` is for warning text; `--c2` (amber) and `--c5` (grey) are for marks only |
| Header switch | `#themeBtn`, `effTheme()`, `paintTheme()`; the choice is saved in browser storage as `uiTheme` | First visit follows the device; a tap sets light or dark |
| Map colours | `restyle()` runs when `data-theme` or `data-ui` changes | Canvas colours are read from the tokens |
| Fixed colours | The hero band, campaign cards, service tiles, Ramadan chip and Donate pill stay dark-photo or brand-yellow in both themes | Check their text contrast if you change them |
| Contrast targets | Text 4.5:1 or more; map and chart marks 3:1 or more | `tests/dark-mode.js` prints the table for both themes. Lowest text contrast in December 2026: 4.5:1 light, 5.4:1 dark |

### 5.10 Platform and dependencies

| Dependency | Where | Notes |
|---|---|---|
| Leaflet 1.9.4 (map) | `<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/…">` and `scripts/leaflet.css` | Upgrade both together; re-test the map |
| Google Fonts (Inter, Space Grotesk) | `<link>` at the top of the template | Fallback fonts are declared |
| Artifact runtime | Contract 0.2.99 (database, users, downloads, assets) | Pinned. Upgrade deliberately, then re-test everything |
| Download types | `.docx` letters, `.csv` reports and HMRC schedule, `.pdf` impact report | Other types are refused by the platform |
| Uploaded files | Impact report PDF (20 MB limit) | Only visible to people in your organisation |
| Build tools | Python 3 | `build_site.py` uses the standard library only |
| Test tools | `playwright@1.47.2`, `jsdom@24.1.3`; optional `python-docx` to check Word files | Pin versions in `package.json` |

### 5.11 Access and security (quarterly)

- Review the page's **Share** list. Remove anyone who no longer fundraises. Keep Editors to a minimum, because Editors can see every Gift Aid donor.
- People outside your organisation only see CRM data as **Editors**. Re-check this if your Claude plan changes.
- After every publish, check the access rules shown match section 2 (10 rules).
- Triage service desk tickets weekly. Close resolved ones.

---

## 6. Release process (CI/CD and ALM)

### How every change is made

Every change follows the same eight steps. `../CLAUDE.md` holds the same rule, so Claude Code sessions follow it automatically.

| Step | What happens | Done when |
|---|---|---|
| 1. Explore | Read the code the change touches, or have a read-only agent map it | Every dependent function and data path is known |
| 2. Plan | Written plan; user decisions asked up front | The user has approved the plan |
| 3. Code | Edit `scripts/template.html` using existing patterns (`esc()`, `saveCRM()`, stable ids) | It builds and `node --check` passes |
| 4. Test | New or extended test, plus the **whole** suite; screenshots for visual changes (phone and desktop, light and dark) | All tests pass with `errors []` |
| 5. Independent review | A separate reviewer checks the diff for correctness, security, privacy and data integrity. Each finding is verified; real ones are fixed and the suite is re-run | No open high or medium findings |
| 6. Publish | Diff the live page and merge outside edits, wrap in the live head, publish; if permissions changed, re-send all rules and test them at view and Contributor level | The live version is confirmed and test records are removed |
| 7. Document | This guide, in-app Q&A and privacy policy, user manual | Docs match the code |
| 8. Commit | Feature branch; source, tests and docs only; never personal data | The user has asked for it and the commit is on a branch |

```text
change request (service desk ticket or GitHub issue)
  → branch → edit scripts/template.html (+ data) → update MAINTENANCE.md / QA
  → python3 scripts/build_site.py
  → run tests → pull request with phone and desktop screenshots
  → publish to a STAGING artifact → 2 fundraisers test it
  → publish to the LIVE artifact → tag release + changelog entry
```

**Build.** From the `src` folder: `python3 scripts/build_site.py`.

**Publish.** Ask Claude to publish to the live artifact. The artifact server needs a **complete HTML document** as `index.html`, so wrap `site/atlas.html` in the live page's own head: copy everything before `<title>` from the live `index.html`, then the page, then `</body></html>`. Include `data.json`, `districts.json`, `places.json` and `img/*` only when they changed.
- Before publishing, check whether the live version has changed since your last publish (someone may have edited it in another session). Diff the live page against your previous build and merge any changes into `template.html` first. In December 2026, for example, the "Budgets, 3 years" tab was renamed "Organisation directory" this way.
- The artifact is shared publicly, so every publish passes `shared_live: "public"` and the artifact title.
- Change permissions separately, with the full set from section 2 (10 rules). Then check them with test records at view and Contributor level, and delete the test records.

**Tests.** Install `jsdom` and `playwright` first. The inputs differ by test:

- `smoke*.js`: `node tests/smoke.js <folder containing node_modules> <src folder>`
- all others: `node tests/<file> <folder containing node_modules> <path to UK-Masjid-Fundraising-Atlas.html> <output folder>`

| Test | Covers |
|---|---|
| `smoke.js` … `smoke7.js` | CRM tabs, consent, pipeline, help desk, CSV import, filters |
| `fundraising-access.js`, `documents.js`, `letters-services.js` | Fundraising access, all Word templates, services and impact link in letters |
| `rep-test.js`, `gift-aid-hmrc.js` | All reports; Gift Aid donor capture, HMRC rows and marking as claimed |
| `organisations-page.js`, `phone-layout.js` | Phone and desktop layouts |
| `trend-test.js`, `name-field.js` | 3-year trend correctness; signature-name checks |
| `edit-items.js`, `accounts.js` | Editing records (ids and links kept, claimed gifts locked); creating accounts, duplicates, Gift Aid from the account, directory corrections, deactivation |
| `dark-mode.js` | Theme switch, persistence, contrast table for both themes, screenshots at desktop and phone width |
| `review-fixes.js` | Regression tests for the December 2026 independent review: one HMRC row per gift, imported values kept on edit, no lost typing during updates, no double-created accounts, directory wins charity-number matches, safe ID numbering, deactivation kept, Escape resets the drawer |

Minimum checks before any live publish:

- [ ] `node --check` on the extracted script passes
- [ ] All tests finish with `errors []`
- [ ] Phone screenshots: profile tabs visible, no sideways scrolling
- [ ] Downloaded Word templates open
- [ ] Access rules shown after publishing match section 2

**Suggested GitHub Actions workflow** (`.github/workflows/ci.yml`). The last step assumes the test inputs have been standardised (technical debt item 6):

```yaml
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: python3 scripts/build_site.py
      - run: awk '/^<script>$/{f=1;next}/^<\/script>$/{f=0}f' site/atlas.html > /tmp/app.js && node --check /tmp/app.js
      - run: npm ci && npx playwright install --with-deps chromium
      - run: for t in tests/*.js; do node "$t" . ../UK-Masjid-Fundraising-Atlas.html /tmp/shots || exit 1; done
```

**Rollback.** Every publish creates a new version. To roll back, re-publish the previous `site/atlas.html` from Git. Database records are not rolled back, so field changes must be backward compatible.

**Staging.** The live artifact is currently the only copy. Create a second, private artifact for staging, so tests never touch live data.

**Backups.** Before risky changes, and at least monthly, ask Claude to export each collection in section 2 to JSON files (Claude's artifact data tool can list whole collections to files). Store them securely, not in a public repository, because they contain personal data.

---

## 7. Known technical debt (fix when convenient)

1. **Centralise organisation details.** Move phone, email, address, charity number, donate link, about text and `SERVICES` into one `ORG` object and build everything from it.
2. **Split the 2,200-line template** into modules with a bundler (for example Vite and TypeScript), as part of the planned move to the Hostinger server.
3. **Move dates and thresholds to `settings/main`** (Ramadan dates, `YRS`, tiers, donor levels), so Editors can change them without a code release.
4. **Concurrent edits.** Two people saving the same organisation at once means the later save wins. A server database with per-item records fixes this.
5. **`KPI_ACT` depends on the order of the headline figures.** Key it by name instead.
6. **Tests take file paths as arguments.** Add a `package.json` with `npm test`.
7. **No automatic backup** of the CRM database. Add a scheduled, encrypted export once the CRM moves to its own server.
8. **Gift Aid donor details** sit in the artifact database. On the future server, store them in an encrypted table with access logging.
9. **No GASDS support.** Small cash donations could get their own report later.
