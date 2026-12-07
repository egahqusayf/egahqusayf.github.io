const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'egahqusayf.d@gmail.com';

const state = { data: null, filter: 'All' };

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

/* ---------- Navigation ---------- */
function sectionOrder(href) {
  const target = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
  return target ? [...document.querySelectorAll('main section[id]')].indexOf(target) : 99;
}

function renderNav(items) {
  const ordered = [...items].sort((a, b) => sectionOrder(a.href) - sectionOrder(b.href));
  const inHeader = ordered.filter(item => item.href !== '#contact');
  $('#main-nav').innerHTML = inHeader.map(item => `<a href="${item.href}">${escapeHtml(item.label)}</a>`).join('')
    + '<a class="nav-contact" href="#contact">Contact</a>';
  $('#footer-nav').innerHTML = ordered.map(item => `<a href="${item.href}">${escapeHtml(item.label)}</a>`).join('');
  $('#main-nav').addEventListener('click', () => setMenu(false));
}

function setMenu(open) {
  $('#main-nav').classList.toggle('open', open);
  $('#site-header').classList.toggle('menu-open', open);
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
}
$('#menu-toggle')?.addEventListener('click', () => setMenu(!$('#main-nav').classList.contains('open')));

/* ---------- Hero ---------- */
const focusItems = ['grounded AI systems', 'defensive machine learning', 'robotics under real constraints', 'software that documents itself'];
let focusIndex = 0;
setInterval(() => {
  const element = $('#rotating-focus');
  if (!element || reducedMotion() || document.hidden) return;
  element.classList.add('is-changing');
  setTimeout(() => {
    focusIndex = (focusIndex + 1) % focusItems.length;
    element.textContent = focusItems[focusIndex];
    element.classList.remove('is-changing');
  }, 260);
}, 3200);

function renderStats(stats) {
  $('#stats').innerHTML = stats.map(stat => `
    <div class="stat">
      <span class="stat-label">${escapeHtml(stat.label)}</span>
      <strong data-count="${escapeHtml(stat.value)}">${escapeHtml(stat.value)}</strong>
    </div>`).join('');
}

