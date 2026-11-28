import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { career, profile, questions, skillGroups, caseStudy, journeyStops, agentReplay, sideProjects, beliefs, now, askMeAbout, agentDecisions, brandMarks } from '../src/content.mjs';
import { renderJourney, renderProjects, renderBeliefs, renderBrandMark } from './journey-markup.mjs';
import { spanPosition } from '../src/trace.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const e = escapeHtml;
const emailLink = `mailto:${profile.email}`;
const resumeBytes = await readFile(`${root}src/assets/anuj-arora-resume.pdf`);
const resumeVersion = createHash('sha256').update(resumeBytes).digest('hex').slice(0, 12);
const resumeLink = `./assets/anuj-arora-resume.pdf?v=${resumeVersion}`;

const spans = [...career].reverse().map((item) => {
  const { left, width } = spanPosition(item.start, item.end);
  const projects = item.projects.map(project => `<details class="project-span" id="span-${e(project.id)}"><summary class="project-summary" title="${e(project.detail)}"><span class="project-name"><span class="branch-mark" aria-hidden="true">└</span>${e(project.name)}</span><span class="project-track"><span class="project-bar" style="--offset:${left.toFixed(3)}%;--duration:${width.toFixed(3)}%">${e(project.result)}</span></span><span class="project-toggle" aria-hidden="true">+</span></summary><div class="project-result"><strong>${e(project.result)}</strong><p>${e(project.detail)}</p><a class="text-link" href="#${e(item.id)}">${e(item.company)} experience</a></div></details>`).join('');
  return `<div class="trace-group ${item.color}"><a class="trace-row" href="#${item.id}" aria-label="${e(item.company)}, ${e(item.dates)}: ${e(item.title)}">
    <span class="service">${renderBrandMark(brandMarks[item.id], e, 'brand-mark-small')}<span><strong>${e(item.company)}</strong><small>${e(item.role)}</small></span></span>
    <span class="mobile-dates">${e(item.dates)}</span><span class="span-track"><span class="span-bar ${item.end === 'present' ? 'ongoing' : ''}" style="--offset:${left.toFixed(3)}%;--duration:${width.toFixed(3)}%"><span>${e(item.dates.replace(/(Jul|Aug|Mar|Feb) /g, ''))}</span></span></span>
  </a>${projects}</div>`;
}).join('');

const journey = renderJourney({ career, journeyStops, agentReplay, caseStudy, agentDecisions, brandMarks, e });
const projects = renderProjects({ sideProjects, e });
const beliefsHtml = renderBeliefs({ beliefs, e });
const nowTicker = `<div class="now-ticker" data-now><span class="now-dot" aria-hidden="true"></span><span class="now-label mono">RIGHT NOW</span><span class="now-window"><span class="now-list">${now.map((line, i) => `<span class="now-line"${i ? ' aria-hidden="true"' : ''}>${e(line)}</span>`).join('')}</span></span></div>`;
const askMe = `<div class="ask-me"><span class="mono">ASK ME ABOUT</span>${askMeAbout.map(a => `<a class="ask-chip" href="#${e(a.href)}"${a.reel ? ` data-reel-select="${e(a.reel)}"` : ''}>${e(a.label)}</a>`).join('')}</div>`;

