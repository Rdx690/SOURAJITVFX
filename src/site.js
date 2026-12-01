import { getPortfolioContent } from './content.js';

const content = getPortfolioContent();
const { profile, disciplines, toolkit } = content;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const getPath = (object, path) => path.split('.').reduce((current, key) => current?.[key], object);
const safeUrl = (value) => /^(https?:\/\/|mailto:)/i.test(String(value || '').trim()) ? String(value).trim() : '';

for (const element of document.querySelectorAll('[data-bind]')) {
  const value = getPath(content, element.dataset.bind);
  if (value !== undefined) element.textContent = value;
}

document.querySelectorAll('[data-email-link]').forEach((link) => { link.href = `mailto:${profile.email}`; });
document.querySelectorAll('[data-instagram-link]').forEach((link) => { link.href = profile.instagramUrl; });
document.querySelectorAll('[data-github-link]').forEach((link) => { link.href = profile.githubUrl; });

const disciplineList = document.querySelector('#discipline-list');
disciplineList.innerHTML = disciplines.map((item) => `
  <article class="discipline-card accent-${escapeHTML(item.accent)}" data-reveal>
    <span class="discipline-number">${escapeHTML(item.number)}</span>
    <span class="discipline-label">${escapeHTML(item.label)}</span>
    <div>
      <h3>${escapeHTML(item.title)}</h3>
      <p class="discipline-copy">${escapeHTML(item.copy)}</p>
    </div>
    <div class="discipline-tags">${(item.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
  </article>
`).join('');

const toolkitGroups = document.querySelector('#toolkit-groups');
toolkitGroups.innerHTML = toolkit.map((group, index) => `
  <article class="toolkit-group" data-reveal data-delay="${index * 120}">
    <div class="toolkit-group-title"><span>${escapeHTML(group.group)}</span><span>0${index + 1}</span></div>
    <ul class="toolkit-items">${(group.items || []).map((item) => {
      const entry = typeof item === 'string' ? { name: item, url: '', logoUrl: '' } : item;
      const name = String(entry.name || 'Toolkit item');
      const url = safeUrl(entry.url);
      const logoUrl = safeUrl(entry.logoUrl);
      const mark = logoUrl ? `<img src="${escapeHTML(logoUrl)}" alt="" loading="lazy" onerror="this.style.display='none'" />` : `<span>${escapeHTML(name.slice(0, 1).toUpperCase())}</span>`;
      const inner = `<span class="toolkit-item-mark">${mark}</span><span class="toolkit-item-name">${escapeHTML(name)}</span>${url ? '<b>↗</b>' : ''}`;
      return `<li>${url ? `<a class="toolkit-item-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>` : `<span class="toolkit-item-link is-static">${inner}</span>`}</li>`;
    }).join('')}</ul>
  </article>
`).join('');

const header = document.querySelector('#site-header');
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
const closeMobileMenu = () => {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  mobileMenu.hidden = true;
};

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mobileMenu.hidden = isOpen;
});

document.querySelectorAll('.mobile-menu a').forEach((link) => link.addEventListener('click', closeMobileMenu));

const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealElements = document.querySelectorAll('[data-reveal]');
if (reducedMotion) {
  revealElements.forEach((element) => element.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px' });
  revealElements.forEach((element) => revealObserver.observe(element));
}

const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && window.matchMedia('(pointer: fine)').matches && !reducedMotion) {
  document.body.classList.add('cursor-ready');
  window.addEventListener('pointermove', (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

const video = document.querySelector('.hero-video');
if (video && reducedMotion) video.pause();

const year = document.querySelector('#current-year');
if (year) year.textContent = new Date().getFullYear();
