# Kokkhopoth

Kokkhopoth is a Bengali science and technology magazine. Readers can explore a daily featured story, browse articles and videos, bookmark posts, and discover e-books and science instruments. A single editor manages the site through a private dashboard.

Built with Next.js App Router, Node.js 24, TypeScript, Tailwind CSS, shadcn/ui, and Better Auth. The app uses SQLite for local development and Neon PostgreSQL in production.

[Quick start](#local) · [Publishing](#editor) · [Products and views](#catalog) · [Deployment](#deploy) · [Testing](#tests) · [Architecture and costs (Bengali)](docs/blog-plan.bn.md)

<a id="local"></a>
## Quick start

Install Node.js 24, npm, and Git. From the repository root, install the dependencies and create a local environment file if one does not already exist.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
```

Edit `.env.local` using [.env.example](.env.example) as a reference. Leave `DATABASE_URL` empty for local SQLite. Run `openssl rand -hex 32` twice to generate separate values for the initial password and the session secret.

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | Email address of the authorized editor. The local example uses `admin@kokkhopoth.local`. |
| `ADMIN_PASSWORD` | Initial editor password, 16–128 characters. The setup script and local smoke test use it. |
| `BETTER_AUTH_SECRET` | Random session secret of at least 32 characters. |
| `BETTER_AUTH_URL` | Exact site origin. Use `http://127.0.0.1:3127` locally and the public HTTPS origin in production. |
| `DATABASE_URL` | TLS connection string for Neon PostgreSQL. Required in production for publishing and view counts. |
| `GEMINI_API_KEY` | Enables Gemini translation and video script drafting. |
| `GEMINI_MODEL` | Optional model override. Defaults to `gemini-3.5-flash-lite`. |

Create the local database and editor account, then start the development server.

```sh
npm run admin:setup -- --local
npm run dev -- --hostname 127.0.0.1 --port 3127
```

Open the [homepage](http://127.0.0.1:3127/) or [editor sign-in page](http://127.0.0.1:3127/admin). Sign in with `ADMIN_EMAIL` and the password used during setup. Use the exact host in `BETTER_AUTH_URL` because browsers treat `localhost` and `127.0.0.1` as different origins.

The setup command creates the application and Better Auth tables in `.local/kokkhopoth.db`. Better Auth stores a password hash in the database. Repeating setup or changing `ADMIN_PASSWORD` leaves an existing password unchanged. Public registration is disabled. Sessions last eight hours.

<a id="editor"></a>
## Publishing

| Task | Route |
| --- | --- |
| Read the daily feature and browse the video carousel | `/` |
| Filter articles by topic or read an article | `/blog`, `/blog/[id]` |
| Browse videos or open a player | `/videos`, `/videos/[id]` |
| Search titles and topics or open browser bookmarks | `/search`, `/saved` |
| Sign in, manage articles, and schedule featured stories | `/admin`, `/admin/posts` |
| Collect news | `/admin/inbox` |
| Draft a Bengali script, preview animation and download a video | `/admin/studio` |
| Write or edit an article | `/admin/posts/new`, `/admin/posts/[id]/edit` |

1. Run the collector from the editor inbox. It saves relevant headlines, sources, and links from NASA, ESA, and MIT News RSS feeds. It skips duplicate URLs.
2. Open the source, verify the facts, and confirm that you have permission to reuse the material. Start a draft, write in Bengali, or paste an authorized excerpt into Gemini and review the translation.
3. Add a cover, source attribution, and an optional YouTube or Facebook video link. Publishing the article adds its video to the video library.
4. Open `/admin/posts` and select the date on which the article should appear on the homepage. The editorial calendar uses `Asia/Dhaka` time.

### Video studio

Enter an idea and request a Gemini draft, or write your own script. Review the facts before exporting. Each sentence or new line starts a scene. Long text wraps into additional scenes, up to 15 total. Pick a visual style and a portrait or landscape layout, then preview and record. Keep the tab in front until recording finishes. Download the silent MP4 or WebM before leaving the page. The app does not save drafts, upload files or publish videos automatically.

Vercel preview builds also expose a sample-only workspace at `/studio-demo`. It works without a database or API key and cannot invoke an authenticated generation request without an editor session. See the [Bengali studio plan](docs/blog-plan.bn.md#ভিডিও-স্টুডিওর-পরিকল্পনা).

### Manual collection

You can also run the worker from a trusted terminal. Choose the command for your database. Each run processes one batch and exits. The project has no scheduled collection job or public collection endpoint.

```sh
npm run collect -- --local   # Local SQLite
npm run collect              # PostgreSQL configured by DATABASE_URL
```

<a id="catalog"></a>
## Products and views

### Product catalog

Create an e-book or science instrument at `/admin/products/new`. Enter a name, description, and price in Bangladeshi taka. Choose one of four built-in covers or provide a public HTTPS image URL. The database stores prices as integer paisa.

Manage drafts, edit listings, and unpublish products at `/admin/products`. Readers can browse published items at `/products` and open individual listings at `/products/[id]`. The homepage shows up to three recently updated products and hides the section when the catalog is empty.

**The catalog currently supports browsing only.** Orders, payments, and e-book downloads are unavailable.

### View counts

The dashboard at `/admin/views` reports views for the homepage and published article, video, and product detail pages. Each browser counts once per page in a 30-minute window. A video view records a visit to the player page. It does not confirm playback.

The browser keeps a random identifier in local storage. The server stores a page-specific hash and expiry time to suppress repeat views. Clearing local storage, blocking scripts, or automated traffic can affect the totals.

<a id="deploy"></a>
## Deploy to Vercel with Neon PostgreSQL

1. Create a Neon database. In a trusted terminal, set the production values for `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`. Use separate credentials for development, preview, and production.
2. Before the first deployment, create the content tables, run the Better Auth migrations, and provision the editor account. These commands leave local SQLite data in place and do not copy it to Neon.

   ```sh
   npm run db:setup
   npm run admin:setup
   ```

3. In Vercel, select the repository root, the Next.js preset, and Node.js 24. Set `DATABASE_URL`, `ADMIN_EMAIL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` as server-side environment variables. Add the Gemini settings if you use translation. Omit `ADMIN_PASSWORD` from the deployed app. Keep secrets out of variables prefixed with `NEXT_PUBLIC_`.
4. After deployment, verify sign-in, draft privacy, homepage scheduling, view counts, and sign-out. Without a production database, the bundled sample articles remain readable, while publishing and view tracking are disabled.

Review [Vercel’s terms](https://vercel.com/legal/terms) before using the site commercially.

<a id="tests"></a>
## Testing

Run the unit tests, TypeScript checks, and production build from the repository root.

```sh
npm test
npm run check
npm run build
```

With the local SQLite development server running on port 3127, open a second terminal and run the smoke test.

```sh
node scripts/smoke.mjs
```

The smoke test checks navigation, search, authentication, session revocation, draft privacy, product publishing, and repeat view counts. It temporarily publishes test articles and products in local SQLite and removes them afterward.

## Content and credits

[Sample articles and videos](src/lib/content.ts) · [RSS sources and filters](src/lib/feeds.mjs) · [Product covers](src/lib/catalog.ts) · [Original logo](docs/brand/logo-original.png)

Some covers and product illustrations are AI-generated. Science imagery and video sources include [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/), [NASA ISS](https://www.nasa.gov/international-space-station/), [NASA/JPL NISAR](https://science.nasa.gov/mission/nisar/), and NASA Goddard’s [SDO](https://svs.gsfc.nasa.gov/13641/), [LRO](https://svs.gsfc.nasa.gov/4619/), and [J. Schnittman and B. Powell](https://svs.gsfc.nasa.gov/14576/). Check the credits and usage permissions for each asset before commercial use.
