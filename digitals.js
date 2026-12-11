// digitals.js — renders the Digitals page from SITE.digitals (config.js)

const photos = SITE.digitals || [];
const isDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

// ── Header, measurements, footer ─────────────────────────────────────────────

document.getElementById('nav-name').textContent = SITE.name || '';
document.getElementById('digitals-name').textContent = SITE.name || '';

const updatedEl = document.getElementById('digitals-updated');
if (SITE.digitalsUpdated) updatedEl.textContent = `Updated ${SITE.digitalsUpdated}`;
else updatedEl.remove();

const stats = SITE.stats || {};
const statRows = [
  ['Height', stats.height], ['Bust', stats.bust], ['Waist', stats.waist], ['Hips', stats.hips],
  ['Dress', stats.dress ? `${stats.dress} / 4` : ''], ['Shoe', stats.shoe], ['Hair', stats.hair], ['Eyes', stats.eyes],
];
const statsEl = document.getElementById('digitals-stats');
statRows.forEach(([label, value]) => {
  if (!value) return;
  const row = document.createElement('div');
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = label;
  dd.textContent = value;
  row.append(dt, dd);
  statsEl.appendChild(row);
});

document.getElementById('footer-location').textContent = SITE.location || '';
document.getElementById('footer-text').textContent = SITE.footerText || '';

// ── Grid ─────────────────────────────────────────────────────────────────────

const grid = document.getElementById('digitals-grid');
photos.forEach((photo, i) => {
  const figure = document.createElement('figure');
  figure.dataset.index = i;
  figure.tabIndex = 0;
  figure.setAttribute('role', 'button');
  figure.setAttribute('aria-label', `Open digital ${i + 1} of ${photos.length}`);

  const img = document.createElement('img');
  img.alt = `${SITE.name || ''} digital ${i + 1}`;
  img.loading = i < 6 ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.draggable = false;
  if (photo.pos) img.style.objectPosition = photo.pos;
  img.addEventListener('load', () => img.classList.add('loaded'));
  img.src = photo.file;
  if (img.complete) img.classList.add('loaded');

  figure.appendChild(img);
  if (isDev) {
    const label = document.createElement('span');
    label.className = 'dev-label';
    label.textContent = `#${i + 1} · ${photo.file.split('/').pop().replace(/\.[^.]+$/, '')}`;
    figure.appendChild(label);
  }
  figure.addEventListener('click', () => { if (!arranging && !cropping) openLightbox(i); });
  figure.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
  grid.appendChild(figure);
});

// ── Gap-free rows ────────────────────────────────────────────────────────────
// Photos keep their order and are split into rows, every row one upright photo
// tall. Landscape photos (`wide`) count as 2 columns, close-ups (`stretch`) as 1½,
// the rest as 1.
// A row that comes up short is widened to fill it, so some photos become an
// "in between" width. Photos only ever get wider, never taller, and no row has a gap.

let lastCols = 0;
const lcm = (a, b) => { const g = (x, y) => y ? g(y, x % y) : x; return a / g(a, b) * b; };

// Column count for this screen width, from the CSS (--cols in digitals.css)
const baseCols = () => parseInt(getComputedStyle(grid).getPropertyValue('--cols'), 10) || 4;

// Every row is exactly one upright photo tall (2:3)
function sizeRows(cols) {
  const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--g')) || 0;
  const colW = grid.clientWidth / cols - gap;
  grid.style.gridAutoRows = `${(colW * 1.5).toFixed(2)}px`;
  grid.classList.add('fixed-rows');
}

