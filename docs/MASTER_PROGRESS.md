# Engineering checkpoint
Package metadata 1.0.0 predates this mission. Development branch feat/project-operations, original baseline 5142f7a. Current milestone is project-to-handover integration, partial. Commercial V1 is not release-ready.

See PROJECT_AUDIT for baseline, FEATURE_MATRIX for tested and missing requirements, MASTER_ROADMAP for scope, DECISIONS and ARCHITECTURE for design, DATABASE_SCHEMA for migration details and KNOWN_ISSUES for risks. Keep the current architecture, stable device IDs and site permissions. Do not introduce sample customer data into production.

## Verification
- Build passed. Final suite 18 passed, zero failed or skipped, including real PostgreSQL startup and session recovery. Authenticated planning test separately passed on PostgreSQL 17 in a fresh schema. Repeated migrations and local health verified.
- Chromium and Playwright solar fixture passed with desktop and 390 px checks. One local run recorded DOMContentLoaded around 31 ms for workspace, 26 ms dashboard and 32 ms engineering. This small in-memory fixture provides no production performance guarantee.
- [Workspace](screenshots/workspace.png), [dashboard](screenshots/dashboard.png), [survey](screenshots/survey.png), [engineering](screenshots/engineering.png), [mobile](screenshots/mobile.png).
- Fictional 100 × 100 m site yielded 400 m fence, 10,000 m² area, 100 m route and about 120 m possible gaps with illustrative sectors. R24,350 priced subtotal ex VAT. Contract assumed R45,000 ex VAT, R51,750 incl 15%. Additional hardware and labour unpriced. No final profit claim. Simulated acceptance, one delivery, 18 task completions, nine assets, next service dates and review PDF exercised. No dedicated snag resolution, independent technician sign-off or physical installation test.

## Continue here
1. Add auditable cost corrections and explicit inventory versus service line classification. Tie physical IDs to plan nodes, measured routes and BOM lines.
2. Add discipline-specific evidence, snag resolution, completion invariants under concurrent edits and signed handover snapshots. Expand the solar test to separate technician and manager sessions.
3. Implement remaining scheduling, design, inventory and maintenance requirements from FEATURE_MATRIX. Establish company isolation before onboarding multiple organisations.
4. Obtain licensed imagery and communications integrations when required. Staging access, backup restore, electrical review and physical verification are outstanding. See DEPLOYMENT and TEST_PLAN. No production changes authorised or performed.

## Survey follow-up
Added Google Maps pin placement, scaled overlays, freehand sketches and editable numbered notes. Blank and photo drawings can be saved uncalibrated. Existing survey JSON remains readable without migration. Build and 20 tests passed. Chromium checked the keyless workflow and a simulated map. Live Maps JavaScript API verification requires a restricted browser key. See DEPLOYMENT.md.