function animateStats() {
  $$('[data-count]').forEach(element => {
    const original = element.dataset.count;
    const match = original.match(/\d+/);
    if (!match || reducedMotion()) return;
    const target = Number(match[0]);
    const from = target > 1000 ? target - 40 : 0;
    const prefix = original.slice(0, match.index);
    const suffix = original.slice(match.index + match[0].length);
    const start = performance.now();
    const frame = now => {
      const progress = Math.min(1, (now - start) / 1100);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${prefix}${Math.round(from + (target - from) * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

/* ---------- Projects ---------- */
function projectCard(project, index) {
  const kicker = project.kicker || `${project.category} · ${project.year}`;
  return `
    <article class="project-card ${index % 4 === 0 || index % 4 === 3 ? 'is-tall' : ''} reveal" style="--order:${index}">
      <a class="project-link" href="${project.link}" aria-label="Open case study: ${escapeHtml(project.title)}">
        <img src="${project.image}" alt="" loading="lazy">
        <span class="project-shade" aria-hidden="true"></span>
        <span class="project-kicker">${escapeHtml(kicker)}</span>
        <h3>${escapeHtml(project.title)}</h3>
        <span class="project-more">Case study</span>
      </a>
      <button class="project-peek" data-index="${index}" aria-label="Quick view: ${escapeHtml(project.title)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </article>`;
}

function renderProjects() {
  const projects = state.data.projects;
  const categories = ['All', ...new Set(projects.map(project => project.category))];
  $('#project-filters').innerHTML = categories.map(category =>
    `<button class="filter ${category === state.filter ? 'active' : ''}" data-filter="${escapeHtml(category)}" aria-pressed="${category === state.filter}">${escapeHtml(category)}</button>`
  ).join('');

  const list = state.filter === 'All' ? projects : projects.filter(project => project.category === state.filter);
  const cards = list.map(projectCard);
  // An odd card out spans the full width below the two staggered columns.
  const wide = cards.length > 1 && cards.length % 2 === 1 ? cards.pop() : '';
  const left = cards.filter((_, index) => index % 2 === 0).join('');
  const right = cards.filter((_, index) => index % 2 === 1).join('');
  $('#project-list').innerHTML = `<div class="project-col">${left}</div><div class="project-col project-col-offset">${right}</div>`
    + (wide ? `<div class="project-wide">${wide}</div>` : '');

  $$('.filter').forEach(button => button.addEventListener('click', () => {
    state.filter = button.dataset.filter;
    renderProjects();
  }));
  $$('.project-peek').forEach(button => button.addEventListener('click', () => {
    const project = list[Number(button.dataset.index)];
    openPreview({
      image: project.image,
      kicker: project.kicker || `${project.category} · ${project.year}`,
      title: project.title,
      description: project.description,
      metrics: project.metrics,
      tags: project.tags,
      link: project.link,
    });
  }));
  initReveal();
}

/* ---------- Journey ---------- */
function renderJourney() {
  const items = state.data.journey;
  const total = String(items.length).padStart(2, '0');
  $('#journey-track').innerHTML = items.map((item, index) => `
    <article class="journey-card" data-index="${index}">
      <button class="journey-open" data-index="${index}" aria-label="Open: ${escapeHtml(item.title)}">
        <img class="journey-avatar" src="${item.image}" alt="" loading="lazy">
      </button>
      <p class="journey-text">${escapeHtml(item.short)}</p>
      <div class="journey-meta">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <span>${escapeHtml(item.year)}</span>
        </div>
        <span class="journey-index">${String(index + 1).padStart(2, '0')}/${total}</span>
      </div>
    </article>`).join('');

  $$('.journey-open').forEach(button => button.addEventListener('click', () => {
    const item = items[Number(button.dataset.index)];
    openPreview({ image: item.image, kicker: item.year, title: item.title, description: item.description });
  }));
  updateJourneyCount();
}

function journeyStep() {
  const card = $('.journey-card');
  return card ? card.getBoundingClientRect().width + 28 : 400;
}

function updateJourneyCount() {
  const track = $('#journey-track');
  const items = state.data?.journey.length || 0;
  if (!track || !items) return;
  const first = Math.min(items, Math.round(track.scrollLeft / journeyStep()) + 1);
  $('#journey-count').textContent = `${String(first).padStart(2, '0')} / ${String(items).padStart(2, '0')}`;
  $('#journey-prev').disabled = track.scrollLeft < 8;
  $('#journey-next').disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
}

$('#journey-prev')?.addEventListener('click', () => $('#journey-track').scrollBy({ left: -journeyStep(), behavior: 'smooth' }));
$('#journey-next')?.addEventListener('click', () => $('#journey-track').scrollBy({ left: journeyStep(), behavior: 'smooth' }));
$('#journey-track')?.addEventListener('scroll', () => requestAnimationFrame(updateJourneyCount), { passive: true });
$('#journey-track')?.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); $('#journey-next').click(); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); $('#journey-prev').click(); }
});

/* ---------- Preview sheet ---------- */
let lastFocus = null;
function openPreview(item) {
  lastFocus = document.activeElement;
  $('#preview-image').src = item.image;
  $('#preview-image').alt = item.title;
  $('#preview-kicker').textContent = item.kicker || '';
  $('#preview-title').textContent = item.title;
  $('#preview-description').textContent = item.description || '';
  $('#preview-metrics').innerHTML = (item.metrics || []).map(metric => `<span>${escapeHtml(metric)}</span>`).join('');
  $('#preview-tags').innerHTML = (item.tags || []).map(tag => `<span>${escapeHtml(tag)}</span>`).join('');
  const link = $('#preview-link');
  link.hidden = !item.link;
  link.style.display = item.link ? '' : 'none';
  if (item.link) link.href = item.link;
  const sheet = $('#preview');
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setTimeout(() => $('#preview-close').focus(), 30);
}
function closePreview() {
  const sheet = $('#preview');
  if (!sheet.classList.contains('open')) return;
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  lastFocus?.focus?.();
}
$('#preview-close')?.addEventListener('click', closePreview);
$('#preview-backdrop')?.addEventListener('click', closePreview);

/* ---------- Contact & footer ---------- */
function renderContact() {
  const { text, links } = state.data.contact;
  $('#contact-text').textContent = text;
  $('#contact-links').innerHTML = links.map((link, index) =>
    `<a class="pill ${index === 0 ? 'pill-light' : 'pill-ghost'}" href="${link.url}" ${link.url.startsWith('mailto:') ? '' : 'target="_blank" rel="noreferrer"'}>${escapeHtml(link.label)}</a>`
  ).join('') + '<button class="pill pill-ghost" id="copy-email" type="button">Copy email</button>';
  $('#footer-elsewhere').innerHTML = links.map(link =>
    `<a href="${link.url}" ${link.url.startsWith('mailto:') ? '' : 'target="_blank" rel="noreferrer"'}>${escapeHtml(link.label)}</a>`
  ).join('');
  $('#copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast('Email address copied');
    } catch {
      showToast(`Email: ${EMAIL}`);
    }
  });
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* ---------- Command palette ---------- */
function commandItems() {
  return [
    ...state.data.navigation.map(item => ({ label: item.label, meta: 'Section', url: item.href })),
    ...state.data.projects.map(project => ({ label: project.title, meta: project.category, url: project.link })),
    { label: 'Email Egah', meta: 'Contact', url: `mailto:${EMAIL}` },
    { label: 'GitHub profile', meta: 'External', url: 'https://github.com/egahqusayf' },
  ];
}