function fillRows(force) {
  const cols = baseCols();
  if (cols !== lastCols || force) {
    lastCols = cols;
    const figs = [...grid.children];
    const cap = cols * 2;
    const units = figs.map(f => {
      f.classList.remove('wide', 'row', 'stretch', 'hidden-fill');
      const p = photos[f.dataset.index];
      // half-column units: upright 2, close-up 3 (1½ columns, barely cropped), landscape 4
      const u = p.wide ? Math.min(4, cap) : p.stretch ? Math.min(3, cap) : 2;
      if (u > 2) f.classList.add('wide');
      if (u > 2 && p.stretch && !p.wide) f.classList.add('stretch');
      return u;
    });
    // Split into rows (in order) of at most `cols` units, as full as possible
    const n = figs.length, best = [0], cut = [0];
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (let i = j - 1, sum = 0; i >= 0; i--) {
        sum += units[i];
        if (sum > cap) break;
        const c = best[i] + (cap - sum) ** 2;
        if (c < best[j]) { best[j] = c; cut[j] = i; }
      }
    }
    const rows = [];
    for (let j = n; j > 0; j = cut[j]) rows.unshift([cut[j], j]);
    // Fine grid so every row's widths divide evenly
    let L = 1; rows.forEach(([i, j]) => { L = lcm(L, units.slice(i, j).reduce((a, b) => a + b, 0)); });
    grid.style.setProperty('--sub', cap * L);
    rows.forEach(([i, j]) => {
      const sum = units.slice(i, j).reduce((a, b) => a + b, 0);
      for (let k = i; k < j; k++) {
        figs[k].style.gridColumn = `span ${units[k] * cap * L / sum}`;
        // widened past upright: crop toward face and shoulders
        figs[k].classList.toggle('stretch', figs[k].classList.contains('stretch') || (units[k] === 2 && sum < cap));
      }
    });
  }
  grid.style.gridTemplateColumns = `repeat(${grid.style.getPropertyValue('--sub')}, minmax(0, 1fr))`;
  sizeRows(cols);
}
fillRows(true);
window.addEventListener('resize', () => fillRows(false));

// ── Arrange mode (localhost only): drag photos to reorder, saved to config.js ──

let arranging = false;
if (isDev) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dev-arrange-btn';
  const status = document.createElement('div');
  status.className = 'dev-arrange-status';
  document.body.append(btn, status);

  const setArranging = on => {
    arranging = on;
    sessionStorage.setItem('digitalsArrange', on ? '1' : '');
    document.body.classList.toggle('arranging', on);
    btn.textContent = on ? 'Arrange Mode On' : 'Arrange Mode';
    btn.classList.toggle('active', on);
  };
  btn.addEventListener('click', () => setArranging(!arranging));
  setArranging(sessionStorage.getItem('digitalsArrange') === '1');

  // Pointer-based dragging (mouse, trackpad and touch)
  let drag = null;
  const figAt = (x, y) => document.elementFromPoint(x, y)?.closest('.digitals-grid figure');
  const clearTargets = () => grid.querySelectorAll('.drop-target').forEach(f => f.classList.remove('drop-target'));
  grid.addEventListener('pointerdown', e => {
    if (!arranging) return;
    const fig = e.target.closest('figure');
    if (!fig) return;
    drag = { fig, x: e.clientX, y: e.clientY, moving: false };
    e.preventDefault();
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moving = true;
    drag.fig.classList.add('dragging');
    document.body.classList.add('arrange-dragging');
    clearTargets();
    const over = figAt(e.clientX, e.clientY);
    if (over && over !== drag.fig) over.classList.add('drop-target');
  });
  document.addEventListener('pointerup', async e => {
    if (!drag) return;
    const { fig: dragged, moving } = drag;
    drag = null;
    dragged.classList.remove('dragging');
    document.body.classList.remove('arrange-dragging');
    clearTargets();
    const over = moving ? figAt(e.clientX, e.clientY) : null;
    if (!over || over === dragged) return;
    const figs = [...grid.children];
    // Dropping onto a photo puts the dragged one in its place
    if (figs.indexOf(dragged) < figs.indexOf(over)) over.after(dragged); else over.before(dragged);
    [...grid.children].forEach((f, k) => {
      const label = f.querySelector('.dev-label');
      if (label) label.textContent = label.textContent.replace(/^#\d+/, `#${k + 1}`);
    });
    fillRows(true);
    status.textContent = 'Saving…';
    status.classList.add('show');
    const order = [...grid.children].map(f => photos[f.dataset.index].file);
    try {
      const res = await fetch('/save-digitals-order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.status);
      status.textContent = 'Saved';
    } catch (err) {
      status.textContent = `Not saved: ${err.message}`;
    }
  });
}

// ── Crop mode (localhost only): drag inside a photo to choose what part shows ──

let cropping = false;
if (isDev) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dev-arrange-btn dev-crop-btn';
  const status = document.createElement('div');
  status.className = 'dev-arrange-status';
  document.body.append(btn, status);
  const arrangeBtn = document.querySelector('.dev-arrange-btn:not(.dev-crop-btn)');

  const setCropping = on => {
    cropping = on;
    sessionStorage.setItem('digitalsCrop', on ? '1' : '');
    document.body.classList.toggle('cropping', on);
    btn.textContent = on ? 'Crop Mode On' : 'Crop Mode';
    btn.classList.toggle('active', on);
    if (on && arranging) arrangeBtn.click(); // one mode at a time
  };
  btn.addEventListener('click', () => setCropping(!cropping));
  arrangeBtn.addEventListener('click', () => { if (arranging && cropping) setCropping(false); });
  setCropping(sessionStorage.getItem('digitalsCrop') === '1' && !arranging);

  let pan = null;
  grid.addEventListener('pointerdown', e => {
    if (!cropping) return;
    const fig = e.target.closest('figure');
    if (!fig) return;
    const img = fig.querySelector('img');
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v));
    const box = fig.getBoundingClientRect();
    const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
    pan = { fig, img, x: e.clientX, y: e.clientY, px, py,
            ox: img.naturalWidth * scale - box.width, oy: img.naturalHeight * scale - box.height };
    fig.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  grid.addEventListener('pointermove', e => {
    if (!pan) return;
    const clamp = v => Math.max(0, Math.min(100, v));
    // drag the photo with the pointer: moving right shows more of its left side
    pan.nx = pan.ox > 0.5 ? clamp(pan.px - (e.clientX - pan.x) / pan.ox * 100) : pan.px;
    pan.ny = pan.oy > 0.5 ? clamp(pan.py - (e.clientY - pan.y) / pan.oy * 100) : pan.py;
    pan.img.style.objectPosition = `${pan.nx.toFixed(0)}% ${pan.ny.toFixed(0)}%`;
  });
  const endPan = async () => {
    if (!pan) return;
    const { fig, img, nx } = pan;
    pan = null;
    if (nx === undefined) return;
    const pos = img.style.objectPosition;
    const photo = photos[fig.dataset.index];
    photo.pos = pos;
    status.textContent = 'Saving…';
    status.classList.add('show');
    try {
      const res = await fetch('/save-digitals-pos', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: photo.file, pos }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.status);
      status.textContent = 'Saved';
    } catch (err) {
      status.textContent = `Not saved: ${err.message}`;
    }
  };
  grid.addEventListener('pointerup', endPan);
  grid.addEventListener('pointercancel', endPan);
}

