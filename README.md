# Diffbrief

**The engineering stories worth your time, every day.** https://diffbrief.tatsatpandey.com

Every morning Diffbrief collects a few hundred fresh candidates for engineers who build AI and large-scale systems. Sources: the Hacker News front page, best list and keyword searches, Lobsters, fast-rising new GitHub repositories, release notes from inference and agent frameworks, Hugging Face daily papers and trending models, and about 70 engineering and AI blogs. A model scores each candidate for quality (1–10) and for fit with the beat (0–3), and writes a plain headline and a reason to read it from that source's own text; picked stories also get a short What / How / Why-it-matters brief and, where the article describes one, an architecture diagram. Up to 50 are published, with most of the edition reserved for AI and systems, caps on general security and launches, and nothing already published in the last week.

## Run locally

```bash
bun install
bun run dev                    # http://localhost:4321
bun run digest --dry-run       # collect only, no model calls
bun run digest                 # collect, score, write data/digests/YYYY-MM-DD.json (needs OPENROUTER_API_KEY)
bun run digest --reselect      # re-run selection from saved judgements, no model calls
```

Copy [.env.example](.env.example) to `.env` for local keys. Never commit it.

## Validate

```bash
bun test ./tests
bun run build
bun run test:e2e
```

## How it ships

1. **[Daily digest](.github/workflows/daily-digest.yml)** runs at 05:53 IST, with a backup run at 07:17 IST that does nothing if the day's edition already exists. It builds the digest and commits it to `main`. Then it builds and verifies the site and force-pushes the static files to the `site` branch. Required: secret `OPENROUTER_API_KEY`. Optional: variable `EDITORIAL_MODEL` (default `openai/gpt-6-luna`).
   **Security Watch** refreshes every hour in [Publish site](.github/workflows/publish.yml) from CISA's Known Exploited Vulnerabilities list and GitHub's reviewed critical advisories. It commits `data/security-watch.json` and republishes only when an entry changes.
2. **Vercel builds `main`.** Every push to `main`, including the digest and Security Watch commits, deploys to production with the settings in [vercel.json](vercel.json). A full build takes under a minute. Setup, DNS and the other hosting options are in [DEPLOY_CLOUD.md](DEPLOY_CLOUD.md). The `site` branch still holds the same prebuilt files for a plain static host; [deploy/ec2/](deploy/ec2/) is the older EC2 path.
3. **[CI](.github/workflows/ci.yml)** runs unit, build and browser tests on pull requests.

## Name and address

The site was called DevPulse at `devpulse.tatsatpandey.com`. On EC2, `release.sh` moves the managed Caddy block to `diffbrief.tatsatpandey.com` on the first release after the rename, and turns the old address into a permanent (301) redirect, so old links and search rankings carry over. Add the DNS record for `diffbrief.tatsatpandey.com` (the same address as the old name) before that release: the release checks the new address and rolls back if it can't reach it. Readers' saved stories and notes live in their browser for each address, so anything saved on the old address stays there; Export on `/saved` there and Import on the new address moves it.

## Social publishing (optional)

[`Publish social posts`](.github/workflows/social-publish.yml) runs after a successful daily digest, waits for the new story pages to become live, and publishes the top two stories with links to their Diffbrief story pages. Successful post IDs are committed to `data/social-posts.json`, so retries do not create duplicates. The workflow remains inert until the repository variable `SOCIAL_POSTING_ENABLED` is set to `true`.

For LinkedIn, add the Actions secrets `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_AUTHOR_URN` (for example `urn:li:person:...`) plus the `LINKEDIN_VERSION` repository variable. The app needs the `w_member_social` scope for a personal profile or approved organization publishing access for a company page. For X, add the `X_USER_ACCESS_TOKEN` secret with permission to create posts. Either platform can be configured independently.

## Search engine registration

Add the repository variables `PUBLIC_GOOGLE_SITE_VERIFICATION` and `PUBLIC_BING_SITE_VERIFICATION` from Google Search Console and Bing Webmaster Tools. After the next publish, submit `https://diffbrief.tatsatpandey.com/sitemap-index.xml` in both dashboards.

Install or update the puller on the server:

```bash
sudo install -d /opt/devpulse
sudo install -m 755 deploy/ec2/release.sh deploy/ec2/pull-release.sh /opt/devpulse/
sudo install -m 644 deploy/ec2/devpulse-pull.service deploy/ec2/devpulse-pull.timer /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now devpulse-pull.timer
```

The host runs these installed copies, so a merge that changes `deploy/ec2/` reaches it only when you install them again. Without a clone on the host:

```bash
for f in release.sh pull-release.sh; do sudo curl -fsSL "https://raw.githubusercontent.com/tatsat3mutee/devpulse/main/deploy/ec2/$f" -o "/opt/devpulse/$f"; done
sudo chmod 755 /opt/devpulse/*.sh && sudo systemctl start devpulse-pull.service
```

## Outputs

`/` (today), `/topic/<slug>`, `/edition/YYYY-MM-DD`, `/week/` and `/week/YYYY-Www` (weekly editions, RSS at `/week/rss.xml`), `/radar` (trending models and repositories), `/papers` (papers explained), `/search` (every story, with topic and kind filters), `/pulse` (trends and source health), `/og/YYYY-MM-DD.png` (share card), `/archive`, `/rss.xml`, `/json`, `/latest.json`, `/digest/YYYY-MM-DD.md`, `/llms.txt`.

## Accounts, sync and discussion (optional)

Every reader feature (save, notes, follow topics, For you, export) works without an account and stays in the browser. Sign-in adds sync across devices; Giscus adds a discussion thread to each story page.

**1. Database.** Create a Neon Postgres database and copy its connection string. The API creates its own `dp_*` tables on start.

**2. OAuth apps.**
- Google Cloud Console → Credentials → OAuth client (Web). Authorized redirect URI: `https://api.diffbrief.tatsatpandey.com/auth/google/callback`.
- GitHub → Settings → Developer settings → OAuth Apps. Callback URL: `https://api.diffbrief.tatsatpandey.com/auth/github/callback`.

**3. Render.** New → Blueprint → this repository (`render.yaml`). It creates `devpulse-api` (Docker, `api/`) and `devpulse-site` (static, `site` branch). Fill in `DATABASE_URL`, `GOOGLE_CLIENT_ID/SECRET` and `GITHUB_CLIENT_ID/SECRET` on the API service.

**4. DNS.** Point `diffbrief.tatsatpandey.com` and `api.diffbrief.tatsatpandey.com` at the CNAMEs Render shows for each service.

**5. Site settings.** In GitHub → Settings → Secrets and variables → Actions → Variables, add `PUBLIC_API_URL=https://api.diffbrief.tatsatpandey.com`. For discussion, enable Discussions on the repository, install the Giscus app, and add `PUBLIC_GISCUS_REPO`, `PUBLIC_GISCUS_REPO_ID`, `PUBLIC_GISCUS_CATEGORY` and `PUBLIC_GISCUS_CATEGORY_ID` from giscus.app. The next publish picks them up.

Run the API locally with `DATABASE_URL=… SITE_ORIGIN=http://localhost:4321 API_ORIGIN=http://localhost:3000 bun run api/src/main.ts`.
