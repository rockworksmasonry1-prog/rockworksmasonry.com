# Rock Works Masonry — website

Rock Works Masonry Inc, masonry & hardscape contractor in Springville, NY.

- **Real domain:** https://www.rockworksmasonry.com (not connected yet)
- **Preview:** https://rockworksmasonry.pages.dev
- **Repo:** https://github.com/rockworksmasonry1-prog/rockworksmasonry.com
- **Hosting:** Cloudflare Pages: build command `npm run build`, output folder `dist`

## How the site is built

All the words live in JSON. `build.js` fills the HTML templates with them and writes
finished pages to `dist/`, so every word, link and piece of schema is in the raw HTML
that Google and AI search crawlers read. Browser JavaScript (`assets/js/main.js`) only
adds animation and layout polish; with JavaScript off, every page still has all its
content.

| File | Controls |
|------|----------|
| `content/site-content.json` | Business name, phone, email, footer, the "Get a free estimate" band, and every page that isn't a service or town page (home, about, contact, projects, guides, before & after, 404) |
| `content/services.json` | The 12 service pages (one entry = one page) |
| `content/locations.json` | The 21 town pages (one entry = one page) |
| `content/navigation.json` | Header menu and footer links |
| `schema/local-business.json` | The GeneralContractor schema on every page (name, address, geo, phone, areas, sameAs) |
| `schema/website.json`, `schema/organization.json` | Homepage-only schema |
| `pages/_layout.html`, `pages/_hero.html` | Page structure (only touch for layout changes) |
| `assets/css/style.css`, `assets/js/main.js` | Design and animation |

Each page entry has `path`, `title`, `description`, `og_type`, `og_image`,
`dateModified` (also the sitemap `lastmod`), `breadcrumbs`, `body` and `schema`.
`body` is a list of blocks: `h2`, `p`, `lead`, `answer`, `needs_john`, `faq`, `links`,
`list`, `figure`, or `html`. Text values are small HTML snippets, so links stay
`<a href="/contact/">like this</a>` and an ampersand inside an attribute is written `&amp;`.
When you change a page's words, update its `dateModified` too: it is the visible "Last updated" date and the schema date.

## Edit, build, publish

```bash
npm run build          # writes dist/ (never edit dist/ by hand; it is git-ignored)
git add . && git commit -m "update: what changed" && git push
```

Cloudflare runs `npm run build` on every push and publishes `dist/` in a minute or two.
The build fails (and the live site stays as it was) if a template slot is empty or a
JSON key is missing. It also warns about internal links that point nowhere.

- **Add a service:** add an entry to `content/services.json`, link it from
  `content/navigation.json` or a page body if needed. The page, its sitemap entry and
  its schema are generated.
- **Add a town page:** add an entry to `content/locations.json` with facts that are
  genuinely about that town (real jobs, streets, permit notes). Never a name-swap.
- **Change the phone number:** `content/site-content.json` and
  `schema/local-business.json`, then update Google Business Profile, Bing Places and
  every directory so name, address and phone match exactly.
- **Colors and fonts:** `assets/css/style.css`.

## Owner Panel

Not built yet. It will use only GitHub and Cloudflare (no Supabase or other paid
services); see BUILD-NOTES.md.
