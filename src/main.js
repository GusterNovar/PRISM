import './style.css';
import { profile } from './profile.js';
import { formatStars, watchStars } from './github-stars.js';
import { artwork } from './artwork.js';
import { hashcatCaseStudy } from './hashcat-case-study.js';
import { projectCaseStudy } from './project-case-studies.js';
import { observeKalmanCharts } from './kalman-chart.js';
import { createPrism } from './prism.js';
import { prismFaces } from './prism-shape.js';

const escape = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const arrow = '<span aria-hidden="true">↗</span>';
const brand = `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="${import.meta.env.BASE_URL}favicon.svg#prism-symbol"/></svg><span>PRISM</span>`;
const facets = prismFaces;
const sections = [{ id: 'news', label: 'News' }, ...['education', 'projects', 'research', 'recognition', 'internship'].map(id => facets.find(f => f.id === id))];
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const monthLabel = (month) => monthFormatter.format(new Date(`${month}-01T00:00:00Z`));
const newsByMonth = new Map();
for (const entry of profile.news) {
  if (!newsByMonth.has(entry.month)) newsByMonth.set(entry.month, []);
  newsByMonth.get(entry.month).push(entry);
}
const link = (url, label, cls = '') => url
  ? `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`
  : `<button class="unfilled-link ${cls}" disabled title="Link not added yet">${label} ${arrow}</button>`;
const repositoryLink = (project, exact = false) => link(project.source,
  project.githubStars ? `<span aria-hidden="true">★</span> <span data-stars="${exact ? 'exact' : 'short'}">${formatStars(project.githubStars, exact)}</span> stars on GitHub` : 'GitHub repository',
  'project-repository');
const sectionTitle = (number, en, title) => `<div class="section-heading"><span class="section-index">${number} / ${en}</span><h2>${title}</h2></div>`;
const organizationName = (name, icon) => `<h3 class="organization-name">${icon
  ? `<img class="organization-icon" src="${import.meta.env.BASE_URL}institutions/${escape(icon)}" width="26" height="26" alt="">`
  : ''}${escape(name)}</h3>`;
const portrait = (cls) => `<span class="portrait ${cls}">${profile.portrait.src
  ? `<img src="${escape(profile.portrait.src.replace(/^\/(?!\/)/, import.meta.env.BASE_URL))}" alt="${escape(profile.portrait.alt)}">`
  : '<span class="portrait-placeholder"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="10"/><path d="M13 55v-5a19 19 0 0 1 38 0v5"/></svg><span>Portrait</span></span>'}</span>`;
document.title = `${profile.name} — PRISM`;

// Keep links from older résumés usable without carrying the old build ID forward.
const pageUrl = new URL(location.href);
if (pageUrl.searchParams.has('v')) {
  pageUrl.searchParams.delete('v');
  history.replaceState(history.state, '', pageUrl);
}

