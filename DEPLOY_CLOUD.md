# Hosting Diffbrief

The daily pipeline runs on GitHub Actions and commits each edition to `main`. Hosting only has to build or serve the result, so no server is needed.

## Vercel (current)

`vercel.json` holds everything: Bun install, `bun run build`, output in `dist/`, and the response headers.

1. Vercel project connected to `tatsat3mutee/devpulse`, production branch `main`. Every push to `main` deploys, including the digest and Security Watch commits. Pushes to `site` are ignored.
2. DNS: point `diffbrief.tatsatpandey.com` at the CNAME shown under the project's **Settings → Domains**, replacing the old EC2 `A` record.
3. Optional environment variables, the same ones GitHub Actions uses: `PUBLIC_API_URL`, `PUBLIC_GISCUS_*`, `PUBLIC_GOOGLE_SITE_VERIFICATION`, `PUBLIC_BING_SITE_VERIFICATION`. Set `SITE_URL` only to publish under a different address.

## Render (alternative)

`render.yaml` serves the prebuilt `site` branch as a static site with no build, and can run the optional accounts API. In Render: **New → Blueprint →** this repository.

## Check it

- `/latest.json` shows today's date and `"status":"published"`.
- `/rss.xml` and `/week/rss.xml` load.
- **Actions → Freshness check → Run workflow** passes. If the site moves to another address, set the repository variable `PUBLIC_SITE_URL` to it first.