const faq = questions.map(item => `<details class="question" id="question-${item.id}"><summary>${e(item.question)}<span aria-hidden="true">+</span></summary><div class="answer"><div class="lookup-call"><span>ILLUSTRATED LOOKUP</span><code>${e(item.tool)}</code></div><p>${e(item.answer)}</p><div class="lookup-source"><span class="mono">SOURCE</span><a class="text-link" href="#${e(item.source)}">${e(item.label)}</a></div></div></details>`).join('');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark"><meta name="theme-color" content="#151413">
  <title>Anuj Arora — Backend, distributed systems & applied AI</title>
  <meta name="description" content="${e(profile.description)}">
  <meta property="og:title" content="Anuj Arora — Backend engineer &amp; tech lead"><meta property="og:description" content="${e(profile.description)}"><meta property="og:type" content="website"><meta property="og:image" content="https://anujiuee.github.io/assets/social-preview.png">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Anuj Arora, backend engineer and tech lead at Wayfair, with a photo of him hiking.">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Anuj Arora — Backend engineer &amp; tech lead"><meta name="twitter:image" content="https://anujiuee.github.io/assets/social-preview.png">
  <link rel="icon" type="image/svg+xml" href="./assets/favicon.svg">
  <script>document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');</script>
  <link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./journey.css"><script defer src="./app.js"></script><script defer src="./journey.js"></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header wrap"><a class="wordmark" href="#main" aria-label="Anuj Arora home">Anuj Arora</a><nav aria-label="Main navigation"><a href="#journey">Journey</a><a href="#projects">Projects</a><a href="#beliefs">Beliefs</a><a href="#trace">Timeline</a><a href="#ask">Ask Anuj</a><a class="nav-contact" href="#contact">Get in touch</a></nav></header>
  <main id="main">
    <section class="intro wrap" aria-labelledby="intro-title">
      <div><div class="hello"><span class="avatar"><img src="./assets/anuj-portrait.jpg" alt="Photo of Anuj Arora" width="140" height="140"><span class="avatar-dot" aria-hidden="true"></span></span><p class="eyebrow"><span class="hello-wave">Hi, I’m Anuj</span><span class="hello-role">BACKEND ENGINEER &amp; TECH LEAD</span></p></div><h1 id="intro-title">Backend systems.<br><span>Applied AI.</span></h1><div class="actions hero-actions"><a class="button primary" href="#projects">View selected work</a><a class="button secondary" href="${resumeLink}" download>Download resume <span class="file-label">PDF</span></a></div><a class="explore-link" href="#journey">Explore my journey <span aria-hidden="true">↓</span></a>${nowTicker}${askMe}</div>
      <div class="intro-aside"><p class="intro-copy">I’m a backend engineer and tech lead at Wayfair, building reliable, scalable distributed systems. I work across backend architecture, data platforms and applied AI, turning complex product requirements into practical systems that are easy to operate and evolve.</p><p class="intro-copy intro-more">I did my B.Tech in Electrical Engineering at IIT Roorkee. I enjoy hard system-design problems and mentoring engineers. After hours, I build AI studios that explain tech to everyone.</p><p class="intro-location">${e(profile.location)}<span>·</span>IIT Roorkee</p><div class="hero-links"><a href="${emailLink}">Email</a><a href="${e(profile.linkedin)}" rel="noopener noreferrer" target="_blank">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a><a href="${e(profile.github)}" rel="noopener noreferrer" target="_blank">GitHub<span class="sr-only"> (opens in a new tab)</span></a></div></div>
    </section>

    ${journey}

    <section class="trace-section wrap" id="trace" aria-labelledby="trace-title">
      <p class="eyebrow trace-eyebrow">THE FULL TRACE</p><details class="trace-details" id="trace-details" data-trace-details><summary class="button secondary trace-toggle">View full career trace <span aria-hidden="true">+</span></summary><div class="trace-window" data-trace-window><div class="window-toolbar"><h2 id="trace-title"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 4h7M7 10h10M11 16h6M7 4v6m4 0v6" stroke="currentColor" stroke-width="1.5"/></svg>career.trace</h2><div class="toolbar-right">4 EMPLOYERS <span class="toolbar-sep">/</span><span>12 PROJECTS</span></div></div>
        <div class="trace-columns"><span>COMPANY / ROLE</span><div class="axis" aria-label="Calendar axis"><span>2016</span><span>2018</span><span>2020</span><span>2022</span><span>2024</span><span>NOW</span></div></div>
        <div class="trace-rows">${spans}</div>
        <div class="trace-caption"><span><span class="trace-key" aria-hidden="true"></span>Most recent first · Select a project to explore</span><span>Employer widths show tenure. Project spans are untimed.</span></div>
      </div></details>
    </section>

    ${projects}

    ${beliefsHtml}

    <section class="ask-section wrap section-space" id="ask" aria-labelledby="ask-title"><div><p class="eyebrow">A SHORTCUT THROUGH THE STORY</p><h2 id="ask-title">Ask Anuj.</h2><p>Start with what matters to you.</p><p class="small-note">Pre-written answers.</p></div><div class="questions">${faq}</div></section>

    <section class="background-section wrap section-space" id="background" aria-labelledby="background-title"><div class="section-heading"><div><p class="eyebrow">THE FOUNDATION</p><h2 id="background-title">Tools change. Fundamentals compound.</h2></div></div><div class="skill-grid">${skillGroups.map(group => `<div><h3>${e(group.title)}</h3><p>${e(group.items)}</p></div>`).join('')}</div><div class="education"><span class="mono">EDUCATION</span><p>${e(profile.education)}</p></div></section>

    <section class="offclock-section wrap section-space" id="off-the-clock" aria-labelledby="offclock-title">
      <figure class="offclock-photo"><div class="photo-frame"><img src="./assets/anuj-hiking.jpg" alt="Anuj smiling and waving on a wooden trail bridge, with a granite mountain and pine trees behind him." width="880" height="1100" loading="lazy"></div><figcaption class="mono">Somewhere on a trail, phone on silent.</figcaption></figure>
      <div class="offclock-text"><p class="eyebrow">OFF THE CLOCK</p><h2 id="offclock-title">When I’m not on call,<br>I’m usually on a trail.</h2>
        <p>Hiking is how I reset. Away from the screen, out on a trail.</p>
        <p class="offclock-tags"><span class="tag">Hiking</span><span class="tag">Explaining tech in 60 seconds</span><span class="tag">Hindi news, after hours</span><span class="tag">Mentoring</span></p>
      </div>
    </section>

    <section class="contact-section wrap section-space" id="contact" aria-labelledby="contact-title"><div class="contact-card"><div class="response-header"><span class="mono">NEXT CHAPTER</span><span class="response-code mono">OPEN TO CHAT</span></div><div class="contact-content"><div><p class="eyebrow">LET’S WORK TOGETHER</p><h2 id="contact-title">What are<br>you building?</h2><p>Backend platforms, distributed systems,<br>or useful applications of AI. Let’s talk.</p></div><div class="contact-actions"><a class="contact-email" href="${emailLink}">${e(profile.email)}</a><button class="copy-email" type="button" data-copy-email="${e(profile.email)}" hidden>Copy email</button><div class="contact-links"><a href="${e(profile.linkedin)}" rel="noopener noreferrer" target="_blank">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a><a href="${resumeLink}" download>Download resume</a></div><p class="copy-status sr-only" role="status" aria-live="polite"></p><p class="email-hint">Email app didn’t open? Copy the address above.</p></div></div></div></section>
  </main><footer class="site-footer wrap"><span>Anuj Arora</span><span class="mono">BACKEND · APPLIED AI · BENGALURU</span><a href="#main">Back to the beginning</a></footer>
