# Andiny Atlas engineering, frontend, and dashboard release record

**Record updated:** 7 December 2026
**Environment:** Staging only
**Organization used for simulation:** RC-001
**Production impact:** None

## Engineering corrections and additions

This record captures the engineering work completed for the Andiny Atlas staging simulation, including backend corrections that predate the current frontend release.

- `4a81acc` — added PostgreSQL database compatibility.
- `7b7e795`, `5efed3b`, `b2dbfb3` — configured staging deployment and allowed the staging frontend origin through CORS.
- `e7f155e`, `9d89e93` — displayed the configured environment and added investigation ownership data support.
- `9aaaee0`, `ef54da3` — repaired the organizations dashboard route and PostgreSQL analytics trend grouping.
- `d11d335`, `06c14e2` — corrected cross-tenant case update authorization and scoped investigation statistics to the tenant.
- `ffca154`, `04f199b` — hardened authorization and tenant-scoped provisioning, and added the password hashing dependency.
- `cd43720` — aligned customer administration with the backend API contract.
- `954132e` — corrected investigation access and added the Search Investigations workflow.
- `325613b` — changed both customer-name predicates to case-insensitive substring matching and added four regression tests. The focused backend suite passed 22 tests; the full backend suite passed 265 tests. This backend correction was deployed to staging separately from the frontend releases.

## Frontend features and dashboard redesign

The frontend work added and refined investigation search and details, investigation creation, organization and customer administration, user administration, reports, analytics, exports, and the supervisor dashboard.

- `7740fcb` — redesigned the RC-001 supervisor overview around operational status, priority cases, activity, and next actions.
- `5f3aba9` — applied the Azure and graphite palette, left-side feature navigation, and consistent page framing across frontend features.
- `27ba0f9` — kept feature navigation visible at tablet widths.
- The overview and feature screens use the shared left navigation and responsive shell. The user selected the Azure and graphite palette and preferred the feature navigation on the left.

## RC-001 simulation record

The dashboard and search acceptance scenario used **Demo Borrower — LN-38117**, case ID `6a7ee836-3ca0-460c-91e9-70f600b88a66`, in organization RC-001.

The customer-name correction supports partial searches such as “Demo” and “Borrower.” Hosted checks for partial name, phone, status, and combined filters were completed during the earlier backend search release. Pagination could not be meaningfully exercised with the single matching simulation record. No staging records were mutated for these checks.

## French and Spanish localization

The initial language switch changed the overview, while some other features remained in English. The localization correction connected the shared French and Spanish text lookup to the routed frontend features, including investigations and search, case detail and history, creation, login, reports, analytics, exports, organization and user administration, shared status and empty-state components, and formatted dates. Known RC-001 reason and next-action text is localized when shown.

- French and Spanish dictionaries: `frontend/src/i18n/locales/fr.json` and `frontend/src/i18n/locales/es.json`.
- Shared UI string lookup: `frontend/src/shared/i18n/useUiText.ts`.
- A source-key audit covered 270 strings passed through `useUiText`; no missing French or Spanish entries were found. Shared page-title and description sources were also covered.
- The frontend production build passed on 4 December 2026. Vite emitted a large-chunk advisory; it did not fail the build.

## Staging release and acceptance

- Frontend release commit: `f3e7ab9d6f600fc26c2b0806bc86c883dad1c39b` (`Localize dashboard features in French and Spanish`).
- GitHub branch: `staging/gate3-cors`, verified at that commit.
- Render staging frontend: [andiny-solutions-staging-frontend](https://andiny-solutions-staging-frontend.onrender.com).
- Render deploy: `dep-dc9a7ehksfps73di68jg`, status **live**, completed 4 December 2026 at 11:28 UTC.
- On 7 December 2026, the user reviewed the staging pages and confirmed that they now align correctly.
- The agent's isolated browser session remained at the sign-in screen and did not inherit the user's authenticated session. Therefore the visual review above is recorded as user-confirmed; a separate automated signed-in French/Spanish content assertion was not performed in that browser session.

## Scope and current state

The completed release covers the engineering history, the frontend feature work, the Azure and graphite redesign, and French and Spanish localization. The backend partial-name search correction is a separate staging backend release. The localization and dashboard changes were deployed to the staging frontend only. Production was not changed, the staging backend was not redeployed for this frontend release, and no staging data was changed.
