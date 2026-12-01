import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { resolve, dirname, join, extname } from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const homepageStyles = readFileSync(join(root, 'assets', 'site.css'), 'utf8');
const read = name => JSON.parse(readFileSync(join(root, 'content', name + '.json'), 'utf8'));
const [project, research, team, news, publications, resources, education] =
  ['project', 'research', 'team', 'news', 'publications', 'resources', 'education'].map(read);
const origin = (process.env.SITE_URL || 'https://nsf-eir-healthcare-ai.github.io').replace(/\/$/, '');
const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const safe = url => /^(https:\/\/|mailto:)/i.test(url || '') ? e(url) : '';
const nav = [
  ['','Home'], ['research','Research'], ['team','Team'], ['publications','Publications'],
  ['news','News & Events'], ['education','Education & Outreach'], ['resources','Resources'], ['contact','Contact']
];
const path = slug => slug ? '/' + slug + '/' : '/';
const link = (url, label, cls = '') => '<a class="' + e(cls) + '" href="' + e(url) + '">' + e(label) + '</a>';
const external = (url, label) => safe(url) ? '<a href="' + safe(url) + '">' + e(label) + '</a>' : '';
const date = iso => new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(iso + 'T12:00:00Z'));
const latest = [...news].sort((a,b) => b.date.localeCompare(a.date));
const papers = [...publications].sort((a,b) => b.year-a.year);
const empty = text => '<p class="empty">' + e(text) + '</p>';
const fullTitle = project.title + ': ' + project.subtitle;
const photo = width => project.hero.base + '?auto=compress&cs=tinysrgb&w=' + width;
const callout = (title, text) => '<article class="panel"><h3>' + e(title) + '</h3><p>' + e(text) + '</p></article>';
const section = (title, content, cls = '') => '<section class="section ' + cls + '"><div class="wrap"><h2>' + e(title) + '</h2>' + content + '</div></section>';
const inner = (title, description) => '<header class="inner"><div class="wrap"><h1>' + e(title) + '</h1><p>' + e(description) + '</p></div></header>';
const institutionCard = ({ name, url, logo }) => `
  <a class="collaboration-card" href="${safe(url)}">
    <span class="collaboration-mark"><img src="${safe(logo)}" alt="" loading="lazy" decoding="async"></span>
    <span>${e(name)}</span>
  </a>`;
const collaboration = () => {
  const { summary, lead, partners, sponsor } = project.collaboration;
  return `<p class="intro">${e(summary)}</p>
    <div class="collaboration-layout">
      <div class="collaboration-group collaboration-lead">
        <h3>Lead Institution</h3>
        ${institutionCard(lead)}
      </div>
      <div class="collaboration-group">
        <h3>Collaborating Institutions</h3>
        <div class="collaboration-partners">${partners.map(institutionCard).join('')}</div>
      </div>
    </div>
    <div class="collaboration-funding">
      <div class="collaboration-group">
        <h3>Funding Agency</h3>
        ${institutionCard(sponsor)}
      </div>
      <div class="collaboration-group">
        <h3>Project Period</h3>
        <p>${e(project.period)}</p>
        <p>${external(project.announcement, 'Tuskegee University award announcement')}</p>
      </div>
    </div>`;
};