function renderCommandResults(query = '') {
  if (!state.data) return;
  const normalized = query.trim().toLowerCase();
  const items = commandItems().filter(item => `${item.label} ${item.meta}`.toLowerCase().includes(normalized));
  $('#command-results').innerHTML = items.length
    ? items.map((item, index) => `<a href="${item.url}" class="palette-result ${index === 0 ? 'selected' : ''}"><span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.meta)}</small></a>`).join('')
    : '<p class="palette-empty">No matching section or project.</p>';
  $$('.palette-result').forEach(item => item.addEventListener('click', closePalette));
}

function openPalette() {
  const palette = $('#command-palette');
  palette.classList.add('open');
  palette.setAttribute('aria-hidden', 'false');
  renderCommandResults('');
  setTimeout(() => $('#command-input').focus(), 30);
}
function closePalette() {
  const palette = $('#command-palette');
  palette.classList.remove('open');
  palette.setAttribute('aria-hidden', 'true');
  $('#command-input').value = '';
}

$('#command-button')?.addEventListener('click', openPalette);
$('#command-backdrop')?.addEventListener('click', closePalette);
$('#command-input')?.addEventListener('input', event => renderCommandResults(event.target.value));
$('#command-input')?.addEventListener('keydown', event => {
  const results = $$('.palette-result');
  if (!results.length) return;
  let index = results.findIndex(result => result.classList.contains('selected'));
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    results[index]?.classList.remove('selected');
    index = (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
    results[index].classList.add('selected');
    results[index].scrollIntoView({ block: 'nearest' });
  } else if (event.key === 'Enter') {
    event.preventDefault();
    results[Math.max(0, index)].click();
  }
});

addEventListener('keydown', event => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('#command-palette').classList.contains('open') ? closePalette() : openPalette();
  } else if (event.key === '/' && !typing) {
    event.preventDefault();
    openPalette();
  } else if (event.key === 'Escape') {
    closePalette();
    closePreview();
    setMenu(false);
  }
});

/* ---------- Reveal & scroll ---------- */
let observer;
function initReveal() {
  if (!('IntersectionObserver' in window)) {
    $$('.reveal').forEach(element => element.classList.add('visible'));
    return;
  }
  observer ||= new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: .12 });
  $$('.reveal:not(.visible)').forEach(element => observer.observe(element));
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#scroll-progress').style.width = `${max ? scrollY / max * 100 : 0}%`;
  $('#site-header').classList.toggle('is-solid', scrollY > innerHeight * .6);
  $('#floating-top').classList.toggle('show', scrollY > 900);
  let current = '';
  $$('main section[id]').forEach(section => {
    if (scrollY >= section.offsetTop - 200) current = section.id;
  });
  $$('#main-nav a').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}
addEventListener('scroll', onScroll, { passive: true });
$('#floating-top')?.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }));
addEventListener('resize', updateJourneyCount);

/* ---------- Boot ---------- */
fetch('data/content.json', { cache: 'no-cache' })
  .then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(data => {
    state.data = data;
    document.title = data.site.title;
    renderNav(data.navigation);
    $('#hero-eyebrow').textContent = data.hero.eyebrow;
    $('#hero-title').textContent = data.hero.title;
    $('#hero-subtitle').textContent = data.hero.subtitle;
    $('#hero-tagline').textContent = data.hero.tagline;
    $('#about-text').textContent = data.about.text;
    $('#skill-cloud').innerHTML = data.about.skills.map(skill => `<span>${escapeHtml(skill)}</span>`).join('');
    renderStats(data.stats);
    renderProjects();
    renderJourney();
    renderContact();
    $('#footer-text').textContent = data.site.footer;
    initReveal();
    animateStats();
    onScroll();
  })
  .catch(error => {
    console.error('Unable to load portfolio content', error);
    showToast('Portfolio content could not be loaded. Please use a local web server.');
  });