// ── Lightbox ─────────────────────────────────────────────────────────────────

const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lb-img');
const lbThumbs = document.getElementById('lb-thumbs');
let current = 0;
let lastFocus = null;

photos.forEach((photo, i) => {
  const t = document.createElement('img');
  t.src = photo.file;
  t.alt = '';
  t.loading = 'lazy';
  t.addEventListener('click', () => show(i));
  lbThumbs.appendChild(t);
});

function show(i) {
  current = (i + photos.length) % photos.length;
  lbImg.src = photos[current].file;
  lbImg.alt = `${SITE.name || ''} digital ${current + 1} of ${photos.length}`;
  [...lbThumbs.children].forEach((t, k) => t.classList.toggle('lb-thumb-active', k === current));
  lbThumbs.children[current]?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function openLightbox(i) {
  lastFocus = document.activeElement;
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
  show(i);
  document.getElementById('lb-close').focus();
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
  lastFocus?.focus?.();
}

document.getElementById('lb-close').addEventListener('click', closeLightbox);
document.getElementById('lb-prev').addEventListener('click', () => show(current - 1));
document.getElementById('lb-next').addEventListener('click', () => show(current + 1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowLeft') show(current - 1);
  else if (e.key === 'ArrowRight') show(current + 1);
});

// Swipe on touch screens
let touchX = null;
lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

// ── Mobile menu ──────────────────────────────────────────────────────────────

const toggle = document.querySelector('.nav-toggle');
const mobileMenu = document.getElementById('mobileMenu');
toggle.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  toggle.classList.toggle('open', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
});
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    toggle.classList.remove('open');
    document.body.style.overflow = '';
  });
});
