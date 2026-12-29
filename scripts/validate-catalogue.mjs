import { readFileSync, existsSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const fail = (message) => { console.error(`FAIL: ${message}`); process.exitCode = 1; };
const html = read('../index.html');
const app = read('../app.js');
const css = read('../styles.css');
const source = read('../catalogue-data.js');
const catalogueText = source.replace(/^\/\*[\s\S]*?\*\/\s*/, '').replace(/^window\.MUSIC_CATALOGUE\s*=\s*/, '').replace(/;\s*$/, '');
let catalogue;
try { catalogue = JSON.parse(catalogueText); }
catch (error) { fail(`catalogue-data.js is not valid JSON: ${error.message}`); process.exit(1); }
const albums = catalogue.albums;
if (!Array.isArray(albums) || albums.length !== 16) fail(`Expected 16 collections, found ${albums?.length ?? 'none'}`);
const ids = albums.map((album) => album.id);
if (new Set(ids).size !== ids.length) fail('Collection IDs must be unique');
if (albums.some((album) => !album.title || !Array.isArray(album.tracks))) fail('Every collection needs a title and track array');
const tracks = albums.flatMap((album) => album.tracks.map((track) => ({ album, track })));
if (tracks.length !== 147) fail(`Expected 147 track entries, found ${tracks.length}`);
if (tracks.some(({ track }) => !track.title || !String(track.number).trim())) fail('Every track needs a title and supplied track number');
const staticRows = (html.match(/<article class="track-row">/g) || []).length;
if (staticRows !== tracks.length) fail(`HTML fallback has ${staticRows} tracks; data has ${tracks.length}`);
if (!html.includes('property="og:image"') || !html.includes('name="twitter:image"')) fail('Social preview metadata is missing');
if (!html.includes('rel="canonical"') || !html.includes('application/ld+json')) fail('Canonical URL or structured data is missing');
if (!app.includes("renderCredit('Additional lyrics', c.additionalLyrics)") || !html.includes('track-credit-label">Additional lyrics</span>')) fail('Additional-lyrics credit is not rendered in both app and static HTML');
if (!css.includes('--surface-card: #1b2921;') || !css.includes(':root[data-theme="dark"]')) fail('Dark-theme card surfaces are not configured');
for (const path of ['../index.html','../styles.css','../app.js','../catalogue-data.js','../favicon.svg','../og-image.svg','../og-image.png','../404.html','../robots.txt','../sitemap.xml']) if (!existsSync(new URL(path, import.meta.url))) fail(`Required file is missing: ${path}`);
if (process.exitCode) process.exit(process.exitCode);
console.log(`PASS: ${albums.length} collections, ${tracks.length} tracks, static fallback, credits, metadata and required assets.`);