document.querySelector('#app').innerHTML = `
  <header class="header shell">
    <a class="brand" href="#" aria-label="PRISM home">${brand}</a>
    <nav aria-label="Main navigation">
      ${sections.map(f => `<a href="#${f.id}" data-nav="${f.id}">${f.label}</a>`).join('')}
    </nav>
    <button class="contact-button text-button" data-contact>Contact ${arrow}</button>
  </header>
  <main class="shell">
    <section class="hero" aria-labelledby="profile-name">
      <div class="hero-copy">
        <div class="identity"><h1 id="profile-name">${escape(profile.name)}</h1><p class="preferred-name">Preferred English name <span>${escape(profile.preferredName)}</span></p></div>
        <div class="hero-detail"><button class="portrait-button" data-about aria-label="About ${escape(profile.name)}">${portrait('hero-portrait')}</button><p class="intro">${escape(profile.intro)}</p></div>
        <div class="hero-actions"><a class="primary-button" href="#projects">View work ${arrow}</a><button class="about-button text-button" data-about>About me</button></div>
      </div>
      <div class="prism-stage" role="group" aria-label="Interactive triangular optical prism">
        <div class="prism-glow" aria-hidden="true"></div>
        <div id="prism-canvas"></div>
        <svg class="facet-connectors" aria-hidden="true">${facets.map(f=>`<line data-connector="${f.id}"/>`).join('')}</svg>
        ${facets.map(f=>`<a class="facet" style="--facet-color:${f.color}" href="#${f.id}" data-facet="${f.id}"><span class="facet-dot"></span><span>${f.label}</span></a>`).join('')}
        <div class="viewer-toolbar"><span class="viewer-hint">Drag to rotate · Scroll to zoom</span><div class="viewer-buttons"><button data-zoom="out" aria-label="Zoom out">−</button><button data-zoom="in" aria-label="Zoom in">+</button><button data-reset aria-label="Reset prism view">Reset view</button><button class="motion-toggle" aria-label="Pause auto-rotation" aria-pressed="false"><span class="motion-icon" aria-hidden="true">Ⅱ</span><span class="motion-text">Pause</span></button></div></div>
        <span class="sr-only" id="viewer-help">Drag to rotate. Right-drag to pan. Scroll or pinch to zoom. Arrow keys rotate, Shift and arrow keys pan, plus and minus zoom, and 0 resets. Each label follows its face and opens the corresponding section.</span>
      </div>
    </section>

    <section id="news" class="editorial-section content-section" aria-labelledby="news-title" data-section="news">
      ${sectionTitle('01', 'NEWS', '<span id="news-title">News</span>')}
      <div class="section-body news-scroll" role="region" aria-labelledby="news-title" tabindex="0">${Array.from(newsByMonth, ([month, entries]) => `
        <div class="news-group">
          <time datetime="${escape(month)}">${monthLabel(month)}</time>
          <div class="news-entries">${entries.map(n => `
            <article class="news-item row-copy">
              <h3>${escape(n.title)}</h3>
              ${n.text ? `<p>${escape(n.text)}</p>` : ''}
              ${n.project ? `<button type="button" class="text-button news-link purple-link" data-project="${escape(n.project)}" aria-haspopup="dialog">${escape(n.label)} ${arrow}</button>` : ''}
              ${n.url ? link(n.url, escape(n.label), 'news-link purple-link') : ''}
            </article>`).join('')}</div>
        </div>`).join('')}</div>
    </section>

    <section id="education" class="editorial-section content-section" aria-labelledby="education-title" data-section="education">
      ${sectionTitle('02', 'EDUCATION', '<span id="education-title">Education</span>')}
      <div class="section-body">${profile.education.map(e => `
        <article class="education-row">
          ${organizationName(e.school, e.icon)}<span class="entry-period">${escape(e.period)}</span>
          ${e.program ? `<p class="education-program">${e.summerSchool ? `<cite>${escape(e.program)}</cite>` : escape(e.program)}</p>` : ''}
          ${e.nextStep ? `<p class="education-program">${escape(e.nextStep)}</p>` : ''}
          ${e.distinction ? `<p class="education-distinction">${escape(e.distinction)}</p>` : ''}
          ${e.courses ? `<p class="education-courses">Selected coursework · ${e.courses.map(escape).join(' · ')}</p>` : ''}
          ${e.url ? `<div class="education-link">${link(e.url, escape(e.label), 'entry-link purple-link')}</div>` : ''}
        </article>`).join('')}</div>
    </section>

    <section id="projects" class="projects content-section" aria-labelledby="projects-title" data-section="projects">
      <div class="section-top">
        ${sectionTitle('03', 'SELECTED WORK', '<span id="projects-title">Selected Work</span>')}
        <div class="project-controls">
          <button type="button" data-work-scroll="previous" aria-controls="work-scroll" aria-label="Previous projects" disabled><span aria-hidden="true">←</span></button>
          <button type="button" data-work-scroll="next" aria-controls="work-scroll" aria-label="Next projects" disabled><span aria-hidden="true">→</span></button>
        </div>
      </div>
      <div class="project-rail" id="work-scroll" role="region" aria-labelledby="projects-title" tabindex="0">${profile.projects.map(p => `
        <article class="project${p.id === 'hashcat' ? ' project-hashcat' : ''}">
          <button class="project-open" data-project="${p.id}" aria-haspopup="dialog" aria-label="View ${escape(p.title)} details"><div class="project-art ${p.id}">${artwork(p.id)}<span class="art-open">View project ${arrow}</span></div></button>
          <div class="project-heading"><h3><button class="text-button" data-project="${p.id}" aria-haspopup="dialog">${escape(p.title)} ${arrow}</button></h3></div>
          <p class="project-meta">${escape(p.role)}${p.period ? ` <span aria-hidden="true">·</span> ${escape(p.period)}` : ''}</p>
          <p>${escape(p.description)}${p.descriptionSecondary?`<span class="project-description-line">${escape(p.descriptionSecondary)}</span>`:''}</p>
          ${p.status ? `<div class="project-proof"><span>${escape(p.status)}</span>${repositoryLink(p)}</div>` : ''}
        </article>`).join('')}</div>
    </section>

    <section id="research" class="editorial-section content-section" aria-labelledby="research-title" data-section="research">
      ${sectionTitle('04', 'RESEARCH', '<span id="research-title">Research &amp; Publications</span>')}
      <div class="section-body">
        ${profile.research.length ? '' : '<p class="research-empty">Publications will be listed here.</p>'}
        ${profile.research.map((p,i)=>`
        <article class="publication item-row"><span class="row-dot ${i?'cyan':'lavender'}" aria-hidden="true"></span><div class="row-copy"><h3>${escape(p.title)}</h3><p>${escape(p.summary)}</p><div class="metadata">${escape(p.authors)} <span>·</span> ${escape(p.venue)} <span>·</span> ${escape(p.year)}</div></div><div class="publication-links">${p.paper ? link(p.paper,'Paper','purple-link') : ''}${p.code ? link(p.code,'Code','cyan-link') : ''}</div></article>`).join('')}
      </div>
    </section>

    <section id="recognition" class="editorial-section content-section" aria-labelledby="recognition-title" data-section="recognition">
      ${sectionTitle('05', 'RECOGNITION', '<span id="recognition-title">Awards &amp; Recognition</span>')}
      <div class="section-body">${profile.awards.map(a => `
        <article class="award item-row">
          <span class="row-dot amber" aria-hidden="true"></span>
          <div class="row-copy"><h3>${escape(a.title)}</h3>${a.distinction ? `<p>${escape(a.distinction)}</p>` : ''}
            ${a.project || a.url ? `<div class="award-links">${a.project ? `<button class="text-button entry-link purple-link" data-project="${a.project}" aria-haspopup="dialog">View project case study ${arrow}</button>` : ''}${a.url ? link(a.url, escape(a.label), 'entry-link purple-link') : ''}</div>` : ''}</div>
          <time class="entry-period" datetime="${escape(a.month)}">${monthLabel(a.month)}</time>
        </article>`).join('')}</div>
    </section>

    <section id="internship" class="editorial-section content-section" aria-labelledby="internship-title" data-section="internship">
      ${sectionTitle('06', 'INTERNSHIP', '<span id="internship-title">Internship</span>')}
      <div class="section-body">
        <article class="education-row">
          ${organizationName(profile.internship.company, profile.internship.icon)}<span class="entry-period">${escape(profile.internship.period)}</span>
          <p class="education-distinction">${escape(profile.internship.role)}</p>
          <p class="education-program">${escape(profile.internship.summary)}</p>
          <div class="education-link"><button type="button" class="text-button entry-link purple-link" data-project="basketball" aria-haspopup="dialog">View basketball case study ${arrow}</button></div>
        </article>
      </div>
    </section>

    <aside id="interests" class="interests content-section" data-section="interests" aria-labelledby="interests-title">
      <h2 id="interests-title">Outside research</h2>
      <p><span aria-hidden="true">♫</span>${escape(profile.interests.music)}</p>
      <p><span aria-hidden="true">◇</span>${escape(profile.interests.game)}</p>
      <p><span aria-hidden="true">◌</span>${escape(profile.interests.sport)}</p>
    </aside>
  </main>
  <footer class="footer shell">
    <div class="footer-identity">
      <a class="brand" href="#">PRISM</a>
      <span class="footer-thought">A look at who I am from a few angles.</span>
    </div>
    <div class="footer-links">${link(profile.links.github,'GitHub')}${link(profile.links.scholar,'Scholar')}${link(profile.links.email?`mailto:${profile.links.email}`:'','Email')}</div>
  </footer>
  <dialog id="detail-dialog" aria-labelledby="dialog-title"><button class="dialog-close" aria-label="Close details">×</button><div class="dialog-content"></div></dialog>
`;

