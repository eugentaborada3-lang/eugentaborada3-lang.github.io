const root = document.documentElement;
root.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Theme toggle ----------
document.getElementById('themeToggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// ---------- Nav: background on scroll ----------
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');
const onScroll = () => {
  nav.classList.toggle('scrolled', window.scrollY > 10);
  toTop.classList.toggle('show', window.scrollY > 700);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---------- Mobile menu ----------
const menuBtn = document.getElementById('menuBtn');
const navMenu = document.getElementById('navMenu');
const setMenu = (open) => {
  navMenu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
navMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// ---------- Terminal: reveal lines one by one ----------
const lines = document.querySelectorAll('#terminal .t-line');
if (reduceMotion) {
  lines.forEach((l) => l.classList.add('show'));
} else {
  lines.forEach((line, i) => setTimeout(() => line.classList.add('show'), 400 + i * 420));
}

// ---------- Scroll reveal ----------
const revealEls = document.querySelectorAll('.strip, .section-head, .value, .project, .timeline li, .skill-group, .about, .contact-card');
revealEls.forEach((el) => el.classList.add('reveal'));
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  }),
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach((el) => {
  // small stagger for items in the same grid
  const siblings = el.parentElement ? [...el.parentElement.children] : [];
  el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 70}ms`;
  io.observe(el);
});

// Safety net: never leave content hidden that's already on screen
const revealInView = () => {
  revealEls.forEach((el) => {
    if (el.classList.contains('visible')) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      el.classList.add('visible');
      io.unobserve(el);
    }
  });
};
let scrollTimer;
window.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(revealInView, 150);
}, { passive: true });
window.addEventListener('load', () => {
  revealInView();
  // turn on smooth scrolling only after the first (instant) jump to a #section
  requestAnimationFrame(() => root.classList.add('smooth'));
});

// ---------- Active nav link ----------
const links = document.querySelectorAll('.nav-links a');
const navIo = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) {
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  }),
  { rootMargin: '-45% 0px -50% 0px' }
);
document.querySelectorAll('main section[id]').forEach((s) => navIo.observe(s));

// ---------- Copy email ----------
const copyBtn = document.getElementById('copyEmail');
copyBtn.addEventListener('click', async () => {
  const label = copyBtn.querySelector('.copy-label');
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    label.textContent = 'Copied ✓';
  } catch {
    label.textContent = copyBtn.dataset.email;
  }
  setTimeout(() => (label.textContent = 'Copy email'), 2000);
});

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
