# Railway release checklist
Use Node 24 and PostgreSQL 16+. Follow README for account creation and the Railway Dockerfile. Set NODE_ENV=production, DATABASE_URL, a high entropy SESSION_SECRET, HTTPS APP_URL and absolute UPLOAD_DIR pointing at the persistent volume (normally /var/uploads). Accept platform PORT and verify TRUST_PROXY_HOPS against ingress. Use one replica. Do not run demo fixtures on Railway.

1. Before rollout take consistent PostgreSQL and volume backups, including the previous app image identifier. Test restore into an isolated environment. Keep writes paused during a recovery cutover.
2. Stage npm ci, npm run build, npm test and npm run migrate twice on a disposable clone. Check schema names before adoption. The schema adds tables, sequences and columns inside the existing migration transaction. Existing user role constraint refresh still takes locks.
3. Railway runs npm start. Startup checks storage, migrates and verifies tables before listening. Require /health 200 with status ok. Test HTTPS, login, a restricted account, survey and upload through restart. Check proxy logs, SIGTERM and persisted files.
4. On migration failure verify transaction rollback and review logs before retry. For application regressions restore the previous compatible image and retain added data. If restoration is necessary, restore database and matching uploads to separate resources, reconcile newer writes, test and switch only after approval. Never drop production tables as rollback.

Railway credentials, staging backups, persistence across deployment and recovery have not been verified here.

## Optional Google Maps
1. Use a billing-enabled Google Cloud project with Maps JavaScript API enabled. Set a quota and billing alerts. Create a dedicated browser key restricted to that API and the exact HTTPS website referrers you serve, e.g. `https://nordx-network-mapper-production.up.railway.app/*`. Use a separate restricted development key for localhost.
2. Set `GOOGLE_MAPS_BROWSER_KEY` in the Railway web service variables and restart the service during an authorised deployment. This browser key is visible to authenticated survey users. Never use a server key or service-account credential here.
3. Check a satellite pin, pan, zoom, edit and reload on the permitted origin. Maps loads on selection or opening a saved map survey. Google receives map requests for that area. Nordx stores the pin and drawing data without storing Google imagery. Review Google Maps Platform terms and privacy notices before rollout.
4. Without the key the map picker is disabled. Saved map annotations still open without imagery. Blank and uploaded backgrounds remain available.