const institutions = () => '<div class="institutions">' + project.institutions.map(x =>
  '<article><p class="eyebrow">' + e(x.role) + '</p><h3>' + external(x.url,x.name) + '</h3></article>'
).join('') + '</div>';
const entries = items => items.map(x => '<article class="entry"><p class="eyebrow"><time datetime="' + e(x.date) + '">' + date(x.date) + '</time> · ' + e(x.type) + '</p><h3>' + (external(x.url,x.title) || e(x.title)) + '</h3><p>' + e(x.summary) + '</p></article>').join('');
function publication(x) {
  const doi = x.doi ? 'https://doi.org/' + x.doi.replace(/^https?:\/\/doi\.org\//i,'') : '';
  return '<article class="entry"><p class="eyebrow">' + e(x.type) + ' · ' + e(x.topic) + '</p><h3>' + (external(x.url || doi,x.title) || e(x.title)) + '</h3><p>' + e(x.authors) + '</p><p>' + e(x.venue) + ' · ' + e(x.year) + '</p><p class="links">' + external(doi,'DOI') + external(x.pdf,'PDF') + external(x.code,'Code') + external(x.dataset,'Dataset') + '</p>' + (x.bibtex ? '<details><summary>BibTeX</summary><pre>' + e(x.bibtex) + '</pre></details>' : '') + '</article>';
}
function render(slug, body) {
  const label = nav.find(([s]) => s === slug)[1];
  const title = slug ? label + ' | ' + project.title : fullTitle;
  const description = slug ? label + ' for the NSF-funded ' + project.title + ' collaboration between Tuskegee University and the University of North Texas.' : project.description;
  const canonical = origin + path(slug);
  const navList = nav.map(([target,name]) => '<li><a href="' + path(target) + '"' + (target===slug ? ' aria-current="page"' : '') + '>' + e(name) + '</a></li>').join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${e(canonical)}"><meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(canonical)}"><meta property="og:image" content="${e(photo(1200))}">${slug ? '<link rel="stylesheet" href="/assets/site.css">' : '<style>' + homepageStyles + '</style>'}<script src="/assets/site.js" defer></script></head><body><a class="skip" href="#content">Skip to content</a><header class="site-header"><div class="wrap header"><a href="/" class="brand"><span class="brand-mark" aria-hidden="true"></span><span><strong>Trustworthy AI for Healthcare</strong><small>NSF Excellence in Research</small></span></a><button class="menu" type="button" aria-controls="nav" aria-expanded="false" hidden>Menu</button><nav id="nav" aria-label="Main navigation"><ul>${navList}</ul></nav></div></header><main id="content">${body}</main><footer><div class="wrap footer"><div><strong>${e(project.title)}</strong><p>Tuskegee University · University of North Texas</p><p>Supported by the U.S. National Science Foundation under Award No. ${e(project.award)}.</p><p class="disclaimer">Any opinions, findings, and conclusions or recommendations expressed on this site are those of the authors and do not necessarily reflect the views of the National Science Foundation.</p></div><div><p>${link('/contact/','Contact the project')} · ${link('/research/','Research')}</p><p>© 2026 NSF EiR Project</p></div></div></footer></body></html>`;
}
const pubStatus = '<p class="empty">Project-supported publications will be listed here as they become publicly available.</p>';
const home = `<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow">NSF Excellence in Research · Award ${e(project.award)}</p><h1>${e(project.title)}</h1><p class="subtitle">${e(project.subtitle)}</p><p class="lede">Advancing trustworthy, evidence-grounded, and privacy-conscious AI systems for safer healthcare applications.</p><div class="actions">${link('/research/','Explore our research','button')}${link('/team/','Meet our team','button secondary')}</div></div><figure><img src="${e(photo(960))}" srcset="${e(photo(560))} 560w, ${e(photo(960))} 960w, ${e(photo(1400))} 1400w" sizes="(max-width: 760px) 100vw, 50vw" width="1200" height="800" fetchpriority="high" alt="${e(project.hero.alt)}"><figcaption>Illustrative clinical collaboration · ${external(project.hero.credit,'Photo credit')}</figcaption></figure></div></section>
<section class="stats" aria-label="Project at a glance"><dl class="wrap"><div><dt>NSF funding</dt><dd>${e(project.funding)}</dd></div><div><dt>Project duration</dt><dd>3 years</dd></div><div><dt>Research thrusts</dt><dd>${research.length}</dd></div><div><dt>Core universities</dt><dd>${project.institutions.length}</dd></div></dl></section>
${section('Research vision', '<p class="intro">' + e(project.description) + '</p><p class="intro">The project also supports student research training and strengthens research capacity across both universities.</p><div class="grid">' + research.map(x => '<article class="panel"><p class="eyebrow">' + e(x.label) + '</p><h3>' + link('/research/#' + x.id,x.title) + '</h3><p>' + e(x.summary) + '</p></article>').join('') + '</div>')}
${section('Latest news', entries(latest.slice(0,2)) + '<p>' + link('/news/','All news and events') + '</p>','tinted')}
${section('Featured publications', (papers.length ? papers.slice(0,2).map(publication).join('') : pubStatus) + '<p>' + link('/publications/','Publications') + '</p>')}
${section('Institutional Collaboration', collaboration(), 'tinted')}`;
const researchPage = inner('Research','Three research thrusts connect evidence, privacy and compliance, and human oversight.') +
  section('Research framework','<p class="intro">The project studies how a healthcare AI output can be grounded in evidence, checked against relevant requirements, and reviewed by a person when uncertainty or risk warrants it.</p><div class="pills">' + research.map(x => link('#'+x.id,x.label)).join('') + '</div>') +
  research.map(x => '<section class="section thrust" id="' + e(x.id) + '"><div class="wrap"><p class="eyebrow">Planned research</p><h2>' + e(x.title) + '</h2><p class="intro">' + e(x.summary) + '</p><ul>' + x.tasks.map(task => '<li>' + e(task) + '</li>').join('') + '</ul></div></section>').join('') +
  section('Research outputs', '<p>Follow the project’s public outputs on the ' + link('/publications/','Publications page') + '.</p>');
const teamPage = inner('Team','Researchers, collaborators, and education evaluation for the NSF EiR project.') +
  team.map(g => section(g.group, g.people.length ? '<div class="grid">' + g.people.map(p => '<article class="panel profile">' +
    (p.photo && safe(p.photo) ? '<img src="' + safe(p.photo) + '" alt="' + e(p.name) + '" width="160" height="160" loading="lazy">' : '') +
    '<p class="eyebrow">' + e(p.role) + '</p><h3>' + (external(p.url,p.name) || e(p.name)) + '</h3><p>' + e(p.institution) + '</p>' +
    (p.title ? '<p>' + e(p.title) + '</p>' : '') + (p.interests ? '<p>' + e(p.interests) + '</p>' : '') + '</article>').join('') + '</div>' : empty('Researcher profiles will be added when approved for public listing.'))).join('');
const years = [...new Set(papers.map(x => x.year))];
const publicationsByYear = years.map(year => {
  const entries = papers.filter(paper => paper.year === year);
  const topics = [...new Set(entries.map(paper => paper.topic))];
  const grouped = topics.map(topic => '<h3 class="topic">' + e(topic) + '</h3>' +
    entries.filter(paper => paper.topic === topic).map(publication).join('')).join('');
  return section(String(year), grouped);
}).join('');
const publicationsPage = inner('Publications','Journal articles, conference papers, posters, and presentations.') +
  (publicationsByYear || section('Project publications',pubStatus));
const pages = {
  '':home, research:researchPage, team:teamPage, publications:publicationsPage,
  news:inner('News & Events','Project milestones, research updates, and public events.') + section('Project updates',entries(latest)),
  education:inner('Education & Outreach','Student research, mentoring, and interdisciplinary training in trustworthy healthcare AI.') + section('Student development','<div class="grid">' + education.map(x => callout(x.title,x.text)).join('') + '</div>') + section('Opportunities and materials',empty('Public application links and training materials will be posted when available.')),
  resources:inner('Resources','Public software, research tools, datasets, and educational materials.') + section('Project resources',resources.length ? resources.map(x=> '<article class="entry"><p class="eyebrow">' + e(x.type) + '</p><h3>' + (external(x.url,x.title) || e(x.title)) + '</h3><p>' + e(x.summary) + '</p></article>').join('') : empty('Approved resources will be added as they become available.')),
  contact:inner('Contact','Connect with the NSF EiR research collaboration.') + section('Project contacts','<div class="grid">' + project.contacts.map(person => '<article class="panel"><p class="eyebrow">' + e(person.role) + '</p><h3>' + (external(person.profile,person.name) || e(person.name)) + '</h3><p>' + e(person.institution) + '</p>' + (person.email ? '<p>' + external('mailto:' + person.email,person.email) + '</p>' : '') + '</article>').join('') + '</div>') + section('Participating institutions',institutions(),'tinted')
};
mkdirSync(dist,{recursive:true});
cpSync(join(root,'assets'),join(dist,'assets'),{recursive:true});
const rendered = new Map();
for (const [slug, body] of Object.entries(pages)) {
  const output = join(dist,slug,'index.html');
  mkdirSync(dirname(output),{recursive:true});
  const html = render(slug,body);
  writeFileSync(output,html);
  rendered.set(path(slug),html);
}
writeFileSync(join(dist,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+ origin + '/sitemap.xml\n');
writeFileSync(join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + [...rendered.keys()].map(p=>'<url><loc>'+e(origin+p)+'</loc></url>').join('')+'</urlset>');
let checked = 0;
for (const [url,html] of rendered) {
  if ((html.match(/<h1>/g) || []).length !== 1) throw Error('Expected one heading on ' + url);
  for (const [,target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!target.startsWith('#') && !target.startsWith('/')) continue;
    const [route, id] = target.split('#');
    const resource = route || url;
    const page = rendered.get(resource);
    if (!page && !existsSync(join(dist,resource))) throw Error('Broken link: ' + url + ' → ' + target);
    if (id && (!page || !page.includes('id="' + id + '"'))) throw Error('Missing anchor: ' + target);
    checked++;
  }
}
console.log('Built ' + rendered.size + ' pages and checked ' + checked + ' internal references.');
if (process.argv.includes('--serve')) {
  const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
  const server = createServer((req,res)=>{
    const pathname = new URL(req.url,'http://localhost').pathname;
    const target = resolve(dist,'.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (!target.startsWith(dist + (process.platform==='win32'?'\\':'/'))) { res.writeHead(404).end(); return; }
    try { const data=readFileSync(target); res.writeHead(200,{'content-type':types[extname(target)] || 'application/octet-stream'}).end(data); }
    catch { res.writeHead(404).end('Not found'); }
  });
  server.listen(Number(process.env.PORT || 4173),'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:' + server.address().port + '/'));
}
