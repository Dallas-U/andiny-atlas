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

## Go-live readiness and architecture reconciliation

**Audit date:** 7 December 2026

**Repository state inspected:** `remediation/authorization-gate3` at `e0733e0b0d47464a9faaf495feed06036577d65a`; the working tree was clean before this Library update. The same commit is the current head of `origin/staging/gate3-cors`. The local branch is seven commits ahead of `origin/remediation/authorization-gate3`, so future publication must explicitly target the intended staging branch and must not assume the local branch's upstream is the release target.

### Dashboard prototype versus the implemented application

The selected Azure and graphite prototype is a **supervisor dashboard visual concept**, not a specification of every Andiny Atlas feature. The implemented app has a shared `AppLayout` containing `DashboardSidebar` and `DashboardHeader`; page navigation uses the TanStack Router routes in `frontend/src/app/router/router.tsx`, and the dashboard consumes existing application data/components. A future visual correction must remain within this architecture and use the real route, permission, API, and data contracts. It must not recreate the application as a static mockup or invent links/actions without an implemented capability.

The current route tree contains overview, new investigation, investigations, search, investigation details, reports, analytics, organizations, exports, user administration, customer administration, and organization administration. The prototype's separate **Activity** and **Team workload** navigation entries do not have corresponding routes in that route tree. The live dashboard has a Team Workload card, but its content explicitly says the dashboard data lacks assignments, review queues, and due dates. Treat those as unimplemented or data-limited capabilities unless a separate implemented workflow is verified; do not present the prototype label as proof that a complete feature exists.

### Verified role and dashboard gaps

- The backend `UserRole` enum and frontend `UserRole` type currently define only `super_admin`, `admin`, `supervisor`, and `agent`.
- The user has also created Meridian simulation accounts described as Operations Support Officer and Documentation Analyst. Those job titles are not represented as application roles in the inspected backend or frontend role types. Their actual account role values and allowed actions must be verified before role acceptance; do not silently map them to a privileged role or expand permissions without an approved role-to-capability matrix.
- The current dashboard identifies the workspace as a Supervisor workspace even when the greeting can show another user's name. Role-specific dashboards and allowed actions therefore remain unverified.
- The Team Workload card is an honest unavailable-data state, not a completed workload feature. A dedicated Activity route was not found in the current router.
- The existing visual review confirms page alignment and the shared Azure/graphite shell. It does not, by itself, establish end-to-end feature correctness for every role or locale.

### Remaining engineering, acceptance, and commercial gates

The latest available E86 programme handover (25 November 2026) states that G4 is **not accepted** and that all 361 CLOSE-02 cases remain unexecuted. The G4 test mapping work and prior targeted tests are not a substitute for executing and accepting the full approved set. The retrieved G5 checkpoint records the Value Creation and Measurement Framework as completed and the Customer Value Discovery and ROI Assessment Framework as the next deliverable; customer willingness-to-pay and ROI remain unvalidated. No later Library evidence for closing these gates was found during this audit. These are programme gates, not frontend redesign tasks.

Before a production release is described as ready, the release owner must close or explicitly disposition:

1. The Meridian account role-to-capability mapping and acceptance of each created role, including Operations Support Officer and Documentation Analyst.
2. End-to-end checks of each implemented feature under each role, including tenant-scoped investigations, details, creation, search, reports, analytics, exports, and administration where authorized; confirm French and Spanish on those routes as applicable.
3. The approved G3/G4 engineering gates, including the 361 CLOSE-02 cases and any documented authorization, session, API-contract, or deployment corrections still marked open in the authoritative handover.
4. A product decision on whether workload/activity are launch requirements. If they are, implement their data/API and route behavior through the established architecture before presenting them as available.
5. G5 customer value discovery and ROI validation, with evidence kept separate from product capability claims.
6. Production checklist evidence: approved release commit, full test results, production configuration, tenant isolation, database readiness, verified backups/recovery, health checks, monitoring, rollback, and named release sign-off.

### Release boundaries and next sequence

The staging backend and frontend are configured on `staging/gate3-cors` with Render auto-deploy disabled; a Git push alone does not deploy those services. The production backend and frontend are on `master` with auto-deploy enabled. **Do not push a readiness or staging change to `master`; that would trigger a production deployment.** No production change or production deployment is recorded in this release.

Render history rechecked on 7 December 2026 shows the staging backend deployment `dep-dc83aj67bikc73feqphg` at `325613b` as **live**, and the staging frontend deployment `dep-dc9a7ehksfps73di68jg` at `f3e7ab9` as **live**. Both staging services have auto-deploy disabled. The production services are configured for auto-deploy from `master`; the production deployment state was not inspected or changed as part of this staging audit.

The next safe sequence is: verify Meridian role values and capabilities; complete role-based staging acceptance without mutating simulation data; close the outstanding engineering gates; decide whether unavailable dashboard features are required for the launch offer; complete commercial value discovery; then assemble and review the production checklist for an explicit launch decision. This record is a status and work register, not production release approval.

## Agent dashboard staging correction

**Follow-up date:** 7 December 2026

During the Meridian simulation, the signed-in account displayed as **RC001 Operational Support Officer** had application role **Agent**. Its own-investigations page loaded successfully, and Analytics loaded one investigation. The overview, however, requested organization-wide statistics and recent cases, which are Supervisor-only backend endpoints. It displayed load errors and used Supervisor-specific headings and panels. The dashboard's Search Investigations quick action also led to a page that correctly denies Agent access.

The correction follows the existing `AppLayout`, TanStack Router, `useAuth`, and investigation API architecture:

- Agent overview loads `/support/my-cases` and labels the list as the Agent's own investigations.
- Organization-wide statistics and Supervisor-only Team Workload and Today's Focus panels are omitted for Agents.
- The organization Search quick action is hidden for Agents, consistent with the existing sidebar and route access guard.
- Agent workspace labels and own-case empty states are available in English, French, and Spanish. Supervisor and other authorized roles retain their existing organization dashboard behavior.
- No backend authorization rules or simulation records were changed.

The frontend production build passed on 7 December 2026. Vite emitted the large-chunk advisory. JSON parsing succeeded for all three locale dictionaries, and `git diff --check` reported no whitespace errors; Git displayed only its LF-to-CRLF advisory. A local commit has been created on `remediation/authorization-gate3`. The push to `staging/gate3-cors` remains pending because the local Git Credential Manager could not launch its interactive credential prompt; staging frontend deployment and signed-in acceptance therefore remain pending too. Production remains untouched. The observed interface identified the RC-001 account label and Agent application role; the dashboard alone does not independently prove that the user's tenant is Meridian.
