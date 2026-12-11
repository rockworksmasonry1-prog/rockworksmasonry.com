#!/usr/bin/env node
// Rock Works Masonry — build-time renderer.
// Reads content/*.json and schema/*.json, fills the templates in pages/,
// and writes finished static HTML (words, links and JSON-LD all in the raw
// HTML) to dist/. Cloudflare Pages runs `npm run build` and serves dist/.
// No dependencies: the templates are ours, so slots are filled with exact
// string replacement and the output stays byte-for-byte predictable.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const readJSON = (p) => JSON.parse(read(p));

const site = readJSON('content/site-content.json');
const nav = readJSON('content/navigation.json');
const services = readJSON('content/services.json');
const locations = readJSON('content/locations.json');
const schema = {
  business: readJSON('schema/local-business.json'),
  website: readJSON('schema/website.json'),
  organization: readJSON('schema/organization.json'),
};
const layout = read('pages/_layout.html');
const heroTpl = read('pages/_hero.html');
const S = site.site;
const errors = [];

// ---------- template filling ----------
function lookup(ctx, key) {
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
}
function need(ctx, key, where, optional) {
  const v = lookup(ctx, key);
  if ((v === undefined || v === null || v === '') && !optional) {
    errors.push(`${where}: missing or empty "${key}"`);
    return '';
  }
  return v == null ? '' : String(v);
}
// <template data-content="k"></template>  -> replaced by the value itself
// <tag ... data-content="k" ...></tag>     -> value becomes the inner HTML
// data-content-attr="attr:key attr2:key2"  -> sets attribute values
function fill(tpl, ctx, where) {
  let out = tpl.replace(/<template data-content="([\w.]+)"( data-optional)?><\/template>/g,
    (_, key, opt) => need(ctx, key, where, !!opt));
  out = out.replace(/<(\w+)((?:\s[^>]*?)?)>(<\/\1>)?/g, (whole, tag, attrs, close) => {
    if (!/data-content/.test(attrs)) return whole;
    let inner = null;
    const specMatch = attrs.match(/\sdata-content-attr="([^"]*)"/);
    if (specMatch) {
      attrs = attrs.replace(specMatch[0], '');
      for (const pair of specMatch[1].split(/\s+/)) {
        const [attr, key] = pair.split(':');
        const val = need(ctx, key, where);
        const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
        if (!re.test(attrs)) errors.push(`${where}: template has no ${attr}="" for ${key}`);
        attrs = attrs.replace(re, (m, a, b) => a + val + b);
      }
    }
    attrs = attrs.replace(/\sdata-content="([\w.]+)"/, (_, key) => { inner = need(ctx, key, where); return ''; });
    if (inner !== null) {
      if (!close) errors.push(`${where}: <${tag} data-content> must be empty in the template`);
      return `<${tag}${attrs}>${inner}</${tag}>`;
    }
    return `<${tag}${attrs}>${close || ''}`;
  });
  if (/data-content/.test(out)) errors.push(`${where}: unfilled data-content slot left in output`);
  // Internal notes must never reach visitors (or search engines).
  if (/NEEDS JOHN|needs-john/.test(out)) errors.push(`${where}: internal "NEEDS JOHN" note left in output`);
  return out;
}

