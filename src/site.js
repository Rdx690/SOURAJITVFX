import { getPortfolioContent } from './content.js';

const content = getPortfolioContent();
const { profile, disciplines, toolkit } = content;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const getPath = (object, path) => path.split('.').reduce((current, key) => current?.[key], object);
const safeUrl = (value) => /^(https?:\/\/|mailto:)/i.test(String(value || '').trim()) ? String(value).trim() : '';

const pageLoader = document.querySelector('#page-loader');
if (pageLoader) {
  const progressBar = pageLoader.querySelector('.page-loader-progress span');
  const progressLabel = pageLoader.querySelector('.page-loader-status b');
  const statusLabel = pageLoader.querySelector('.page-loader-status span');
  let progress = 0;
  let progressTimer;
  const completePageLoad = () => {
    if (pageLoader.classList.contains('is-complete')) return;
    window.clearInterval(progressTimer);
    progress = 100;
    progressBar.style.width = '100%';
    progressLabel.textContent = '100%';
    statusLabel.textContent = 'Ready to create';
    pageLoader.classList.add('is-complete');
    document.body.classList.add('page-ready');
    window.setTimeout(() => pageLoader.remove(), reducedMotion ? 0 : 1050);
  };

  if (reducedMotion) {
    completePageLoad();
  } else {
    progressTimer = window.setInterval(() => {
      progress = Math.min(progress + Math.ceil(Math.random() * 9), 92);
      progressBar.style.width = `${progress}%`;
      progressLabel.textContent = `${String(progress).padStart(2, '0')}%`;
      if (progress > 58) statusLabel.textContent = 'Composing the signal';
    }, 55);
    window.setTimeout(completePageLoad, 1420);
  }
}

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

const networkCanvas = document.querySelector('.hero-network');
if (networkCanvas) {
  const context = networkCanvas.getContext('2d');
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let points = [];
  let animationFrame = 0;
  const pointer = { x: 0.5, y: 0.34 };
  const targetPointer = { x: 0.5, y: 0.34 };

  const createPoints = () => {
    const count = Math.min(42, Math.max(22, Math.floor(window.innerWidth / 28)));
    points = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00018,
      depth: 0.55 + Math.random() * 0.9,
      radius: 0.7 + Math.random() * 1.9,
    }));
  };

  const resizeNetwork = () => {
    const bounds = networkCanvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    networkCanvas.width = Math.floor(width * pixelRatio);
    networkCanvas.height = Math.floor(height * pixelRatio);
    createPoints();
  };

  const renderNetwork = () => {
    pointer.x += (targetPointer.x - pointer.x) * 0.035;
    pointer.y += (targetPointer.y - pointer.y) * 0.035;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const driftX = (pointer.x - 0.5) * 28;
    const driftY = (pointer.y - 0.5) * 18;
    const positions = points.map((point) => {
      if (!reducedMotion) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < -0.08 || point.x > 1.08) point.vx *= -1;
        if (point.y < -0.08 || point.y > 1.08) point.vy *= -1;
      }
      return {
        x: point.x * width + driftX * point.depth,
        y: point.y * height + driftY * point.depth,
        point,
      };
    });

    for (let index = 0; index < positions.length; index += 1) {
      const source = positions[index];
      for (let targetIndex = index + 1; targetIndex < positions.length; targetIndex += 1) {
        const target = positions[targetIndex];
        const distance = Math.hypot(source.x - target.x, source.y - target.y);
        if (distance > 190) continue;
        const alpha = (1 - distance / 190) * 0.24;
        context.strokeStyle = `rgba(194, 255, 101, ${alpha})`;
        context.lineWidth = 0.7;
        context.beginPath();
        context.moveTo(source.x, source.y);
        context.lineTo(target.x, target.y);
        context.stroke();
      }
    }

    positions.forEach(({ x, y, point }) => {
      context.fillStyle = 'rgba(246, 247, 242, 0.72)';
      context.beginPath();
      context.arc(x, y, point.radius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(194, 255, 101, 0.16)';
      context.beginPath();
      context.arc(x, y, point.radius * 4.2, 0, Math.PI * 2);
      context.fill();
    });
  };

  const animateNetwork = () => {
    renderNetwork();
    if (!reducedMotion) animationFrame = requestAnimationFrame(animateNetwork);
  };

  resizeNetwork();
  animateNetwork();
  window.addEventListener('resize', resizeNetwork, { passive: true });
  window.addEventListener('pointermove', (event) => {
    targetPointer.x = event.clientX / Math.max(window.innerWidth, 1);
    targetPointer.y = event.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true });
  window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame), { once: true });
}

const year = document.querySelector('#current-year');
if (year) year.textContent = new Date().getFullYear();
