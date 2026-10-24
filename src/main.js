import './style.css';
import { profile } from './profile.js';
import { artwork } from './artwork.js';
import { createPrism } from './prism.js';
import { prismFaces } from './prism-shape.js';

const escape = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const arrow = '<span aria-hidden="true">↗</span>';
const brand = `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="${import.meta.env.BASE_URL}favicon.svg#prism-symbol"/></svg><span>PRISM</span>`;
const facets = prismFaces;
const link = (url, label, cls = '') => url
  ? `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`
  : `<button class="unfilled-link ${cls}" disabled title="Link not added yet">${label} ${arrow}</button>`;
const sectionTitle = (number, en, title) => `<div class="section-heading"><span class="section-index">${number} / ${en}</span><h2>${title}</h2></div>`;
const portrait = (cls) => `<span class="portrait ${cls}">${profile.portrait.src
  ? `<img src="${escape(profile.portrait.src.replace(/^\/(?!\/)/, import.meta.env.BASE_URL))}" alt="${escape(profile.portrait.alt)}">`
  : '<span class="portrait-placeholder"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="10"/><path d="M13 55v-5a19 19 0 0 1 38 0v5"/></svg><span>Portrait</span></span>'}</span>`;
document.title = `${profile.name} — PRISM`;

document.querySelector('#app').innerHTML = `
  <header class="header shell">
    <a class="brand" href="#" aria-label="PRISM home">${brand}</a>
    <nav aria-label="Main navigation">
      <a href="#projects" data-nav="projects">Work</a><a href="#research" data-nav="research">Research</a>
      <a href="#recognition" data-nav="recognition">Recognition</a><a href="#lab" data-nav="lab">Lab</a>
      <a href="#interests" data-nav="interests">Interests</a>
    </nav>
    <button class="contact-button text-button" data-contact>Contact ${arrow}</button>
  </header>
  <main class="shell">
    <section class="hero" aria-labelledby="profile-name">
      <div class="hero-copy">
        <div class="identity"><h1 id="profile-name">${escape(profile.name)}</h1><p class="preferred-name">Preferred name <span>${escape(profile.preferredName)}</span></p></div>
        <div class="hero-detail"><button class="portrait-button" data-about aria-label="About ${escape(profile.name)}">${portrait('hero-portrait')}</button><p class="intro">${profile.intro.map(escape).join(' ')}</p></div>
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

    <section id="projects" class="projects content-section" aria-labelledby="projects-title" data-section="projects">
      <div class="section-top">${sectionTitle('01', 'SELECTED WORK', '<span id="projects-title">Selected work</span>')}<span class="section-note">Projects / Repositories</span></div>
      <div class="project-grid">${profile.projects.map((p,i)=>`
        <article class="project">
          <button class="project-open" data-project="${i}" aria-label="View ${escape(p.title)} details"><div class="project-art ${p.visual}">${artwork(p.visual)}<span class="art-open">View project ${arrow}</span></div></button>
          <div class="project-heading"><h3><button class="text-button" data-project="${i}">${escape(p.title)}</button></h3><span aria-hidden="true">↗</span></div>
          <p>${escape(p.description)}</p>
        </article>`).join('')}</div>
    </section>

    <section id="research" class="editorial-section content-section" aria-labelledby="research-title" data-section="research">
      ${sectionTitle('02', 'RESEARCH', '<span id="research-title">Research & publications</span>')}
      <div class="section-body">${profile.research.map((p,i)=>`
        <article class="publication item-row"><span class="row-dot ${i?'cyan':'lavender'}" aria-hidden="true"></span><div class="row-copy"><h3>${escape(p.title)}</h3><p>${escape(p.summary)}</p><div class="metadata">${escape(p.authors)} <span>·</span> ${escape(p.venue)} <span>·</span> ${escape(p.year)}</div></div><div class="publication-links">${link(p.paper,'Paper','purple-link')}${link(p.code,'Code','cyan-link')}</div></article>`).join('')}</div>
    </section>

    <section id="recognition" class="editorial-section content-section" aria-labelledby="recognition-title" data-section="recognition">
      ${sectionTitle('03', 'RECOGNITION', '<span id="recognition-title">Awards & recognition</span>')}
      <div class="section-body">${profile.awards.map(p=>`<article class="award item-row"><span class="row-dot amber" aria-hidden="true"></span><div class="row-copy"><h3>${escape(p.title)}</h3><p>${escape(p.description)}</p></div><span class="award-year">${escape(p.year)}</span></article>`).join('')}</div>
    </section>

    <section id="lab" class="editorial-section content-section" aria-labelledby="lab-title" data-section="lab">
      ${sectionTitle('04', 'LAB', '<span id="lab-title">Ideas in progress</span>')}
      <div class="lab-grid">${profile.lab.map((p,i)=>`<article class="lab-item"><span class="lab-status ${i?'cyan':'lavender'}">${escape(p.status)}</span><h3>${escape(p.title)}</h3><p>${escape(p.description)}</p>${p.url?link(p.url,'Explore project'):''}</article>`).join('')}</div>
    </section>

    <aside id="interests" class="interests content-section" data-section="interests" aria-labelledby="interests-title"><h2 id="interests-title">Interests</h2><p><span aria-hidden="true">♫</span>Listening to <span class="interest-value">— ${escape(profile.interests.music)}</span></p><p><span aria-hidden="true">◌</span>Staying active <span class="interest-value">— ${escape(profile.interests.sport)}</span></p></aside>
  </main>
  <footer class="footer shell"><div><a class="brand" href="#">PRISM</a><span class="footer-thought"><span>Think</span> <span>Build</span> <span>Explore</span></span></div><div class="footer-links">${link(profile.links.github,'GitHub')}${link(profile.links.scholar,'Scholar')}${link(profile.links.email?`mailto:${profile.links.email}`:'','Email')}</div></footer>
  <dialog id="detail-dialog" aria-labelledby="dialog-title"><button class="dialog-close" aria-label="Close details">×</button><div class="dialog-content"></div></dialog>
`;

