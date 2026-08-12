# TAKE — script to storyboard

A landing page with one live tool: paste a script, and it's broken into a
shot-by-shot storyboard (scene timing, visual description, voiceover line,
mood) using the Claude API.

The API key lives on the server (`/api/generate-storyboard.js`), never in
the browser — that's the whole reason this needs a real deploy instead of
just opening `index.html` locally.

## What you need before you start

- **A free [GitHub](https://github.com) account** (to host the code Vercel deploys from)
- **A free [Vercel](https://vercel.com) account** (the host)
- **An Anthropic API key** from [console.anthropic.com](https://console.anthropic.com) →
  API Keys. This is separate from a claude.ai subscription — it's pay-as-you-go,
  billed per request. Each storyboard generation costs a fraction of a cent to
  a few cents depending on script length. Add a card and, ideally, a spend
  limit under **Settings → Limits** in the console so a busy day can't run up
  a surprise bill.

## 1. Get the code onto GitHub

Download the project files, then from inside the folder:

```bash
git init
git add .
git commit -m "Initial commit"
```

Create a new empty repo on GitHub (no README/license, you already have
files), then:

```bash
git remote add origin https://github.com/YOUR-USERNAME/take-app.git
git branch -M main
git push -u origin main
```

## 2. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo
   you just pushed.
2. Vercel will detect it as a plain static + serverless project — no build
   settings to change.
3. Before clicking Deploy, open **Environment Variables** and add:
   - `ANTHROPIC_API_KEY` → your key from console.anthropic.com
4. Click **Deploy**. In under a minute you'll get a live URL like
   `take-app-yourname.vercel.app`.

Test it: open the URL, paste a script into the box, click **Break down
script**. If you see an error mentioning `ANTHROPIC_API_KEY`, double-check
step 3 and redeploy (Vercel → Deployments → ⋯ → Redeploy).

## 3. Point your own domain at it

In the Vercel project → **Settings → Domains**, add the domain you own and
follow the DNS instructions it gives you (usually one CNAME or A record at
your registrar). Vercel issues the HTTPS certificate automatically.

## 4. Testing changes locally (optional)

```bash
npm install -g vercel
cp .env.example .env   # then paste your real key into .env
vercel dev
```

This runs the same serverless function locally so you can edit
`index.html` or `api/generate-storyboard.js` and see changes before pushing.

## Before you share the link widely

Right now anyone with the URL can trigger a paid API call by clicking
**Break down script** — there's no login. For a personal daily-use tool
that's usually fine. If you're going to share it publicly, consider one of:

- A spend limit in the Anthropic console (above) as a hard backstop.
- A simple shared password: store a value in a `SITE_PASSWORD` env var,
  check it in `api/generate-storyboard.js` against a header the frontend
  sends, and gate the form behind a password prompt in `index.html`
  (`localStorage` is fine to use here — this restriction only applies
  inside Claude.ai's own artifact preview, not on a real deployed site).
- Vercel's built-in rate limiting / Firewall rules (Project → Firewall) if
  you're on a plan that includes it.

## What's real vs. what's shown for direction

- **Real:** the script → storyboard breakdown. It's a live call to Claude
  running on your own server with your own key.
- **Shown as product direction, not implemented:** AI voiceover, stock
  footage, captions, brand kit, multi-format export, team review, and the
  pricing tiers. Building those would mean integrating a text-to-speech
  API, a stock footage API, a video rendering pipeline, user accounts, and
  billing — each a separate project. Happy to help you build any one of
  those next, if you want to keep going.

## Project structure

```
take-app/
├── index.html                    # the whole frontend
├── api/
│   └── generate-storyboard.js    # serverless function, calls Anthropic server-side
├── package.json
├── .env.example
└── .gitignore
```
