# Regression and acceptance
Run npm run build and npm test with STARTUP_TEST_DATABASE_URL pointing to an isolated PostgreSQL database allowing test schema creation. Without it the real-process test skips. TEST_DATABASE_URL, if supplied, must point to an empty disposable schema exclusively for the authenticated workflow. The default workflow uses PGlite.

Run python scripts/solar-demo.py with Python Playwright and /usr/bin/chromium installed. This launches an ephemeral loopback PGlite app, generates a temporary login and rewrites docs/screenshots. Browser forms exercise login, project creation and calibrated drawing. Authenticated API requests populate fictional records, links, quote, simulated decision, delivery, tasks and assets. The run checks PDF signature and mobile overflow. No production seed or real client acceptance.

Next test concurrent editors, large datasets, camera placement on photo backgrounds, task ownership changes, disabled accounts, incomplete evidence, paper output and assistive technology. Verify physical coverage, PoE peak draw, retention, link path and backup runtime on site.

Run `NORDX_TEST_MAPS=1 python -B scripts/solar-demo.py` to intercept the Google loader in Chromium with a simulated map and check coordinate entry, pin placement, zoom scaling, note persistence and reload. This does not exercise real Google imagery, billing, permissions or live map controls. The ordinary demo tests sketch and note persistence with Maps disabled.
