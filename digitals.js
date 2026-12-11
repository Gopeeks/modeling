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
  if (photo.wide) figure.classList.add('wide');
  figure.tabIndex = 0;
  figure.setAttribute('role', 'button');
  figure.setAttribute('aria-label', `Open digital ${i + 1} of ${photos.length}`);

  const img = document.createElement('img');
  img.alt = `${SITE.name || ''} digital ${i + 1}`;
  img.loading = i < 6 ? 'eager' : 'lazy';
  img.decoding = 'async';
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
  figure.addEventListener('click', () => openLightbox(i));
  figure.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
  grid.appendChild(figure);
});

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