</body></html>`;

await mkdir(`${root}dist/assets`, { recursive: true });
await mkdir(`${root}tmp`, { recursive: true });
await writeFile(`${root}dist/index.html`, html);
for (const name of ['styles.css', 'app.js', 'journey.css', 'journey.js']) await writeFile(`${root}dist/${name}`, await readFile(`${root}src/${name}`));
await writeFile(`${root}dist/assets/favicon.svg`, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#10151d"/><path d="M16 21h19v25H16V33h19" fill="none" stroke="#d9e2ed" stroke-width="5"/><circle cx="47" cy="26" r="3" fill="#b7f47c"/><circle cx="47" cy="41" r="3" fill="#b7f47c"/></svg>');
await writeFile(`${root}dist/assets/anuj-arora-resume.pdf`, resumeBytes);
for (const name of ['anuj-hiking.jpg', 'anuj-portrait.jpg', 'social-preview.png']) await copyFile(`${root}src/assets/${name}`, `${root}dist/assets/${name}`);
await mkdir(`${root}dist/assets/reels`, { recursive: true });
for (const name of await readdir(`${root}src/assets/reels`)) await copyFile(`${root}src/assets/reels/${name}`, `${root}dist/assets/reels/${name}`);
await mkdir(`${root}dist/assets/logos`, { recursive: true });
for (const mark of Object.values(brandMarks)) {
  const relativePath = mark.src.slice(2);
  await copyFile(`${root}src/${relativePath}`, `${root}dist/${relativePath}`);
}
await mkdir(`${root}dist/assets/project-icons`, { recursive: true });
for (const project of sideProjects.items) {
  if (!project.icon) continue;
  const relativePath = project.icon.src.slice(2);
  await copyFile(`${root}src/${relativePath}`, `${root}dist/${relativePath}`);
}
console.log('Built dist/index.html and assets from src/.');
