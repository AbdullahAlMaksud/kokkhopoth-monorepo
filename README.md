# Kokkhopoth

Kokkhopoth is a Bengali science and technology magazine. Readers can explore a daily featured story, browse articles and videos, bookmark posts, and discover e-books and science instruments. A single editor manages the site through a private dashboard.

Built with Next.js App Router, Node.js 24, TypeScript, Tailwind CSS, shadcn/ui, and Better Auth. The site, editorial tools, authentication and view counters share PostgreSQL. Local development uses Docker Compose and production uses Neon.

[Quick start](#local) · [Publishing](#editor) · [Products and views](#catalog) · [Deployment](#deploy) · [Testing](#tests) · [Architecture and costs (Bengali)](docs/blog-plan.bn.md)

<a id="local"></a>
## Quick start

Install Node.js 24, npm, Git and Docker Compose. From the repository root, install the dependencies and create a local environment file if one does not already exist.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
```

Edit `.env.local` using [.env.example](.env.example) as a reference. Run `openssl rand -hex 32` three times. Use independent values for the local PostgreSQL password, the editor password and the session secret. Replace `REPLACE_ME` in the local connection URL with the value of `POSTGRES_PASSWORD`.

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | Email address of the authorized editor. The local example uses `admin@kokkhopoth.local`. |
| `ADMIN_PASSWORD` | Initial editor password, 16–128 characters. The setup script and local smoke test use it. |
| `BETTER_AUTH_SECRET` | Random session secret of at least 32 characters. |
| `BETTER_AUTH_URL` | Exact site origin. Use `http://127.0.0.1:3127` locally and the public HTTPS origin in production. |
| `DATABASE_URL` | PostgreSQL connection URL. Use the Neon pooled TLS URL for production. |
| `GEMINI_API_KEY` | Enables Gemini translation and video script drafting. |
| `GEMINI_MODEL` | Optional model override. Defaults to `gemini-3.5-flash-lite`. |

Create the local database and editor account, then start the development server.

```sh
docker compose --env-file .env.local up -d --wait postgres
npm run db:setup
npm run admin:setup -- --local
npm run dev -- --hostname 127.0.0.1 --port 3127
```

Open the [homepage](http://127.0.0.1:3127/) or [editor sign-in page](http://127.0.0.1:3127/admin). Sign in with `ADMIN_EMAIL` and the password used during setup. Use the exact host in `BETTER_AUTH_URL` because browsers treat `localhost` and `127.0.0.1` as different origins.

The local database listens on loopback port 55432 with a persistent Docker volume. Setup seeds the initial stories, pins and channel uploads without replacing existing rows. Better Auth stores a password hash in the database. Repeating setup or changing `ADMIN_PASSWORD` leaves an existing password unchanged. Public registration is disabled. Sessions last eight hours.

<a id="editor"></a>
## Publishing

| Task | Route |
| --- | --- |
| Read the daily feature and browse the video carousel | `/` |
| Filter articles by topic or read an article | `/blog`, `/blog/[id]` |
| Browse videos or open a player | `/videos`, `/videos/[id]` |
| Search titles and topics or open browser bookmarks | `/search`, `/saved` |
| Sign in, manage articles, and schedule featured stories | `/admin`, `/admin/posts` |
| Publish YouTube videos and Shorts independently of articles | `/admin/videos` |
| Collect news | `/admin/inbox` |
| Draft a Bengali script, preview animation and download a video | `/admin/studio` |
| Write or edit an article | `/admin/posts/new`, `/admin/posts/[id]/edit` |

1. Run the collector from the editor inbox. It saves relevant headlines, sources, and links from NASA, ESA, and MIT News RSS feeds. It skips duplicate URLs.
2. Open the source, verify the facts, and confirm that you have permission to reuse the material. Start a draft, write in Bengali, or paste an authorized excerpt into Gemini and review the translation.
3. Add a cover, source attribution, and an optional YouTube or Facebook video link. Publishing the article adds its video to the video library.
4. Open `/admin/posts` and select the date on which the article should appear on the homepage. The editorial calendar uses `Asia/Dhaka` time.

### Channel videos

Use `/admin/videos` to enter a title and a YouTube watch, Shorts or share URL. Save a draft or publish immediately. The homepage shows the latest twelve published uploads. Updating the title of an existing upload keeps its URL. The initial five uploads came from [Kokkhopoth on YouTube](https://www.youtube.com/@KokkhopathOfficial). Add new uploads through the editor. Video production inquiries link to [the Facebook page](https://www.facebook.com/KokkhopothOfficial/).

### Video studio

See the [Bengali research report and operating guide](docs/ai-video-research.bn.md). The admin can retrieve a draft from published articles, edit scenes, match NASA footage with multilingual E5 and export captioned MP4 on the server. The browser recorder remains available separately. Download videos before leaving the page.

On Linux x64, use `ONNXRUNTIME_NODE_INSTALL=skip npm ci` for CPU inference. The first dev start or build fetches and verifies the E5 model. For local tool calls, run `npm run model:install` once, then keep `npm run model:local` running alongside Next. Optional Wan generation requires a local ComfyUI instance with the models linked in the report. The production site does not contact local services.

The public demo at `/studio-demo` uses an editable sample script and renders locally without a database or API key. AI generation requires an authenticated editor at `/admin/studio`. See the [Bengali studio plan](docs/blog-plan.bn.md#ভিডিও-স্টুডিওর-পরিকল্পনা).

### Manual collection

You can also run the worker from a trusted terminal. Choose the command for your database. Each run processes one batch and exits. The project has no scheduled collection job or public collection endpoint.

```sh
npm run collect -- --local   # Require a loopback PostgreSQL connection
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
2. Before the first deployment, create the content tables, run the Better Auth migrations, and provision the editor account. These commands leave local PostgreSQL data in place and do not copy it to Neon.

   ```sh
   npm run db:setup
   npm run admin:setup
   ```

3. In Vercel, select the repository root, the Next.js preset, and Node.js 24. Set `DATABASE_URL`, `ADMIN_EMAIL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` as server-side environment variables. Add the Gemini settings if you use translation. Omit `ADMIN_PASSWORD` from the deployed app. Keep secrets out of variables prefixed with `NEXT_PUBLIC_`.
4. After deployment, verify sign-in, draft privacy, homepage scheduling, view counts, and sign-out. Vercel production builds require a PostgreSQL connection. Preview builds without storage display bundled examples with publishing disabled.

Review [Vercel’s terms](https://vercel.com/legal/terms) before using the site commercially.

<a id="tests"></a>
## Testing

Run the unit tests, TypeScript checks, and production build from the repository root.

```sh
npm test
npm run check
npm run build
```

With the local PostgreSQL development server running on port 3127, open a second terminal and run the smoke test.

```sh
node scripts/smoke.mjs
```

The smoke test checks navigation, search, authentication, session revocation, draft privacy, product publishing, and repeat view counts. It temporarily publishes test articles and products in local PostgreSQL and removes them afterward.

## Content and credits

[Sample articles and videos](src/lib/content.ts) · [RSS sources and filters](src/lib/feeds.mjs) · [Product covers](src/lib/catalog.ts) · [Original logo](docs/brand/logo-original.png)

Some covers and product illustrations are AI-generated. Science imagery and video sources include [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/), [NASA ISS](https://www.nasa.gov/international-space-station/), [NASA/JPL NISAR](https://science.nasa.gov/mission/nisar/), and NASA Goddard’s [SDO](https://svs.gsfc.nasa.gov/13641/), [LRO](https://svs.gsfc.nasa.gov/4619/), and [J. Schnittman and B. Powell](https://svs.gsfc.nasa.gov/14576/). Check the credits and usage permissions for each asset before commercial use.
