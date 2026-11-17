# MESA website

The restaurant website and its admin panel (Next.js 16, React 19, Tailwind 4). One codebase
serves every client: each restaurant is a folder in `sites/` with its `config.json` and photos.
The API is in `../server`.

## Run it locally

```bash
cp .env.example .env.local     # then fill in IRON_SESSION_PASSWORD at least
npm install
npm run dev                    # http://localhost:3000, site "demo"
```

The API must be running too (`../server`, `npm run start:dev`, port 8000).
To preview another restaurant: `MESA_SITE=kebab-house npm run dev`.

## How a site is put together

| Where                      | What                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `sites/<slug>/config.json` | Brand, colours, pages and their sections, features, SEO, legal texts. Checked by `config/schema.ts` |
| `sites/<slug>/public/`     | That restaurant's logo and photos, served at `/site/…`                                              |
| `scripts/use-site.mjs`     | Runs before `dev` and `build`: copies the chosen site into place                                    |
| `app/(root)`               | The public website                                                                                  |
| `app/admin` + `admin/`     | The restaurant's admin panel                                                                        |
| `proxy.ts`                 | Sign-in check and token refresh on every protected page                                             |

## A new client

```bash
npm run new-site -- path/to/their-config.json --slug kebab-house --domain kebabhouse.com
```

It writes `sites/<slug>/` (commit it) and `.private/<slug>/` (never commit: env files with
secrets, and a `CHECKLIST.md` with every step to go live on Vercel and Render).

## Scripts

| Command                       | Does                                                |
| ----------------------------- | --------------------------------------------------- |
| `npm run dev`                 | Local site with hot reload                          |
| `npm run build` / `npm start` | Production build / serve it                         |
| `npm run lint`                | ESLint                                              |
| `npm run new-site`            | Create a client's site from their onboarding config |

## Security notes

- Every response carries security headers (`next.config.ts`). A stricter Content Security
  Policy is sent as _report-only_: open the browser console on a client's site with all
  their tags on; when there are no violations, rename that header to enforce it.
- Secrets live only in env vars. `.private/` and `.env*` (except `.env.example`) stay out of git.
