import { portfolioContent } from './content.js';
import './main.css';

const { disciplines, toolkit } = portfolioContent;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const disciplineList = document.querySelector('#discipline-list');
disciplineList.innerHTML = disciplines.map((item) => `
  <article class="discipline-card accent-${item.accent}" data-reveal>
    <span class="discipline-number">${item.number}</span>
    <span class="discipline-label">${item.label}</span>
    <div>
      <h3>${item.title}</h3>
      <p class="discipline-copy">${item.copy}</p>
    </div>
    <div class="discipline-tags">${item.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>
  </article>
`).join('');

const toolkitGroups = document.querySelector('#toolkit-groups');
toolkitGroups.innerHTML = toolkit.map((group, index) => `
  <article class="toolkit-group" data-reveal data-delay="${index * 120}">
    <div class="toolkit-group-title"><span>${group.group}</span><span>0${index + 1}</span></div>
    <ul class="toolkit-items">${group.items.map((item) => `<li>${item}</li>`).join('')}</ul>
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
