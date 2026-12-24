# Host an invite-only Idle Qwest beta

The package contains one Node.js 24 game server, a SQLite volume and a Caddy reverse proxy. No player accounts, invitations, passwords or databases are included. This is configured for one small private realm. Use a fresh deployment for the beta.

Read [Beta administration](Administration.md) before inviting testers. A fresh server will have no players. Generate the first operator code inside the running container with `docker compose exec -T realm node admin.cjs` and sign in at **/admin**. Keep the code private. The GitHub repository contains source only. Never upload a data volume, report export, real code or backup.

## 1. Prepare the host

Use a Linux host with persistent storage, Docker Engine and Docker Compose v2. Point a DNS name you own at the server. Allow inbound TCP ports 80 and 443. Keep the app port 4174 and the database private. Restrict administrative access to trusted operators. Caddy uses the hostname to request a certificate and redirect HTTP to HTTPS. See [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https) and [reverse proxy setup](https://caddyserver.com/docs/quick-starts/reverse-proxy).

Extract **IdleQwest-Beta.zip** on that host. From the directory containing **compose.yaml**, create **.env** with the real hostname, without a scheme, path or trailing slash. Replace the example below.

```ini
DOMAIN=qwest.example.org
OPEN_HUNT_LEVEL=50
```

The hunt threshold uses the enemy’s level. Set 1 to uncap all hunts or 100 to cap all hunts. Other spots always have three places. Apply changes with a restart outside active play. Do not scale the realm service horizontally. One process coordinates all activity lines.

## 2. Launch and check

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail 60 realm gateway
curl -fsS https://qwest.example.org/health
```

Use your real hostname in the health check. Expect `{"ok":true}`, a healthy realm container and a valid HTTPS certificate. The package runs the game as a non-root user with a read-only application directory and a writable data volume. Access the site only through the gateway. Keep the configured public Host and Origin identical.

## 3. Invite one player

Open **Invitations → New invitation** on the dashboard. Copy the code before dismissing it. You can also generate a code from a terminal.

```sh
docker compose exec -T realm node invitations.cjs
```

Send the player your HTTPS link and their code privately. They choose **Sign in → Create account** and enter it once. Each code expires after seven days and can create one account. Generate a different code for each person. Returning players use their handle and password. Password recovery is not included. Ask testers to use unique passwords.

Before sending more invitations, test from a different device. Confirm registration without a code fails, reusing a code fails, two players see one another and a reload restores the correct character. Verify a four-player waiting line, automatic promotion and persistence after a restart.

## 4. Protect the realm

```sh
docker compose exec -T realm node backup.cjs
```

Copy the exact printed file to a private location outside the host. For example, replace the timestamp with the one actually printed.

```sh
docker compose cp realm:/data/backup-1234567890000.sqlite ./realm-backup.sqlite
```

Back up daily and before upgrades. Restrict permissions on backups. They contain password hashes and progress. Automatic daily snapshots stay in /data/snapshots. Seven copies are kept, including dashboard snapshots. The manual backup command above saves a separate file outside rotation. Backups omit active sessions, operator login codes and unredeemed invitations. Keep backups off the public site. Monitor disk space, server memory, errors and failed sign-ins.

For a restore, first preserve the current volume. Test the backup in a **fresh** deployment with an empty data volume, then switch over only after validation. Put the backup in that new volume as **/data/realm.sqlite**, owned by the container’s node user, before starting the realm. Never mix WAL files from different snapshots. Players must sign in again.

For an existing Compose deployment, set `COMPOSE_PROJECT_NAME` to the previous project name in `.env` before starting the renamed build so it reuses the same volumes. For routine upgrades keep the same Compose project name, preserve the volumes and run `docker compose up -d --build`. Do not use `docker compose down -v` on a live realm. For a planned shutdown use `docker compose stop`.

## Boundaries

Server decisions follow the [OWASP guidance on server-side authorization](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html). Sessions use HttpOnly cookies, Secure on HTTPS. The server checks origin, active page, command order, available materials, equipment and time. This reduces save editing and replay abuse. It does not prevent bots or account sharing. Before a broad public launch, add recovery and moderation, review security independently, test restore and load under expected concurrency, and decide how long to keep account data.

The Node server and simulated proxy checks were tested locally. Run the Docker and public HTTPS checks above on your actual host before inviting anyone.