const hashcat = profile.projects.find(p => p.id === 'hashcat');
if (hashcat) {
  const stop = watchStars(hashcat.source, count => {
    hashcat.githubStars = count;
    document.querySelectorAll('[data-stars]').forEach(el => { el.textContent = formatStars(count, el.dataset.stars === 'exact'); });
  });
  if (import.meta.hot) import.meta.hot.dispose(stop);
}

const workRail = document.querySelector('#work-scroll');
const previousWork = document.querySelector('[data-work-scroll="previous"]');
const nextWork = document.querySelector('[data-work-scroll="next"]');
function updateWorkControls() {
  previousWork.disabled = workRail.scrollLeft <= 1;
  nextWork.disabled = workRail.scrollWidth - workRail.clientWidth - workRail.scrollLeft <= 1;
}
function scrollWork(direction) {
  const [first, second] = workRail.children;
  if (!second) return;
  workRail.scrollBy({
    left: direction * (second.offsetLeft - first.offsetLeft),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
previousWork.addEventListener('click', () => scrollWork(-1));
nextWork.addEventListener('click', () => scrollWork(1));
workRail.addEventListener('scroll', updateWorkControls, { passive: true });
workRail.addEventListener('keydown', event => {
  if (event.target !== workRail || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  scrollWork(event.key === 'ArrowLeft' ? -1 : 1);
});
new ResizeObserver(updateWorkControls).observe(workRail);
updateWorkControls();

const dialog = document.querySelector('#detail-dialog');
dialog.addEventListener('close', () => dialog.querySelector('video')?.pause());
function openDialog(html, wide = false) {
  dialog.classList.toggle('case-dialog', wide);
  document.querySelector('.dialog-content').innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
  observeKalmanCharts(dialog);
}
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{ if(event.target===dialog) { const b=dialog.getBoundingClientRect(); if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom) dialog.close(); } });
dialog.addEventListener('click', event => {
  const anchor = event.target.closest('.case-nav a');
  if (!anchor) return;
  const target = dialog.querySelector(anchor.getAttribute('href'));
  if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'instant', block: 'start' }); }
});
document.querySelectorAll('[data-about]').forEach(button => button.addEventListener('click', () => {
  openDialog(`
    <div class="about-layout">
      ${portrait('about-portrait')}
      <div>
        <span class="section-index">ABOUT ME</span>
        <h2 id="dialog-title">${escape(profile.name)}</h2>
      </div>
      <p>${escape(profile.intro)}</p>
    </div>
    ${profile.about.map(text => `<p>${escape(text)}</p>`).join('')}
    <div class="dialog-links">${profile.links.resume ? link(profile.links.resume, 'Resume') : ''}${link(profile.links.github, 'GitHub')}</div>
  `);
}));
document.querySelector('[data-contact]').addEventListener('click',()=>openDialog(`<span class="section-index">CONNECT</span><h2 id="dialog-title">Get in touch</h2><p>${escape(profile.links.email)}</p><div class="dialog-links">${link(profile.links.github,'GitHub')}${link(profile.links.scholar,'Scholar')}${link(profile.links.email?`mailto:${profile.links.email}`:'','Email')}</div>`));
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
  const p = profile.projects.find(project => project.id === button.dataset.project);
  if (p.id === 'hashcat') {
    openDialog(`<h2 id="dialog-title">${escape(p.detailTitle)}</h2><p class="case-subtitle project-proof"><span>Contributions to hashcat</span>${repositoryLink(p, true)}</p><div class="dialog-art project-art ${p.id}">${artwork(p.id)}</div>${hashcatCaseStudy({escape,link})}`, true);
    return;
  }
  openDialog(`
    <h2 id="dialog-title">${escape(p.title)}</h2>
    <p class="case-subtitle">${escape(p.role)}${p.period ? ` · ${escape(p.period)}` : ''}</p>
    <figure class="dialog-art project-art ${p.id}">${artwork(p.id, { detail: true })}</figure>
    ${projectCaseStudy(p, { escape, link })}`, true);
}));

