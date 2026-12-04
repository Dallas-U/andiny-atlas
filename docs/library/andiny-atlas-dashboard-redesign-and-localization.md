# Andiny Atlas staging dashboard redesign and localization

**Record date:** 4 December 2026
**Environment:** Staging only
**Organization used for simulation:** RC-001

## Engineering and product change history

This record covers the engineering corrections, frontend additions, and dashboard work already on the staging branch, plus the localization changes now being prepared.

### Engineering corrections and additions

- `4a81acc` — added PostgreSQL database compatibility.
- `7b7e795`, `5efed3b`, `b2dbfb3` — configured staging deployment and allowed the staging frontend origin through CORS.
- `e7f155e`, `9d89e93` — displayed the configured environment and added investigation ownership data support.
- `9aaaee0`, `ef54da3` — repaired the organizations dashboard route and PostgreSQL analytics trend grouping.
- `d11d335`, `06c14e2` — corrected cross-tenant case update authorization and scoped investigation statistics to the tenant.
- `ffca154`, `04f199b` — hardened authorization and tenant-scoped provisioning, and added the password hashing dependency.
- `cd43720` — aligned customer administration with the backend API contract.
- `954132e` — corrected investigation access and added the Search Investigations workflow.
- `325613b` — changed both customer-name predicates to case-insensitive substring matching and added four regression tests. Focused backend tests passed (22); full backend suite passed (265).

### Frontend additions and redesign

- Added the investigation search and detail workflow, organization and customer administration, user administration, reports, analytics, and export features over the course of the project.
- `7740fcb` — redesigned the RC-001 supervisor overview around operational status, priority cases, activity, and next actions.
- `5f3aba9` — applied the Azure and graphite shell, left-side feature navigation, and consistent page framing across the frontend.
- `27ba0f9` — kept the feature sidebar visible at tablet widths.
- The staging frontend was previously deployed at `https://andiny-solutions-staging-frontend.onrender.com`; the last verified frontend source commit is `27ba0f9`. The search correction was separately deployed to the staging backend. Production was not changed.

## Overview

The Andiny Atlas supervisor dashboard was redesigned with a left navigation rail and an Azure blue and graphite palette. The same shell and responsive navigation were applied to the authenticated frontend routes rather than only the overview page. Production and the staging backend were kept out of the frontend redesign deployment.

## Dashboard and frontend work

- Applied the Azure and graphite visual system across the staging frontend, with the feature navigation on the left.
- Continued the responsive layout work and deployed the frontend changes to the Render staging frontend.
- Used the RC-001 simulation record **Demo Borrower — LN-38117** (case `6a7ee836-3ca0-460c-91e9-70f600b88a66`) for acceptance checks.
- Fixed the customer-name search behavior in the backend so partial names such as “Demo” and “Borrower” match. Four regression tests were added; the focused backend suite passed 22 tests and the full backend suite passed 265 tests.
- The search correction was previously deployed to the staging backend. Hosted checks covered partial name, phone, status, and combined filters. Pagination could not be meaningfully tested with only one matching simulation record. No staging data was changed.

## French and Spanish localization correction

The screenshots exposed English text on Investigations and Search Investigations while the overview changed language. The current localization pass connects French and Spanish text across investigation lifecycle, search, case detail/history, creation, login, reports, analytics, exports, organization and user administration, shared status/empty-state controls, and formatted dates. Known RC-001 case reason and next-action text is localized when displayed.

The locale dictionaries are maintained in `frontend/src/i18n/locales/fr.json` and `frontend/src/i18n/locales/es.json`. Shared source-string lookup is implemented in `frontend/src/shared/i18n/useUiText.ts`.

## Verification and release state

- Frontend production build completed successfully on 4 December 2026. Vite reported a large-chunk advisory; the build itself passed.
- The localization work is committed locally on `remediation/authorization-gate3` as `b674d1f`. The remote `staging/gate3-cors` branch is still at `27ba0f9` because this environment could not authenticate its Git push; the work is not deployed yet.
- Both locale files contain translations for every one of the 270 source strings currently passed through `useUiText`; a source-key audit found no missing French or Spanish entries. Shared page-title and description sources were also audited.
- Frontend production build passed. Vite emitted its existing large-chunk advisory; it did not fail the build.
- The language correction still needs a live staging pass in French and Spanish after commit/deploy, including authenticated checks of each routed feature. Production and the backend are outside this release.
- Production remains unchanged. No backend deployment is part of this localization correction.

## Scope note

This record captures the full project milestones above and the current release checkpoint. The localization source-key audit and production build pass; commit, staging deploy, and hosted French/Spanish acceptance remain before the release is complete.