const dialog = document.querySelector('#detail-dialog');
function openDialog(html) {
  document.querySelector('.dialog-content').innerHTML = html;
  dialog.showModal();
}
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{ if(event.target===dialog) { const b=dialog.getBoundingClientRect(); if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom) dialog.close(); } });
document.querySelectorAll('[data-about]').forEach(button => button.addEventListener('click',()=>openDialog(`<div class="about-layout">${portrait('about-portrait')}<div><span class="section-index">ABOUT</span><h2 id="dialog-title">About ${escape(profile.name)}</h2><p class="preferred-name">Preferred name <span>${escape(profile.preferredName)}</span></p><p>${escape(profile.about)}</p><div class="dialog-links">${link(profile.links.resume,'Resume')}${link(profile.links.github,'GitHub')}</div></div></div>`)));
document.querySelector('[data-contact]').addEventListener('click',()=>openDialog(`<span class="section-index">CONNECT</span><h2 id="dialog-title">Get in touch</h2><p>${escape(profile.links.email)}</p><div class="dialog-links">${link(profile.links.github,'GitHub')}${link(profile.links.scholar,'Scholar')}${link(profile.links.email?`mailto:${profile.links.email}`:'','Email')}</div>`));
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
  const p=profile.projects[Number(button.dataset.project)];
  openDialog(`<span class="section-index">${escape(p.category)}</span><h2 id="dialog-title">${escape(p.title)}</h2><div class="dialog-art project-art ${p.visual}">${artwork(p.visual)}</div><p>${escape(p.details)}</p><div class="metadata">${p.tags.map(escape).join(' / ')}</div><div class="dialog-links">${link(p.demo,'Demo')}${link(p.source,'Source')}</div>`);
}));

let scene;
function activateFacet(id, scroll=true) {
  const facet=facets.find(f=>f.id===id);
  if (!facet) return;
  document.querySelectorAll('[data-facet]').forEach(a=>{a.classList.toggle('selected',a.dataset.facet===id); if(a.dataset.facet===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===id); if(a.dataset.nav===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-section]').forEach(section=>section.classList.toggle('highlighted',section.dataset.section===id));
  document.documentElement.style.setProperty('--active-color',facet.color);
  scene?.select(id);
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
