# Terra Atelier — Architecture Firm Website

A complete marketing site and content management system for an architecture
practice. React + Tailwind on the front, ASP.NET Core + EF Core on the back.

The firm name, contact details and all page content are placeholders — see
[Making it yours](#making-it-yours).

---

## What's in it

**Public site**
- Homepage with a full-bleed hero, studio intro, featured work, services and process
- Projects index with category filtering, and a detail page per project (facts, story, gallery, related work)
- Services page with a stage-by-stage process breakdown
- Studio page with the team roster
- Journal (blog) index and post pages, rendered from Markdown
- Contact page with a validated enquiry form that writes to the database
- 404 page, skip-to-content link, scroll-reveal animations that respect `prefers-reduced-motion`

**Studio CMS** (`/admin`, JWT-protected)
- Overview dashboard with counts and the latest enquiries
- Full CRUD for projects (including an orderable image gallery), services, team and journal posts
- Markdown preview in the journal editor
- Enquiry inbox with handled/unhandled filtering

---

## Requirements

| | Version used |
|---|---|
| .NET SDK | 11.0 |
| Node.js | 20+ |

---

## Two modes

The site builds in either of two modes, which is what makes it deployable for
free while keeping the CMS available when you want it.

| | Content from | Contact form | `/admin` CMS |
|---|---|---|---|
| **static** (default) | `client/src/data/` | Netlify Forms | Unavailable |
| **api** | the .NET API | the .NET API | Full CRUD |

Static mode is what deploys. It needs no backend, no database and no secrets,
so the whole site is a free static deploy. API mode is for editing content
through the CMS locally.

```bash
npm run dev        # static mode — no backend needed
npm run dev:api    # api mode — expects the .NET API on :5199
```

## Running it

Two processes. Open two terminals.

**1 — API** (http://localhost:5199)

```bash
cd server/ArchFirm.Api
dotnet run
```

On first run it creates `archfirm.db`, applies migrations and seeds six projects,
six services, four team members, three journal posts and one admin account.

**2 — Frontend** (http://localhost:5173)

```bash
cd client
npm install
npm run dev:api    # or `npm run dev` for static mode, which needs no API
```

Vite proxies `/api/*` through to the API, so there is no CORS fiddling in development.

Then open **http://localhost:5173**.

### Signing in to the CMS

Go to http://localhost:5173/admin.

The development credentials come from `appsettings.Development.json`
(`Seed:AdminEmail` / `Seed:AdminPassword`). They are development-only values —
change them before this is reachable by anyone else, and see
[Before you deploy](#before-you-deploy).

---

## Project layout

```
Arch/
├── netlify.toml                    Netlify build config (base dir, SPA redirect)
│
├── client/                         React + Tailwind frontend
│   ├── index.html                  page metadata + hidden Netlify form
│   ├── vite.config.js              dev server, /api proxy
│   └── src/
│       ├── data/                   ← site content for the static build
│       ├── components/             Header, Footer, Layout, ProjectCard, Prose, ui
│       ├── lib/                    api client (static + live), auth, hooks
│       ├── pages/                  public pages
│       │   └── admin/              CMS pages (api mode only)
│       ├── config.js               ← firm name, contact details, nav, form options
│       ├── index.css               Tailwind theme tokens
│       └── App.jsx                 routes
│
└── server/ArchFirm.Api/            ASP.NET Core API
    ├── Controllers/                public + admin endpoints
    ├── Data/                       DbContext, migrations, seed data
    ├── Dtos/                       request/response records
    ├── Models/                     EF entities
    ├── Services/                   JWT issuing, slug generation
    └── Program.cs                  DI, auth, CORS, pipeline
```

---

## API

Public endpoints need no authentication.

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/api/projects?category=&featured=` | Published projects |
| GET | `/api/projects/categories` | Distinct categories in use |
| GET | `/api/projects/{slug}` | One project with its gallery |
| GET | `/api/services` | Published services |
| GET | `/api/team` | Published team members |
| GET | `/api/journal` | Published posts (list view) |
| GET | `/api/journal/{slug}` | One post |
| POST | `/api/inquiries` | Submit the contact form |

Admin endpoints require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Exchange credentials for a JWT |
| GET | `/api/auth/me` | Current admin identity |
| GET | `/api/admin/stats` | Dashboard counts |
| GET POST | `/api/admin/projects` | List / create |
| GET PUT DELETE | `/api/admin/projects/{id}` | Read / update / delete |
| GET POST | `/api/admin/services` | List / create |
| GET PUT DELETE | `/api/admin/services/{id}` | Read / update / delete |
| GET POST | `/api/admin/team` | List / create |
| GET PUT DELETE | `/api/admin/team/{id}` | Read / update / delete |
| GET POST | `/api/admin/journal` | List / create |
| GET PUT DELETE | `/api/admin/journal/{id}` | Read / update / delete |
| GET | `/api/admin/inquiries?handled=` | Enquiry inbox |
| PATCH | `/api/admin/inquiries/{id}/handled?value=` | Mark handled |
| DELETE | `/api/admin/inquiries/{id}` | Delete an enquiry |

In development, the OpenAPI document is served at `/openapi/v1.json`.

---

## Making it yours

**Firm identity** — `client/src/config.js` holds the name, tagline, email,
telephone, address, social links, navigation and the contact form's project-type
and budget options. Change it there and it updates across the header, footer,
contact page and metadata.

**Page title and description** — `client/index.html`.

**Colours and type** — `client/src/index.css`. The palette lives in the `@theme`
block as `shell` (warm neutrals), `ink` (text), `clay` (terracotta accent) and
`olive` (secondary). Fonts are Fraunces for display and DM Sans for body, loaded
in `index.html`.

**Content** — in static mode, edit the files in `client/src/data/`
(`projects.js`, `services.js`, `team.js`, `journal.js`) and push; Netlify
rebuilds automatically. In api mode, use the CMS at `/admin`.

**Images** — the seeded content uses Unsplash URLs as placeholders. The CMS takes
image URLs, so point them at your own photography or a CDN. There is no file
upload yet; see [Ideas for next](#ideas-for-next).

**The homepage hero image** is hardcoded in `client/src/pages/Home.jsx` (so it
paints immediately with no loading flash) rather than coming from the CMS.

**Starting from an empty site** — delete `server/ArchFirm.Api/archfirm.db` and
comment out the content blocks in `Data/DbSeeder.cs`, keeping the admin-user
block so you can still sign in.

---

## Deploying to Netlify

The repository root holds `netlify.toml`, which is the whole configuration:

```toml
[build]
  base    = "client"      # the frontend is not at the repo root
  command = "npm run build"
  publish = "dist"
```

Connect the repo in Netlify and it builds on every push to `main`. No
environment variables are required.

**If you see "Page not found"** after connecting the repo, Netlify is almost
certainly publishing the repository root instead of `client/dist`. Check that
`netlify.toml` is committed at the root, and that nothing in the Netlify UI
(Site configuration to Build and deploy) overrides the base, command or publish
directory, since UI settings take precedence over the file.

### Contact form

Submissions are handled by Netlify Forms and appear under **Forms** in the site
dashboard.

Netlify discovers forms by scanning built HTML, which it cannot do for a form
React renders at runtime, so the build injects a hidden copy. Both that copy and
the visible form are generated from one definition in
`client/src/lib/enquiryForm.js` — **to add or rename a field, edit that file
only**. The hidden form, the submitted payload and the validation rules all
follow from it.

Spam is filtered by Akismet, plus a `bot-field` honeypot. Check the Spam tab as
well as All if a submission seems missing. Set up a notification email under
Forms to Form notifications, otherwise submissions sit in the dashboard unseen.

## Before you deploy

These apply only if you deploy the .NET API. The static Netlify deploy needs
none of them.

1. **Set a real JWT signing key.** `appsettings.Development.json` contains a
   throwaway key for local use. In production supply your own via environment
   variable `Jwt__Key` or user-secrets — at least 32 characters, randomly
   generated. The API refuses to start without one.

   ```bash
   cd server/ArchFirm.Api
   dotnet user-secrets init
   dotnet user-secrets set "Jwt:Key" "$(openssl rand -base64 48)"
   dotnet user-secrets set "Seed:AdminPassword" "a-real-password"
   ```

2. **Change the seeded admin credentials.** The seeder only creates the account
   when no admin exists, so set `Seed:AdminEmail` / `Seed:AdminPassword` before
   the first production run.

3. **Set `Cors:Origins`** to your real frontend origin. It defaults to
   `http://localhost:5173`.

4. **Consider a different database.** SQLite is fine for a brochure site with one
   editor. To move to SQL Server or PostgreSQL, swap the provider in
   `Program.cs` (`UseSqlite` → `UseSqlServer` / `UseNpgsql`), add the matching
   package, update the connection string and regenerate migrations.

5. **Review the startup migration call.** `Program.cs` runs
   `Database.MigrateAsync()` on boot, which is convenient but not ideal if you
   ever run more than one instance. Move it to a deployment step if you scale out.

6. **Serve the frontend build.** `npm run build` emits `client/dist`. Host it
   statically (any CDN or static host) and point `VITE_API_BASE` at the deployed
   API, or serve it from the API with `UseStaticFiles` plus an SPA fallback.

---

## Notes on a few decisions

**Contact form spam** — the form carries a hidden honeypot field plus a
server-side rule allowing one submission per email address every five minutes.
Neither is a substitute for a real captcha if the site attracts attention.

**Markdown** — `components/Prose.jsx` is a small block parser handling headings,
paragraphs, lists, blockquotes and bold/italic. It builds React elements rather
than injecting HTML, so stored content cannot inject scripts. If you need full
Markdown, swap it for `react-markdown` and sanitize.

**Token storage** — the JWT is kept in `localStorage` and cleared on expiry or a
401. That is a deliberate simplicity trade-off appropriate to a single-editor
CMS; if the admin area grows, move to an httpOnly refresh-token cookie.

**Code splitting** — the whole admin bundle is lazy-loaded, so public visitors
never download it.

---

## Ideas for next

- Image uploads (local disk or S3/Blob) instead of pasted URLs
- Email notification when an enquiry arrives
- Drag-and-drop ordering for projects, services and team
- Per-page SEO fields and generated `sitemap.xml` / Open Graph tags
- A second admin role for editors who should not delete things
- Tests: integration tests against the API, and a smoke test for the admin flow
