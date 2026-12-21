# 🔁 Donor Sync Engine: Raiser's Edge NXT × Mailchimp

**Case study.** These Power Automate flows keep a charity's donor CRM (Blackbaud Raiser's Edge NXT) and its email platform (Mailchimp) in step: new supporters, consent and unsubscribes, campaign history and duplicate detection, all GDPR-compliant and built to fail loudly instead of silently.

> This is employer work for a UK special-needs charity. To protect the organisation and its supporters, this folder is a **write-up only**: no flow definitions, IDs or data.

---

## The problem

Fundraising ran on two systems that didn't talk to each other. Someone unsubscribing in Mailchimp could still be emailed from Raiser's Edge, new donors had to be copied across by hand, and nobody could see in the CRM which campaigns a supporter had actually received. For a charity, getting consent wrong is a legal (UK GDPR / PECR) and reputational risk, not just a data-quality issue.

## What I built

| Flow | Direction | Trigger | What it does |
|---|---|---|---|
| New supporters | RE → Mailchimp | Daily | Adds new constituents with an email opt-in code to the right audience; blocks anyone with a suppression code |
| Unsubscribe sync | RE → Mailchimp | Daily | Three-state consent status, suppression codes, deceased handling |
| Campaign → Actions | Mailchimp → RE | Daily 06:00 | Logs every sent campaign as an Action on each recipient's CRM record |
| Campaign backfill | Mailchimp → RE | Manual | Back-fills historical campaigns within a daily API budget, with a resume point |
| Consent & solicit-code sync | RE | Daily 01:00 | Keeps consent records and do-not-contact codes aligned per channel; the latest change wins |
| Constituent code ordering | RE | Daily 01:00 | Re-sequences constituent codes into the approved priority order |
| Duplicate detection | RE | Daily 22:00 | Finds new records matching existing ones on email, name or address and emails a review table |

## Engineering patterns (the interesting part)

- **TestMode on every bulk flow.** It ships `true`: the flow resolves everything and reports what it *would* do, writing nothing until a human has checked it.
- **API budget management.** SKY API allows 25,000 calls a day, shared by all flows. The backfill counts its calls, stops at 18,000 and saves a resume point.
- **Circuit breaker.** After repeated consecutive errors the run stops instead of burning the quota.
- **Safe retries.** Exponential retry on reads; **no retry on create calls**, because a retried timeout can create a duplicate donor.
- **Never fail silently.** Problems are collected into arrays (no email, not matched, unknown codes) and the run ends as **Failed**, listing them, so the platform's failure email becomes the alert.
- **Unknown values surface.** A new CRM code that isn't on any list is reported, never guessed at.
- **Platform limits respected.** Logic is flattened to stay under the 8-level nesting limit. Mailchimp's 255-character webhook URL limit meant switching from webhooks to scheduled polling.
- **Package builder in Python.** Scripts generate import-ready flow packages and **assert** the nesting depth, unique action names and defined references before anything is imported.
- **Flow register.** A living document records the status of every flow (keep / needs work / obsolete), and 10 obsolete flows were retired after a full audit.

## Outcomes and status

- A full audit of 18 legacy flows: 10 obsolete or broken flows retired, and the rest documented in a flow register with fixes
- Every new and rebuilt flow ships in TestMode, so it can be verified against live data before it writes anything
- Rollout is in progress: flows are switched on one at a time after test runs on the charity's tenant
- The design closes the main compliance gap (unsubscribes and consent not matching between systems)

## Tech stack

`Power Automate` · `Blackbaud Raiser's Edge NXT (SKY API)` · `Mailchimp Marketing API` · `REST APIs` · `OAuth2` · `Python` · `SharePoint` · `OpenAPI specs`

## Skills demonstrated

Integration architecture · API rate-limit and quota design · Idempotency and safe retries · UK GDPR / PECR consent handling · Automated validation of deployment packages · Technical audit and documentation
