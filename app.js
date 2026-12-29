(() => {
  'use strict';
  const data = window.MUSIC_CATALOGUE || { albums: [] };
  const albums = Array.isArray(data.albums) ? data.albums : [];
  const $ = (id) => document.getElementById(id);
  const searchInput = $('search-input');
  const albumFilter = $('album-filter');
  const artistFilter = $('artist-filter');
  const catalogueList = $('catalogue-list');
  const resultCount = $('result-count');
  const emptyState = $('empty-state');
  const trackTotal = $('track-total');
  const collectionTotal = $('collection-total');
  const totalTracks = albums.reduce((sum, album) => sum + (album.tracks || []).length, 0);

  trackTotal.textContent = totalTracks.toLocaleString();
  collectionTotal.textContent = albums.length.toLocaleString();

  albums.forEach((album) => {
    const option = document.createElement('option');
    option.value = album.id;
    option.textContent = album.title;
    albumFilter.appendChild(option);
  });

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const credit = (value) => value ? esc(value) : '<span class="not-listed">Not listed</span>';

  function allCreditText(track) {
    const c = track.credits || {};
    return [c.composer, c.arrangement, c.vocalist, c.producer, c.additionalLyrics, c.sourceNote, ...(c.otherNotes || [])]
      .filter(Boolean).join(' ');
  }
  function searchableText(album, track) {
    return [album.title, album.display, album.category, track.title, track.number, allCreditText(track)]
      .filter(Boolean).join(' ').toLocaleLowerCase();
  }
  function matchesArtist(album, track, selected) {
    if (selected === 'all') return true;
    const c = track.credits || {};
    // Artist filters use creative and performance credits, not production-only credits.
    const artistCredits = [c.composer, c.arrangement, c.vocalist, c.additionalLyrics].filter(Boolean).join(' ').toLocaleLowerCase();
    if (selected === 'The Sakala Brothers') {
      return album.category === 'The Sakala Brothers' ||
        (artistCredits.includes('moses sakala') && artistCredits.includes('levy sakala'));
    }
    return album.category === selected || artistCredits.includes(selected.toLocaleLowerCase());
  }

  function renderCredit(label, value) {
    return `<div class="track-credit"><span class="track-credit-label">${label}</span><span>${credit(value)}</span></div>`;
  }
  function renderTrack(track) {
    const c = track.credits || {};
    const sourceNotes = [c.sourceNote, ...(c.otherNotes || [])].filter(Boolean);
    const arrangement = c.arrangement || '';
    return `<article class="track-row">
      <span class="track-no">${esc(track.number)}.</span>
      <div class="track-main"><div class="track-name">${esc(track.title)}</div>${sourceNotes.length ? `<span class="track-source">${esc(sourceNotes.join(' · '))}</span>` : ''}</div>
      ${renderCredit('Composer', c.composer)}
      ${renderCredit('Rearranged by', arrangement)}
      ${renderCredit('Vocalist', c.vocalist)}
      ${renderCredit('Additional lyrics', c.additionalLyrics)}
      ${renderCredit('Producer', c.producer)}
    </article>`;
  }
  function renderAlbum(album, index, matchingTracks) {
    const hasTracks = (album.tracks || []).length > 0;
    const yearText = album.releaseYear ? `Release year: ${esc(album.releaseYear)}` : 'Release year not listed';
    const description = album.description ? esc(album.description) : '';
    const tableHead = `<div class="track-list-head" aria-hidden="true"><span>No.</span><span>Song</span><span>Composer</span><span>Rearranged by</span><span>Vocalist</span><span>Producer</span></div>`;
    const tracks = matchingTracks.length ? `${tableHead}${matchingTracks.map(renderTrack).join('')}` : '';
    const debutNote = !hasTracks
      ? `<div class="debut-note">${description} The track list was not included in the supplied catalogue.</div>`
      : '';
    return `<details class="album-card" data-album-id="${esc(album.id)}">
      <summary class="album-header">
        <span class="album-index">${String(index + 1).padStart(2, '0')}</span>
        <span class="album-title-wrap"><span class="album-kicker">${hasTracks ? esc(album.category || 'Music project') : 'Debut album'}</span><span class="album-title">${esc(album.title)}</span><span class="album-meta">${yearText}</span></span>
        <span class="album-right"><span class="track-count">${(album.tracks || []).length} ${(album.tracks || []).length === 1 ? 'song' : 'songs'}</span><span class="chevron" aria-hidden="true">⌄</span></span>
      </summary>
      ${hasTracks && matchingTracks.length ? `<div class="track-list">${tracks}</div>` : ''}
      ${debutNote}
    </details>`;
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const selectedAlbum = albumFilter.value;
    const selectedArtist = artistFilter.value;
    let visibleTotal = 0;
    const rendered = [];

    albums.forEach((album, index) => {
      if (selectedAlbum !== 'all' && selectedAlbum !== album.id) return;
      const tracks = (album.tracks || []).filter((track) => {
        return (!query || searchableText(album, track).includes(query)) && matchesArtist(album, track, selectedArtist);
      });
      const emptyDebutMatches = (album.tracks || []).length === 0 &&
        (!query || searchableText(album, { title: '', credits: {} }).includes(query)) &&
        (selectedArtist === 'all' || selectedArtist === 'The Sakala Brothers');
      if (tracks.length || emptyDebutMatches) {
        visibleTotal += tracks.length;
        rendered.push(renderAlbum(album, index, tracks));
      }
    });

    catalogueList.innerHTML = rendered.join('');
    resultCount.textContent = query || selectedAlbum !== 'all' || selectedArtist !== 'all'
      ? `Showing ${visibleTotal} of ${totalTracks} listed songs`
      : `Showing ${totalTracks} listed songs across ${albums.length} collections`;
    emptyState.hidden = rendered.length > 0;
    catalogueList.hidden = rendered.length === 0;
  }

  function resetFilters() {
    searchInput.value = '';
    albumFilter.value = 'all';
    artistFilter.value = 'all';
    applyFilters();
  }

  searchInput.addEventListener('input', applyFilters);
  albumFilter.addEventListener('change', applyFilters);
  artistFilter.addEventListener('change', applyFilters);
  $('clear-filters').addEventListener('click', resetFilters);
  $('empty-reset').addEventListener('click', resetFilters);
  $('expand-all').addEventListener('click', () => catalogueList.querySelectorAll('details.album-card').forEach((card) => { card.open = true; }));
  $('collapse-all').addEventListener('click', () => catalogueList.querySelectorAll('details.album-card').forEach((card) => { card.open = false; }));

  document.querySelectorAll('[data-artist]').forEach((button) => {
    button.addEventListener('click', () => {
      artistFilter.value = button.dataset.artist;
      applyFilters();
      $('catalogue').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });


  // Light/dark theme. The system preference applies until the visitor chooses manually.
  const themeToggle = $('theme-toggle');
  const themeIcon = themeToggle.querySelector('.theme-toggle-icon');
  const themeText = themeToggle.querySelector('.theme-toggle-text');
  const themeMeta = $('theme-color-meta');
  const themeStorageKey = 'musicCatalogueTheme';
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(themeStorageKey); } catch (_) { /* Storage may be unavailable. */ }

  function applyTheme(theme, persist = false) {
    const validTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = validTheme;
    document.documentElement.style.colorScheme = validTheme;
    const isDark = validTheme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
    themeToggle.setAttribute('title', `Switch to ${isDark ? 'light' : 'dark'} mode`);
    themeIcon.textContent = isDark ? '☀' : '☾';
    themeText.textContent = isDark ? 'Light mode' : 'Dark mode';
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#111a15' : '#10271f');
    if (persist) {
      try { localStorage.setItem(themeStorageKey, validTheme); } catch (_) { /* Still works for this visit. */ }
      savedTheme = validTheme;
    }
  }

  const initialTheme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (themeMedia && themeMedia.matches ? 'dark' : 'light');
  applyTheme(initialTheme);
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  if (themeMedia) {
    const handleSystemThemeChange = (event) => {
      if (!savedTheme) applyTheme(event.matches ? 'dark' : 'light');
    };
    if (typeof themeMedia.addEventListener === 'function') themeMedia.addEventListener('change', handleSystemThemeChange);
    else if (typeof themeMedia.addListener === 'function') themeMedia.addListener(handleSystemThemeChange);
  }

  const menuToggle = $('menu-toggle');
  const mainNav = $('main-nav');
  function closeMobileNav() {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mainNav.classList.remove('is-open');
  }
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mainNav.classList.toggle('is-open', !isOpen);
  });
  mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileNav));
  themeToggle.addEventListener('click', closeMobileNav);

  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement && document.activeElement.tagName;
    const editing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable;
    if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === 'Escape') {
      if (document.activeElement === searchInput) {
        searchInput.value = '';
        applyFilters();
        searchInput.blur();
      }
      closeMobileNav();
    }
  });

  applyFilters();
})();
