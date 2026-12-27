# Deployment Guide

DevKit is a Next.js 16 app. Every page is statically generated at build time, and all tool logic runs in the browser. It needs a Node.js host or a Next.js-compatible platform. It does not need a database, storage bucket, or server-side environment secrets.

## Current deployment status

As of 2026-12-26, this repository has **not been deployed** from the development environment. No hosting account or deployment token (`VERCEL_TOKEN`, `NETLIFY_AUTH_TOKEN`, `CLOUDFLARE_API_TOKEN`) is available there. There is no public URL yet. Do not describe the project as live until a deployment is completed and checked.

## Requirements

- Node.js 20.19 or newer. Node.js 22 LTS is recommended and pinned in `.nvmrc`.
- npm 10 or newer.
- A host that supports Next.js 16.5 (Vercel is the reference target) or a Node.js server that can run `npm run start`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | Public base URL without a trailing slash, such as `https://devkit.example.com`. Sets `metadataBase` for absolute Open Graph URLs, and enables `sitemap.xml` entries and the `Sitemap:` line in `robots.txt`. Without it, the site builds and works normally, but `sitemap.xml` has no URLs. |
| `NEXT_ALLOWED_DEV_ORIGINS` | No | Development only. Comma-separated origins allowed to load development assets behind a proxy. Not needed for production builds. |
| `NEXT_TELEMETRY_DISABLED` | No | Set to `1` to turn off Next.js CLI telemetry during build. CI sets this. |

There are no secret environment variables, API keys, or database URLs. Copy `.env.example` to `.env.local` only if you need to set `NEXT_PUBLIC_SITE_URL` locally.

## Option 1: Vercel (recommended)

Vercel detects Next.js automatically and does not need a `vercel.json`.

1. Sign in to Vercel and choose **Add New → Project**.
2. Import `https://github.com/fakten60-svg/OpenKit`.
3. Keep the detected settings:
   - Framework preset: **Next.js**
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: default (`.next`)
   - Node.js version: **22.x**
4. Under **Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with the final public URL, such as `https://your-project.vercel.app`. You can add a custom domain first and use that URL instead.
5. Click **Deploy**.
6. Open the deployment URL and check it (see the checklist below).
7. If you change the domain later, update `NEXT_PUBLIC_SITE_URL` and redeploy.

CLI alternative, after installing and signing in to the Vercel CLI on your own machine:

```bash
npm install -g vercel
vercel login
vercel
vercel --prod
```

CLI login or a `VERCEL_TOKEN` secret is required. Do not put tokens in the repository.

## Option 2: Any Node.js server

```bash
git clone https://github.com/fakten60-svg/OpenKit.git
cd OpenKit
npm ci
NEXT_PUBLIC_SITE_URL=https://devkit.example.com npm run build
NEXT_PUBLIC_SITE_URL=https://devkit.example.com npm run start -- --hostname 0.0.0.0 --port 3000
```

Put a reverse proxy (for example Nginx, Caddy, or your platform load balancer) in front of port 3000 and add HTTPS. The app sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers. Add HSTS and a Content-Security-Policy at the proxy if your security policy requires them.

The process is stateless. Multiple instances can run behind a load balancer without shared storage.

## Other platforms

Use any platform that supports Next.js 16.5 build output (for example a Node/Vercel-compatible host). The build command is `npm run build`; the start command is `npm run start`. Since there are no server-side data APIs, the app can also be adapted to static export if you change routing and headers, but that setup is not tested in this repository.

## Post-deployment checklist

- [ ] `https://<your-domain>/` loads in a private window without an account.
- [ ] The header, search, command palette (`Ctrl/Cmd + K`), theme toggle, and footer links work.
- [ ] The home page says "20 free tools" and shows all 20 tool cards.
- [ ] A sample tool from each category works: JSON Formatter, Base64 Encoder / Decoder, QR Code Generator, Regex Tester, Diff Checker, Color Converter, Unix Permissions Converter, and HTML Entity Encoder / Decoder.
- [ ] Copy and download actions work over HTTPS.
- [ ] In browser DevTools, the Network panel shows only app assets and no calls that carry tool input.
- [ ] `/robots.txt` and `/sitemap.xml` load. With `NEXT_PUBLIC_SITE_URL` set, the sitemap lists 21 URLs (home plus 20 tools) on your domain.
- [ ] Light and dark themes both render correctly, and the layout works at 390 px wide.
- [ ] Open Graph tags use the public URL when `NEXT_PUBLIC_SITE_URL` is set.

## Updating

1. Merge or push changes to `main`.
2. Confirm the GitHub Actions CI workflow passes (lint, typecheck, tests, build).
3. Redeploy the new commit on your host, or pull and rebuild on your server.
4. Repeat the checklist items that touch the changed area.

## Rollback

- On Vercel, promote the previous successful deployment, or revert the bad commit and push.
- On a Node server, check out the previous commit, run `npm ci`, rebuild, and restart the process.
