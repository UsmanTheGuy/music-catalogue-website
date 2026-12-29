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

const sakalaAlbums = albums.filter((album) => album.category === 'Moses Sakala');
if (sakalaAlbums.some((album) => album.tracks.some((track) => !track.credits?.vocalist))) fail('Moses Sakala album tracks must have a vocalist unless a different vocalist is explicitly credited');
if (tracks.some(({ track }) => Object.values(track.credits || {}).includes('Moses Sakala / Levy Sakala'))) fail('Joint Moses Sakala and Levy Sakala credits must display as The Sakala Brothers');
const mrMoses = albums.find((album) => album.title === 'Mr Moses Sakala');
if (!mrMoses || mrMoses.tracks.some((track) => ['composer','vocalist','producer'].some((role) => track.credits?.[role] !== 'Moses Sakala'))) fail('Mr Moses Sakala must credit Moses Sakala as composer, vocalist and producer on every track');
if (tracks.some(({ track }) => /public\\s+domain/i.test(track.credits?.sourceNote || ''))) fail('Traditional song notes must not state public-domain status');
if (tracks.some(({ track }) => /traditional/i.test(track.credits?.sourceNote || '') && track.credits.sourceNote !== 'Traditional song')) fail('Traditional song notes must use the standardized wording: Traditional song');
const madaliso = albums.find((album) => album.title === 'Madaliso');
if (!madaliso || madaliso.tracks.some((track) => ['composer','vocalist','producer'].some((role) => track.credits?.[role] !== 'Moses Sakala'))) fail('Madaliso must credit Moses Sakala as composer, vocalist and producer on every track');
const londole = albums.find((album) => album.title === 'Londole');
if (!londole || ['5','6','8','9','10'].some((number) => londole.tracks.find((track) => String(track.number) === number)?.credits?.vocalist !== 'Moses Sakala') || londole.tracks.find((track) => String(track.number) === '7')?.credits?.vocalist !== 'The Sakala Brothers') fail('Londole vocalist credits do not match the supplied track-specific instructions');
const htmlCredit = (value) => value ? String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])) : '<span class="not-listed">Not listed</span>';
for (const album of albums) {
  const block = html.match(new RegExp(`<details class="album-card"[^>]*data-album-id="${album.id}"[\\s\\S]*?<\\/details>`))?.[0];
  if (!block) { fail(`Static HTML fallback is missing ${album.title}`); continue; }
  const rows = [...block.matchAll(/<article class="track-row">[\s\S]*?<\/article>/g)].map((match) => match[0]);
  if (rows.length !== album.tracks.length) { fail(`Static HTML track count does not match for ${album.title}`); continue; }
  album.tracks.forEach((track, index) => {
    const cell = rows[index].match(/<div class="track-credit"><span class="track-credit-label">Vocalist<\/span><span>([\s\S]*?)<\/span><\/div>/);
    if (!cell || cell[1] !== htmlCredit(track.credits?.vocalist || '')) fail(`Static vocalist credit does not match data for ${album.title}, track ${track.number}`);
    const note = rows[index].match(/<span class="track-source">([\s\S]*?)<\/span>/);
    const expectedNote = track.credits?.sourceNote || '';
    if ((note?.[1] || '') !== expectedNote) fail(`Static traditional-source note does not match data for ${album.title}, track ${track.number}`);
  });
}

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