let scene;
function activateFacet(id, scroll=true) {
  const facet=facets.find(f=>f.id===id);
  if (!facet && !document.getElementById(id)?.matches('[data-section]')) return;
  document.querySelectorAll('[data-facet]').forEach(a=>{a.classList.toggle('selected',a.dataset.facet===id); if(a.dataset.facet===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===id); if(a.dataset.nav===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-section]').forEach(section=>section.classList.toggle('highlighted',section.dataset.section===id));
  document.documentElement.style.setProperty('--active-color',facet?.color || 'var(--purple)');
  if (facet) scene?.select(id);
  if(scroll) {
    history.replaceState(null,'',`#${id}`);
    document.querySelector(`#${id}`).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  }
}
document.querySelectorAll('[data-facet], [data-nav], .primary-button').forEach(a=>{
  a.addEventListener('click',event=>{event.preventDefault();activateFacet(a.dataset.facet||a.dataset.nav||'projects');});
});

scene=createPrism(document.querySelector('#prism-canvas'),activateFacet);
const motionButton=document.querySelector('.motion-toggle');
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function updateMotion() {
  scene.setPaused(paused);
  motionButton.setAttribute('aria-pressed',String(paused));
  motionButton.setAttribute('aria-label',paused?'Start auto-rotation':'Pause auto-rotation');
  motionButton.querySelector('.motion-icon').textContent=paused?'▷':'Ⅱ';
  motionButton.querySelector('.motion-text').textContent=paused?'Play':'Pause';
}
motionButton.addEventListener('click',()=>{paused=!paused;updateMotion();});
updateMotion();
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>scene.zoom(button.dataset.zoom==='in'?.8:1.25)));
document.querySelector('[data-reset]').addEventListener('click',()=>scene.reset());
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{paused=event.matches;updateMotion();});
window.addEventListener('pagehide',()=>scene.dispose(),{once:true});
if(import.meta.hot) import.meta.hot.dispose(()=>scene.dispose());
