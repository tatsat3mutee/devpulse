# Launch Diffbrief (DevPulse) on Vercel or Render

The daily digest pipeline is **already running** on GitHub Actions and publishing fresh 50-story editions to the `site` branch (`latest.json`). The only piece that was offline was the EC2 host (`diffbrief.tatsatpandey.com` timed out).

You do **not** need EC2 or a server rewrite to go live. Pick either option below — both deploy in under 3 minutes on free tiers.

## Option 1: Render Blueprint (Zero Build Time, Recommended)

`render.yaml` is already configured to serve the pre-built `site` branch directly (no Astro rebuild on Render) and optionally run the sync API.

1. Open [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**.
2. Select `tatsat3mutee/devpulse`.
3. Render creates:
   - **`devpulse-site`** (static site, auto-deploys whenever GitHub Actions updates the `site` branch).
   - **`devpulse-api`** (optional Docker API for Google/GitHub sign-in & cross-device sync — leave unconfigured if you only want browser-local notes/saves).
4. If you aren't using the custom domain yet, open your live `*.onrender.com` URL right away, and set the GitHub repository variable:
   - `PUBLIC_SITE_URL=https://<your-service>.onrender.com`
5. When ready for `diffbrief.tatsatpandey.com`, point its DNS CNAME at the Render target shown in the dashboard.

## Option 2: Vercel (Auto-Build on Push)

`vercel.json` is preconfigured for Astro + Bun with matching response headers (`/json`, `/sw.js`, `/latest.json`, immutable `/_astro/*` assets).

1. Open [Vercel](https://vercel.com/new) and import `tatsat3mutee/devpulse`.
2. Keep the detected defaults (`vercel.json` sets `installCommand`, `buildCommand`, and `outputDirectory: "dist"`).
3. Optional environment variables (same as GitHub Actions):
   - `SITE_URL=https://<your-project>.vercel.app` (or `https://diffbrief.tatsatpandey.com`)
   - `PUBLIC_API_URL`, `PUBLIC_GISCUS_*`, `PUBLIC_GOOGLE_SITE_VERIFICATION`, `PUBLIC_BING_SITE_VERIFICATION`
4. Click **Deploy**.
5. Set the GitHub repository variable `PUBLIC_SITE_URL` to your live Vercel URL so **Freshness check** and **Publish site** verify the right address.

## Verify Health

Once live, check:
- `https://<your-url>/latest.json` — should show today's UTC/IST date and `"status":"published"`.
- `https://<your-url>/rss.xml` and `/week/rss.xml`.
- Trigger **Actions → Freshness check → Run workflow** to confirm both the `site` branch and live URL match today.
