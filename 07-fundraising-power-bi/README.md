# 📊 Fundraising Command Centre: Power BI for a Charity

**Case study.** A Power BI fundraising dashboard fed automatically from the charity's donor CRM (Raiser's Edge NXT). It gives Finance, Fundraising, Marketing and service teams one trusted view of income, pipeline and supporters.

> This is employer work for a UK special-needs charity. The report contains real supporter data, so this folder is a **write-up only**: no `.pbix`, DAX or data.

---

## The problem

Fundraising figures were assembled by hand from CRM exports every month. Different teams reported different totals, pipeline value was guesswork, and nobody could see at a glance how an appeal was tracking against target.

## What I built

**Data pipeline.** Automated feeds from Raiser's Edge NXT into Power BI (Power Automate, Coupler.io, Zapier and SQL), refreshed on a schedule with no manual exports.

**Data model.** A model with a marked date table and financial-year logic (September–August), covering:

| Area | Examples of measures |
|---|---|
| Supporters | Total supporters, active supporters, conversion rate |
| Income | Rolling financial-year income, year-on-year comparison, income by appeal and fund |
| Gift splits | Income split across funds, campaigns and appeals |
| Pipeline | Opportunities weighted by likelihood (1–10 scale), successful opportunities, unrestricted pipeline submitted |
| Capital appeal | Pledges vs pledge payments, net pledges, capital gap against target |
| Targets | Dynamic targets driven by the forecast measure |

**Report.** Executive KPI cards and custom visuals, including multi-target KPI tracking, a Sankey diagram, a calendar view and a bar-chart race.

**Quality pass.** I audited the whole model's DAX and fixed type mismatches (a numeric amount compared to a text value), removed filter logic that did nothing, and standardised measure names so report authors could find them.

## Results

- **60% less manual reporting time**, after the CRM → Power BI pipelines replaced hand-built exports
- One version of the truth across Finance, Fundraising, Marketing and service teams
- Pipeline and capital-appeal progress visible to senior leadership and trustees

## Tech stack

`Power BI` · `DAX` · `Power Query (M)` · `Raiser's Edge NXT` · `Power Automate` · `Coupler.io` · `Zapier` · `SQL` · `Custom visuals (Sankey, KPI, calendar)`

## Skills demonstrated

Data modelling (time intelligence) · DAX · ETL / data pipelines · KPI design · Stakeholder reporting · Data quality auditing
