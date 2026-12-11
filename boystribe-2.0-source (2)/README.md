# BOYSTRIBE 2.0 — Student Life Platform

**Find Your Space. Build Your Tribe.**

A responsive React + TypeScript + Vite starter for the BOYSTRIBE student platform. The project keeps the product areas from the original BOYSTRIBE experience and gives them a more maintainable component-based foundation.

## Included in this starter

- Responsive app shell: collapsible navigation, tablet/mobile layout, global search and profile menu.
- Midnight Pro, Royal Navy, Graphite Elite and Arctic Light themes; saved locally.
- Dashboard, accommodation directory UI, saved listings, filters and sample data labels.
- Working attendance calculator and monthly budget/rent split calculator.
- Starter screens for roommate match, mess/tiffin, student market, communities, chat, events, notes/PYQ, PMPML guide, lost & found, jobs and AI Sahayak.
- Supabase Auth sign-up/sign-in wiring (enabled after environment setup).
- Initial secure Supabase schema with row-level security policies.
- GitHub Actions workflow for GitHub Pages deployment.

## 1. Run locally

Install Node.js 20 or later. From this folder:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite.

## 2. Connect Supabase

1. Create a Supabase project.
2. Open **Project Settings → API** and copy the Project URL and anon/public key.
3. Add them to `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

4. In Supabase **SQL Editor**, review and run `supabase/schema.sql` on a new project.
5. Enable email authentication in Supabase Auth and configure the allowed redirect URLs.
6. Create your own account, then promote that account to admin manually using the SQL comment at the end of the schema.

Never put the Supabase `service_role` key in `.env.local`, frontend code, or GitHub. The anon key is expected to be public and is protected by RLS.

## 3. Deploy to your existing GitHub Pages URL

This project is configured for:

`https://kamlesh8484.github.io/boystribe/`

1. Back up the current repository before replacing files.
2. Copy the contents of this project into the root of your existing `boystribe` repository.
3. In GitHub repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
4. In **Settings → Secrets and variables → Actions**, add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Push to the `main` branch. The included workflow builds and deploys the site.

This starter uses `HashRouter` so direct page refreshes work on GitHub Pages without server-side rewrite configuration.

## Important before public launch

- The accommodation cards are illustrative sample data, not verified or live listings. Replace `src/data/demo.ts` with Supabase queries and an approval process before accepting enquiries.
- The UI scaffolds all listed modules, but several screens are currently product placeholders. Chat, roommate matching, food plans, marketplace, notes, events, jobs and admin moderation still need their database workflows and tests implemented.
- AI Sahayak is a safe UI placeholder. Connect an AI provider through a server-side Edge Function or backend endpoint; never store an AI secret in browser localStorage or frontend source.
- Do not reuse the old PIN-based login, plaintext PIN storage, browser-side master-admin checks, or permissive `USING (true)` policies from the previous SQL. Use Supabase Auth + RLS instead.
- Add image storage bucket policies, rate limits, email verification, abuse reporting workflows, backups, monitoring and privacy/terms pages before production use.
- The provided SQL is a clean starter schema. If your existing Supabase project already contains `tribe_members` and other tables, take a backup and review migration compatibility before running it.

## Project structure

```text
src/
  App.tsx             App shell, routes, screens and interactions
  styles.css          Responsive design system and themes
  data/demo.ts        Sample accommodation cards and navigation map
  lib/supabase.ts     Supabase client configuration
  main.tsx            React entry point
supabase/
  schema.sql          Initial schema and RLS policies
.github/workflows/
  deploy.yml          GitHub Pages CI/CD workflow
```
