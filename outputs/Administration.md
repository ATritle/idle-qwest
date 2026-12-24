# Idle Quest · Beta 0.6.5

![Dashboard with a test account](Dashboard.jpg)

## Get in

On Windows start the realm with **Start-IdleQuest.cmd**. Open **Open-Admin.cmd** in the same folder. It opens [the local dashboard](http://127.0.0.1:4174/admin) and prints a private code in the terminal. Paste it into the operator form. Close the terminal when finished.

With Node 24 run `node admin.cjs` on the same host using the same data directory as the server. For the hosted Docker installation run this from the deployment folder.

```sh
docker compose exec -T realm node admin.cjs
```

Open **/admin** at the game’s HTTPS address. Host access is required to issue codes. Keep codes out of URLs, screenshots and chat. A code lasts five minutes, works once, and replaces any unused operator code. Signing in replaces the previous operator session. Sign out when done. Sessions last up to 12 hours and end on restart. No player account has operator access.

## Run a test

1. **Overview** refreshes every ten seconds while visible. Working and waiting include offline characters. Online counts recent player connections. CPU is relative to one core. Memory is process RSS. Event loop delay shows the last one-second timer’s overrun. Counts reset on restart.
2. **Invitations** creates a single-use code. Copy it immediately. Send the game link and code privately to one tester. Unused codes can be revoked and expire after seven days. Public registration always requires a code. To require them locally too, start with `INVITE_ONLY=1` in the server environment. Open registration on localhost ignores invitations.
3. **Players** filters by account handle. Inspect shows activity, level, last visit, energy, gold, XP, inventory, gear, tools, carried bag and plans without advancing the player’s session. This access is read-only. Tell testers operators can inspect progress.
4. Signed-in testers click **online → Report a bug**. Reports include handle, server build, current area and activity. No screenshots or player saves are attached. Keep personal data out. Operators can mark reports Investigating or Resolved and reopen them. The inbox shows all unresolved reports and the 100 most recent resolved submissions. Older records remain in SQLite. Each account can submit eight reports per hour with a 15-second gap.
5. **Server → Start maintenance** saves progress and closes access to gameplay and account sign-in. Existing idle work continues on server time and catches up after restart. The health endpoint stays up. The maintenance flag persists across upgrades. Reopen from the dashboard. The game checks for reopening every 15 seconds. A fresh operator code is needed after a restart.
6. **Server → Back up now** verifies a snapshot immediately. The realm also checks every five minutes and takes a snapshot when none exists or the latest is 24 hours old. The latest seven successful dashboard and scheduled snapshots share the same rotation under the data directory’s `snapshots` folder. Failures appear in the dashboard. These copies are on the same disk. Use [the hosting guide](Hosting.md) to export a separate manual backup off the host and test restoration. Snapshots omit sessions, unused invitations and operator login codes. They contain player password hashes and reports. Treat them as private.

## Updates

Before updating, enable maintenance and export a backup with `node backup.cjs` in the realm container. Preserve the database volume. Check out the tested revision, rebuild the container, verify health, sign back in and reopen the realm. A restored maintenance snapshot may start closed. When changing game code, update `version.json`, rebuild the client with `node build-iso.cjs` and retest on a disposable realm first.

Run `node tests/admin.cjs` for operator, backup and access tests. Run `node tests/admin-browser.cjs` with Playwright and Chrome installed for a two-profile end-to-end test. Both use disposable databases under `work`. The server itself needs no npm packages.
