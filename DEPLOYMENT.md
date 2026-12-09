# Deploying ANVESA to Vercel

ANVESA is a Next.js App Router application with a Node.js serverless Route Handler (`/api/research/search`) and zero required API keys or databases.

## 1. Prerequisites

- A GitHub, GitLab, or Bitbucket repository containing the `ANVESA` project root.
- A [Vercel](https://vercel.com) account (Hobby/Free tier is sufficient).

> **Note for this workspace:** `C:\Users\AARJU\Downloads\ANVESA` does not currently have its own `.git` directory. Initialize Git inside the `ANVESA` directory before pushing so you do not commit unrelated parent files.

## 2. Environment Variables

No environment variables are required for deployment.

- `OPENALEX_API_KEY` *(optional)* — Increases OpenAlex daily request quota if you add a free key from `https://openalex.org/settings/api`. Never expose private keys with `NEXT_PUBLIC_`.

## 3. Runtime & Build Behavior

- **Framework Preset:** Next.js (auto-detected by Vercel)
- **Build Command:** `npm run build`
  - On Linux (Vercel), `scripts/next-cli.mjs` runs standard `next build` with native SWC.
  - On Windows hosts where Application Control blocks native `.node` addons or Turbopack font fetching fails, `scripts/next-cli.mjs` falls back to `--webpack` and `@next/swc-wasm-nodejs`.
- **API Route (`/api/research/search`):**
  - Runs on the Node.js serverless runtime (`ƒ Dynamic`), fetching OpenAlex, arXiv, and Crossref in parallel with an `8.5s` per-source timeout.
  - Returns `Cache-Control: public, s-maxage=120, stale-while-revalidate=300` so Vercel's Edge Cache absorbs repeated identical searches.
  - Also maintains a per-instance bounded in-memory TTL cache (5 minutes).

## 4. Step-by-Step Deployment

```bash
# 1. Initialize a dedicated Git repository inside ANVESA
cd C:\Users\AARJU\Downloads\ANVESA
git init
git add .
git commit -m "Initial production-ready ANVESA release"

# 2. Push to your GitHub repository
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Then in the **Vercel Dashboard**:
1. Click **Add New → Project** and import your repository.
2. Keep **Framework Preset** as `Next.js` and **Root Directory** as `./`.
3. *(Optional)* Add `OPENALEX_API_KEY` under **Environment Variables**.
4. Click **Deploy**.
5. After deployment, verify `/`, `/discover?q=topological+insulators`, `/explore`, `/lab`, `/library`, `/projects`, and `/about`.