// ---------- renderers ----------
const pad = (n) => ' '.repeat(n || 0);
function renderBlock(b) {
  const i = pad(b.indent);
  if ('h1' in b) return `${i}<h1>${b.h1}</h1>`;
  if ('lead' in b) return `${i}<p class="lead">${b.lead}</p>`;
  if ('h2' in b) return `${i}<h2>${b.h2}</h2>`;
  if ('h3' in b) return `${i}<h3>${b.h3}</h3>`;
  if ('p' in b) return `${i}<p>${b.p}</p>`;
  if ('answer' in b) return `${i}<div class="answer"><p><strong>Short answer:</strong> ${b.answer}</p></div>`;
  if ('needs_john' in b) return `${i}<div class="needs-john"><p><strong>NEEDS JOHN — not yet confirmed:</strong> ${b.needs_john}</p></div>`;
  if ('faq' in b) return i + b.faq.map((f) => `<details class="faq"><summary>${f.q}</summary><div class="faq-a">${f.a}</div></details>`).join('');
  if ('links' in b) return `${i}<ul${b.class ? ` class="${b.class}"` : ''}>` + b.links.map((l) => `<li><a href="${l.href}">${l.text}</a></li>`).join('') + '</ul>';
  if ('list' in b) return `${i}<ul>` + b.list.map((x) => `<li>${x}</li>`).join('') + '</ul>';
  if ('figure' in b) return `${i}<figure><img src="${b.figure.src}" alt="${b.figure.alt}" loading="lazy"><figcaption>${b.figure.caption}</figcaption></figure>`;
  if ('html' in b) return i + b.html;
  return i; // blank line
}
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&rsaquo;/g, '›').replace(/&mdash;/g, '—').replace(/&middot;/g, '·').replace(/&copy;/g, '©');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) { errors.push(`bad dateModified "${iso}" (use YYYY-MM-DD)`); return ''; }
  return `${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}`;
}
const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`;

// Main nav item. An item with "groups" becomes a dropdown (mega menu) whose
// links are real HTML, so crawlers see every service from every page.
function navItem(l) {
  if (!l.groups) return `      <a href="${l.href}">${l.label}</a>`;
  const cols = l.groups.map((g) => `<div class="mega-col"><p class="mega-h">${g.label}</p>`
    + g.links.map((x) => `<a class="mega-link" href="${x.href}"><img src="${x.img}" alt="" loading="lazy" decoding="async"><span>${x.label}</span></a>`).join('')
    + '</div>').join('');
  return `      <div class="nav-item has-mega"><a class="nav-top" href="${l.href}" aria-haspopup="true">${l.label}</a>`
    + `<div class="mega">${cols}<a class="mega-all" href="${l.href}">See all services &rarr;</a></div></div>`;
}

function renderPage(p) {
  const where = p.path;
  const canonical = S.domain + p.path;
  const blocks = [schema.business];
  if (p.path !== '/404.html') {
    blocks.push({
      '@context': 'https://schema.org', '@type': 'WebPage', '@id': canonical + '#webpage', url: canonical,
      name: unescape(p.title), description: unescape(p.description),
      isPartOf: { '@id': S.domain + '/#website' }, about: { '@id': S.domain + '/#business' },
      dateModified: p.dateModified, inLanguage: 'en-US',
    });
  }
  if (p.path === '/') blocks.push(schema.website, schema.organization);
  for (const s of p.schema || []) {
    if (s === 'breadcrumbs') {
      blocks.push({
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: p.breadcrumbs.map((c, i) => ({
          '@type': 'ListItem', position: i + 1, name: unescape(c.label), item: c.href ? S.domain + c.href : canonical,
        })),
      });
    } else blocks.push(s);
  }
  const ctx = {
    ...p, site: S, canonical,
    phone_href: 'tel:' + S.phone_tel, email_href: 'mailto:' + S.email,
    mobile_call: 'Call ' + S.phone_display,
    jsonld: blocks.map(ld).join('\n'),
    nav_main: nav.main.map(navItem).join('\n'),
    nav_footer: nav.footer.map((l) => `      <a href="${l.href}">${l.label}</a>`).join('\n'),
    breadcrumbs: p.breadcrumbs.map((c) => (c.href ? `<a href="${c.href}">${c.label}</a>` : c.label)).join(' &rsaquo; '),
    body: p.body.map((b) => {
      const html = renderBlock(b);
      // Visible "Last updated" line under the intro (same date as the schema's dateModified)
      if ('lead' in b && p.path !== '/' && p.path !== '/404.html') {
        return html + `\n${pad(b.indent)}<p class="breadcrumbs page-updated">Last updated ${formatDate(p.dateModified)}</p>`;
      }
      return html;
    }).join('\n'),
  };
  ctx.hero = p.hero ? fill(heroTpl, ctx, where + ' (hero)') : '';
  return fill(layout, ctx, where);
}

// ---------- write dist/ ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const all = [...site.pages, ...services, ...locations];
const seen = new Set();
for (const p of all) {
  if (seen.has(p.path)) errors.push(`${p.path}: duplicate path`);
  seen.add(p.path);
  const html = renderPage(p);
  const file = p.path.endsWith('/') ? path.join(DIST, p.path, 'index.html') : path.join(DIST, p.path);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// sitemap.xml: every public page, with its lastmod (dateModified)
const urls = all.filter((p) => p.path !== '/404.html' && !p.path.startsWith('/admin'))
  .sort((a, b) => (a.path < b.path ? -1 : 1))
  .map((p) => `  <url><loc>${S.domain}${p.path}</loc><lastmod>${p.dateModified}</lastmod></url>`);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

// static files
for (const f of ['robots.txt', '_redirects', '_headers', 'llms.txt']) {
  if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
}
fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });

// internal link check: every href="/..." must resolve to a page, asset or redirect
const redirects = fs.existsSync(path.join(ROOT, '_redirects'))
  ? read('_redirects').split('\n').map((l) => l.trim().split(/\s+/)[0]).filter(Boolean) : [];
for (const p of all) {
  const file = p.path.endsWith('/') ? path.join(DIST, p.path, 'index.html') : path.join(DIST, p.path);
  for (const m of fs.readFileSync(file, 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const u = m[1];
    const ok = seen.has(u) || fs.existsSync(path.join(DIST, u)) || redirects.includes(u) || redirects.includes(u.replace(/\/$/, ''));
    if (!ok) console.warn(`warning: ${p.path} links to missing ${u}`);
  }
}

if (errors.length) {
  console.error('Build failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}
console.log(`Built ${all.length} pages + sitemap.xml into dist/`);
