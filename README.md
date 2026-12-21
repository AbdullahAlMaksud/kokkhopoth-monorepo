# Kokkhopoth

Kokkhopoth is a Bengali science and technology magazine. Readers can explore a daily featured story, browse articles and videos, bookmark posts, and discover e-books and science instruments. Owners, editors and viewers have separate dashboard permissions.

Built with Next.js App Router, Node.js 24, TypeScript, Tailwind CSS, shadcn/ui, and Supabase Auth. Data access uses the Supabase Data API with PostgreSQL row level security (RLS).

[Quick start](#local) · [Publishing](#editor) · [Products and views](#catalog) · [Deployment](#deploy) · [Testing](#tests) · [Architecture and costs (Bengali)](docs/blog-plan.bn.md)

<a id="local"></a>
## Quick start

Use Node.js 24 and npm. Run `npm ci` and copy `.env.example` to `.env.local`. Set only these two values from Supabase Connect → Framework → Next.js.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your public `sb_publishable_…` key |

Use a dedicated Supabase project for development if you plan to test writes. Never put a secret key, service role key, or database password in either field. Without configuration the reader shows the bundled articles and videos, and publishing is disabled. No alternative database is selected.

Run `npm run dev -- --hostname 127.0.0.1 --port 3127` and visit [the homepage](http://127.0.0.1:3127/) or [the editor](http://127.0.0.1:3127/admin).

<a id="editor"></a>
## Publishing

| Task | Route |
| --- | --- |
| Read the daily feature and browse the video carousel | `/` |
| Filter articles by topic or read an article | `/blog`, `/blog/[id]` |
| Browse videos or open a player | `/videos`, `/videos/[id]` |
| See short video examples and request production | `/video-service` |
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

At `/admin/videos`, select **চ্যানেল থেকে খুঁজুন** to search recent public uploads from [Kokkhopoth on YouTube](https://www.youtube.com/@KokkhopathOfficial) and saved videos by title or video ID. This uses the channel’s public Atom feed and requires no YouTube API key. Choosing a result fills in the form and preserves any title already edited on the site. For older uploads or if YouTube is unavailable, enter a title and paste a YouTube watch, Shorts or share URL.

Save a draft or publish when ready. Reusing a video ID updates the existing entry. The homepage shows up to twelve published uploads. The short video service page links to [Facebook](https://www.facebook.com/KokkhopothOfficial/) for orders.

### Video studio

The default browser studio renders 3D scenes using Three.js and WebGL 2. Each sentence becomes a shot. Select a scene to edit its model, camera movement, focus, zoom, highlighted word and duration. Cinematic, clay and blueprint styles work in vertical and horizontal formats. The plain 2D renderer remains available for devices without WebGL 2.

Signed-in editors can match scenes to a library of camera and model presets using the bundled multilingual E5 model. Local Qwen or configured Gemini can call `list3DShots` and `compose3DScenes` to choose from those presets. The server validates the list length and IDs. Check the selections before export. Geometry is illustrative and the available models are fixed.

Preview and export share a timeline. On supported browsers, Mediabunny encodes each frame at 30 fps using WebCodecs, preferring H.264 MP4 and then VP9 WebM. Other browsers can use live MediaRecorder capture when supported. Keep the tab visible for live capture. Exports are silent and remain in browser memory. Download before editing again or leaving the page. See [texture credits](media/README.md).

See the [Bengali research report and operating guide](docs/ai-video-research.bn.md). The admin can retrieve a draft from published articles, edit scenes, match NASA footage with multilingual E5 and export captioned MP4 on the server. The browser recorder remains available separately. Download videos before leaving the page.

On Linux x64, use `ONNXRUNTIME_NODE_INSTALL=skip npm ci` for CPU inference. The first dev start or build fetches and verifies the E5 model. For local tool calls, run `npm run model:install` once, then keep `npm run model:local` running alongside Next. Optional Wan generation requires a local ComfyUI instance with the models linked in the report. The production site does not contact local services.

The public demo at `/studio-demo` uses an editable sample script and renders locally without a database or API key. AI generation requires an authenticated editor at `/admin/studio`. See the [Bengali studio plan](docs/blog-plan.bn.md#ভিডিও-স্টুডিওর-পরিকল্পনা).

### Manual collection

Use the inbox to collect headlines as a signed-in editor. For a command-line collection run, supply `EDITOR_EMAIL` and `EDITOR_PASSWORD` only to the local process running `npm run collect`. These values are never required on Vercel.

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
## Deploy to Vercel with Supabase

1. In a new Supabase project apply each SQL file under `supabase/migrations` in filename order once, followed by `supabase/seed.sql`. The seed preserves existing rows. The SQL uses Supabase Auth, the default public API schema and the built-in anon and authenticated roles.
2. In Auth → URL Configuration, set Site URL to the production origin and allow the exact `/admin/forgot-password` URL on that origin. Disable open registration for this private dashboard. Set up SMTP in Supabase if recipients are outside the project team. See [email delivery limits](https://supabase.com/docs/guides/auth/auth-smtp).
3. Set only the two public variables in Vercel Production and deploy. Invite the owner via Authentication → Users. Use their verified Auth UUID in SQL Editor to assign the first owner, once.

```sql
insert into public.team_members(id,email,name,role)
select id,email,'মালিক','owner' from auth.users
where id = 'REPLACE_WITH_OWNER_UUID'::uuid and (invited_at is not null or email_confirmed_at is not null);
```

4. Open the invitation link to set a password. Use `/admin/account` to change passwords and `/admin/forgot-password` for email recovery. Invite other users in Supabase Auth, then use `/admin/team` to bind their email to an editor or viewer role, change roles or disable access. A Supabase login alone has no editorial permissions. Only the owner can manage roles. Viewers have access to counts and their own account.
5. RLS checks the current session and role on each protected operation. Anonymous visitors can read published content and record a view via a constrained function. Avoid sharing the production variables with preview builds that need isolated data.

<a id="tests"></a>
## Testing

Run the unit tests, TypeScript checks, and production build from the repository root.

```sh
npm test
npm run check
npm run build
```

With the configured Next.js server running on port 3127, open a second terminal and run the smoke test.

```sh
node scripts/smoke.mjs
node --env-file=.env.local scripts/security-smoke.mjs
```

These read-only checks cover reader pages, anonymous redirects, HTTP access controls and public Supabase table visibility.

## Content and credits

[Sample articles and videos](src/lib/content.ts) · [RSS sources and filters](src/lib/feeds.mjs) · [Product covers](src/lib/catalog.ts) · [Original logo](docs/brand/logo-original.png)

Some covers and product illustrations are AI-generated. Science imagery and video sources include [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/), [NASA ISS](https://www.nasa.gov/international-space-station/), [NASA/JPL NISAR](https://science.nasa.gov/mission/nisar/), and NASA Goddard’s [SDO](https://svs.gsfc.nasa.gov/13641/), [LRO](https://svs.gsfc.nasa.gov/4619/), and [J. Schnittman and B. Powell](https://svs.gsfc.nasa.gov/14576/). Check the credits and usage permissions for each asset before commercial use.
