# Moses Sakala · The Sakala Brothers · Angela Nyirenda — Music Catalogue

A responsive, single-page static website presenting the consolidated song catalogue for Moses Sakala, The Sakala Brothers (Moses and Levy Sakala), and Angela Nyirenda.

**Live website:** https://usmantheguy.github.io/music-catalogue-website/  
**Last catalogue update:** 29 December 2026

## Features

- Responsive layouts for desktop, tablet and mobile screens.
- Light mode and dark mode, with a theme switch in the top navigation.
- First-visit theme follows the visitor's operating-system preference.
- The selected theme is saved in browser local storage and restored on later visits.
- Search across song titles, collections and available credits.
- Displays additional-lyrics credits where supplied in the catalogue.
- Filter the catalogue by collection or artist/group.
- Artist shortcuts for Moses Sakala, The Sakala Brothers and Angela Nyirenda.
- Expandable album and project tracklists, with expand-all and collapse-all controls.
- Keyboard shortcut `/` to focus the search field and `Escape` to clear search/close mobile navigation.
- Accessible labels, visible keyboard focus, reduced-motion consideration and a skip-to-content link.
- A complete HTML-rendered catalogue fallback remains available when JavaScript is disabled; interactive filters are shown only when JavaScript is active.
- Canonical URL, Open Graph/Twitter metadata and basic CollectionPage structured data.
- `robots.txt` and `sitemap.xml` for search discovery.
- No framework, package manager, database, backend or build step.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser.
3. No installation or local server is required for normal use.

## Deploy to GitHub Pages

This is a plain static website. GitHub Pages can publish it directly from the repository's configured branch and folder.

1. Push the website files to the configured GitHub Pages branch/folder.
2. In the repository, open **Settings → Pages** and confirm the publishing source.
3. Visit https://usmantheguy.github.io/music-catalogue-website/ after GitHub Pages finishes publishing.

Keep the HTML, CSS, JavaScript, catalogue data and favicon together so their relative paths continue to work.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, metadata, navigation and theme bootstrap. |
| `styles.css` | Responsive design, light/dark colour palettes and theme-toggle styling. |
| `app.js` | Catalogue rendering, search, filters, artist shortcuts, theme behaviour, accordions and mobile navigation. |
| `catalogue-data.js` | Album, track and available songwriting/arrangement/performance/production credits. |
| `favicon.svg` | Custom browser icon. |
| `og-image.svg` | Social-sharing preview artwork. |
| `404.html` | Branded not-found page for GitHub Pages. |
| `scripts/validate-catalogue.mjs` | Checks catalogue structure and website integrity. |
| `.github/workflows/validate.yml` | Runs automated quality checks. |
| `robots.txt` | Allows public search crawlers and points them to the sitemap. |
| `sitemap.xml` | Declares the public catalogue homepage for search engines. |

## Search discovery and no-JavaScript support

The album and track register is also present in the initial HTML, so the catalogue remains readable if JavaScript is disabled and important song titles and credits are available to crawlers before the interactive app replaces the initial markup. Search metadata includes a canonical URL, Open Graph and Twitter summary fields, and CollectionPage structured data. The root `robots.txt` points crawlers to `sitemap.xml`.

## Theme behaviour

The site supports both light and dark themes. On a visitor's first visit, it uses the operating-system preference (`prefers-color-scheme`). The visitor can override that setting with the **Dark mode / Light mode** button. A manual choice is saved in local storage for future visits. If no manual choice has been saved, the site continues to follow system theme changes.

## Catalogue notes

- The site identity is Moses Sakala, The Sakala Brothers and Angela Nyirenda.
- The catalogue contains 16 collection entries and 147 listed track entries.
- The Sakala Brothers' debut, *Makewane Music Album*, is dated 1994. No track list was supplied for that album, so no song titles have been invented or added.
- The *Londole* album is dated 1998. Other release years are shown only where they were supplied.
- Original collection order and supplied track numbering are retained, including numbering gaps.
- Blank credits display as **Not listed**. The site does not infer missing credits from production or unrelated fields.
- Additional lyrics are shown as a separate contributor credit where supplied.
- Credits are displayed from the supplied catalogue. The site is a catalogue presentation, not a rights-clearance determination.

## Browser support

The website uses standard HTML, CSS, JavaScript, CSS custom properties, `matchMedia` and local storage. Current versions of Chrome, Edge, Firefox and Safari are recommended. If browser storage is blocked, the theme switch still works for the current visit but the selected mode may not persist.

## Licence and catalogue rights

The repository contains the website implementation and catalogue data supplied for this project. Do not assume that inclusion in the catalogue grants permission to reproduce, distribute, adapt or commercially exploit any song, arrangement, performance or sound recording. Confirm the relevant rights with the applicable contributors and rights holders before reuse.


## Automated checks

GitHub Actions runs integrity checks for JavaScript syntax, catalogue JSON, unique collection IDs, expected track totals, the pre-rendered HTML catalogue, credit display, SEO metadata and required local assets. To run the checks locally:

```sh
node --check app.js
node scripts/validate-catalogue.mjs
```
