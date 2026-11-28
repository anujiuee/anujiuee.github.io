/** Markup for the interactive career journey. All content is readable without JavaScript. */

const cubeFaces = (label) => ['front', 'back', 'right', 'left', 'top', 'bottom']
  .map(face => `<span class="face ${face}">${face === 'top' || face === 'bottom' ? '' : label}</span>`).join('');

export const cube = (label, extra = '') => `<span class="cube ${extra}" aria-hidden="true">${cubeFaces(label)}</span>`;

export const renderBrandMark = (mark, e, extra = '') => `<span class="brand-mark ${e(mark.badge || '')} ${extra}" aria-hidden="true"><img src="${e(mark.src)}" alt="" width="48" height="48" loading="lazy" decoding="async"></span>`;

const metric = (e, m) => {
  const decimals = m.decimals ?? 0;
  const final = `${m.prefix ?? ''}${m.to.toFixed(decimals)}${m.suffix ?? ''}`;
  return `<div class="metric"><strong class="count" data-to="${m.to}" data-decimals="${decimals}" data-prefix="${e(m.prefix ?? '')}" data-suffix="${e(m.suffix ?? '')}">${e(final)}</strong><span>${e(m.label)}</span></div>`;
};

const diagrams = {
  transaction: () => `<div class="dia dia-transaction" role="img" aria-label="A gift card transaction moves from order to gift card to settlement, and a void rolls the balance back.">
      <div class="tx-row"><span class="tx-node">Order</span><span class="tx-wire"><i></i></span><span class="tx-node">Gift card</span><span class="tx-wire"><i></i></span><span class="tx-node">Settle</span></div>
      <div class="tx-void"><span class="tx-chip mono">VOID</span><span class="tx-back"><svg viewBox="0 0 120 12" aria-hidden="true"><path d="M118 6H6m5-5L5 6l6 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>rollback restores the balance</span></div>
    </div>`,
  gates: () => `<div class="dia dia-gates" role="img" aria-label="Three verification gates turn from pending to verified: identity, KYC registry and bank account.">
      ${['Identity', 'KYC registry', 'Bank account'].map((name, i) => `<span class="gate" style="--i:${i}"><span class="gate-inner"><span class="gate-face gate-front"><small class="mono">GATE ${i + 1}</small>${name}<b>pending</b></span><span class="gate-face gate-back"><small class="mono">GATE ${i + 1}</small>${name}<b>✓ verified</b></span></span></span>`).join('')}
      <p class="gate-time mono">verification time: <s>days</s> → minutes</p>
    </div>`,
  lock: () => `<div class="dia dia-lock" data-lock>
      <div class="lock-grid">
        <div class="lock-lane" data-lock-lane><span class="lock-label mono">incoming</span></div>
        <div class="lock-slot" data-lock-slot><span class="lock-label mono"><span class="lock-icon" aria-hidden="true"><svg viewBox="0 0 16 18"><rect x="2" y="8" width="12" height="9" rx="2" fill="currentColor"/><path class="shackle" d="M5 8V5a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span> 6 PM class · 1 seat</span><span class="req winner">R3</span></div>
      </div>
      <div class="lock-queue" data-lock-queue><span class="lock-label mono">waitlist, in order</span><span class="req">R1</span><span class="req">R2</span><span class="req">R4</span><span class="req">R5</span></div>
      <div class="lock-foot"><button class="lock-btn" type="button" data-lock-btn hidden>Acquire lock</button><p class="lock-note">One person gets the seat. Everyone else waits in order, so no seat is ever booked twice.</p></div>
    </div>`,
  pipeline: () => `<div class="dia dia-pipe" role="img" aria-label="Catalog events stream through four partitions; rule updates drop from 48 hours to 2 hours and processing errors from 20 percent to under 2 percent.">
      ${[0, 1, 2, 3].map(l => `<div class="lane" style="--l:${l}"><span class="lane-name mono">p${l}</span><span class="lane-track"><i></i><i></i><i></i><i></i></span></div>`).join('')}
      <div class="pipe-stats mono"><span>rule updates <s>48h</s> → <b>2h</b></span><span>errors <s>20%</s> → <b>&lt;2%</b></span></div>
    </div>`,
};

const keepCells = new Set([3, 17, 26, 38, 44, 59, 63, 71, 86, 92, 104, 118, 125, 137, 146]);
diagrams.alerts = () => `<div class="dia dia-alerts" data-alerts>
      <div class="alert-head"><span class="mono">ALERTS PER DAY</span><strong class="mono" data-alert-count>15</strong></div>
      <div class="alert-field" aria-hidden="true">${Array.from({ length: 150 }, (_, i) => `<i class="${keepCells.has(i) ? 'keep' : ''}" style="--dx:${((i * 37) % 11) - 5};--dy:${((i * 53) % 9) - 4}"></i>`).join('')}</div>
      <label class="alert-slider" data-alert-controls hidden><span class="mono">Before</span><input type="range" min="0" max="100" value="100" data-alert-range aria-label="Before and after the alert cleanup" aria-valuetext="15 alerts a day, after the cleanup"><span class="mono">After</span></label>
      <p class="alert-note"><b>From noise to signal: 90% fewer alerts.</b> I fixed the few noisy alerts behind most pages and turned warnings that never needed a human into quiet logs. <span class="alert-legend"><i class="dot-keep"></i>actionable <i class="dot-noise"></i>noise</span></p>
    </div>`;

const renderDecisions = (d, e) => `<details class="decisions">
      <summary><span class="eyebrow">BEHIND THE DESIGN</span><span class="decisions-title">${e(d.title)}</span><span class="decisions-toggle mono" aria-hidden="true">Read the decisions +</span></summary>
      <div class="decisions-body">
        <p class="decisions-goal">${e(d.goal)}</p>
        <div class="decisions-grid">${d.sections.map(s => `<section><h4>${e(s.heading)}</h4>${s.text ? `<p>${e(s.text)}</p>` : ''}${s.items ? `<ul>${s.items.map(i => `<li>${i.choice ? `<strong>${e(i.choice)}</strong> over ${e(i.over)}. ` : ''}${e(i.why)}</li>`).join('')}</ul>` : ''}</section>`).join('')}</div>
      </div>
    </details>`;

export function renderJourney({ career, journeyStops, agentReplay, caseStudy, agentDecisions, brandMarks, e }) {
  const stops = career.map((item, i) => {
    const j = journeyStops[item.id];
    const side = i % 2 === 0 ? 'side-left' : 'side-right';
    return `<article class="stop ${item.color} ${side}" id="${item.id}" data-chapter data-stop="${i}" data-status="${item.start.slice(0, 4)} · ${e(item.company)}">
    <div class="stop-node">${renderBrandMark(brandMarks[item.id], e)}<span class="node-ring" aria-hidden="true"></span></div>
    <div class="stop-card">
      <div class="stop-meta" data-skill="${e(j.skill)}"><span class="mono">${e(j.hop)} · ${e(item.company.toUpperCase())}</span><span>${e(item.dates)}</span></div>
      <p class="role">${e(item.role)}</p>
      <h3>${e(item.title)}</h3>
      <p class="stop-capability">${e(j.capability)}</p>
      <p class="chapter-summary">${e(item.summary)}</p>
      <div class="stop-metrics">${j.metrics.map(m => metric(e, m)).join('')}</div>
      <details class="work-details"><summary>The work <span aria-hidden="true">+</span></summary><ul>${item.work.map(w => `<li>${e(w)}</li>`).join('')}</ul></details>
    </div>
    <div class="stop-visual">${diagrams[j.diagram]()}</div>
  </article>`;
  }).join('');

  const sortedSources = [...agentReplay.sources].sort((a, b) => b.score - a.score);
  const evidence = sortedSources.map((s, i) => `<li class="evidence-item" id="evidence-${s.id}" tabindex="-1" data-evidence="${s.id}" data-score="${s.score}"><span class="ev-rank mono">[${i + 1}]</span><div><p class="ev-head"><strong>${e(s.name)}</strong><code>${e(s.tool)}</code></p><p>${e(s.finding)}</p></div><span class="ev-score mono"><span class="ev-bar" style="--score:${s.score}"></span>${s.score.toFixed(2)}</span></li>`).join('');
  const orbit = agentReplay.sources.map((s, i) => `<span class="orbit-card" data-orbit="${s.id}" style="--i:${i}"><small class="mono">source</small>${e(s.name)}</span>`).join('');
  const pulls = agentReplay.sources.map(s => `<button class="pull-btn" type="button" data-pull="${s.id}" aria-pressed="false">${e(s.name)}</button>`).join('');

  const agent = `<section class="stop stop-agent" id="case-study" data-stop="${career.length}" data-status="Today · AI agent at Wayfair" aria-labelledby="case-title">
    <div class="stop-node">${cube('AI', 'node-cube agent-cube')}<span class="node-ring" aria-hidden="true"></span></div>
    <div class="agent-head"><p class="eyebrow">05 · PUTTING IT ALL TOGETHER · WAYFAIR</p><h2 id="case-title">${e(caseStudy.title)}</h2><p class="case-intro">${e(caseStudy.summary)}</p></div>
    <div class="agent-layout">
      <div class="orbit-stage" aria-hidden="true">
        <div class="orbit-scene">
          <div class="gyro"><span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span><span class="core"><b>agent</b><small>MCP · RAG</small></span></div>
          <div class="orbit">${orbit}</div>
        </div>
        <p class="orbit-caption mono">live tools · runbooks · past incidents</p>
      </div>
      <div class="agent-panel" data-agent>
        <div class="agent-step"><span class="step-no mono">1</span><div><h3>Alert received</h3><p class="incident-line"><span class="alert-dot" aria-hidden="true"></span>${e(agentReplay.incident)} <span class="replay-tag mono">illustrative replay</span></p></div></div>
        <div class="agent-step"><span class="step-no mono">2</span><div><h3>Pull evidence through MCP</h3><div class="pull-row" data-pull-row hidden>${pulls}<button class="pull-btn run-all" type="button" data-pull-all>Run all</button></div><p class="pull-status mono" data-pull-status aria-live="polite">4 of 4 sources retrieved</p></div></div>
        <div class="agent-step"><span class="step-no mono">3</span><div><h3>Rank what matters</h3><p class="evidence-empty" data-evidence-empty hidden>Pull a source and the retriever ranks it here.</p><ol class="evidence" data-evidence-list>${evidence}</ol></div></div>
        <div class="agent-step result-step" data-recommendation><span class="step-no mono">4</span><div><h3>Recommendation, with sources</h3><p class="recommendation-text">${e(agentReplay.recommendation)} <span class="cites">${sortedSources.slice(0, 3).map((s, i) => `<a class="cite-btn mono" href="#evidence-${s.id}" data-cite="${i + 1}" aria-label="Show evidence ${i + 1}">[${i + 1}]</a>`).join('')}</span></p>
          <div class="triage-meter"><span class="mono">triage time</span><span class="meter"><span class="meter-fill"></span></span><strong class="mono">−40%</strong></div></div></div>
      </div>
    </div>
    <div class="case-text"><div><h3>The context</h3><p>${e(caseStudy.context)}</p></div><div><h3>My contribution</h3><p>${e(caseStudy.contribution)}</p></div><div class="case-result"><p class="eyebrow">RESULT</p><strong>40% less triage time</strong></div></div>
    ${renderDecisions(agentDecisions, e)}
    <div class="resolved" data-resolved><span class="response-code mono">2016 → TODAY</span><p>From an IIT Roorkee graduate to a tech lead building AI agents. <a class="text-link" href="#trace">See the full timeline</a></p></div>
  </section>`;

  const skillDots = [0, 1, 2, 3, 4].map(i => `<i data-skill-dot="${i}"></i>`).join('');
  const ringEls = [0, 1, 2, 3].map(i => `<i class="pr pr${i}"></i>`).join('');
  const hops = [...career.map(c => c.company), 'Agent'].map((name, i) => `<span class="hud-hop" data-hud-hop="${i}"><i></i>${e(name)}</span>`).join('');
  const domains = { target: 'E-commerce', paytm: 'Fintech', curefit: 'Fitness', wayfair: 'E-commerce' };
  const routeStops = [
    { id: 'journey-start', mark: brandMarks.iit, name: 'IIT Roorkee', domain: 'Engineering' },
    ...career.map(item => ({ id: item.id, mark: brandMarks[item.id], name: item.company, domain: domains[item.id] })),
  ];
  const route = routeStops.map((stop, index) => `<a class="career-stop${index === 0 ? ' is-preview' : ''}" href="#${stop.id}" data-route-stop="${index}">${renderBrandMark(stop.mark, e, index === 0 ? 'institute-mark' : '')}<span class="route-company">${e(stop.name)}</span><span class="route-domain">${e(stop.domain)}</span></a>`).join('');


  return `<section class="journey wrap section-space" id="journey" data-journey aria-labelledby="journey-title">
    <header class="journey-head" data-career-route>
      <h2 id="journey-title" class="sr-only">My career journey</h2>
      <div class="route-caption"><span class="mono">2016 — TODAY</span><span>Pick a stop</span></div>
      <nav class="career-route" aria-label="Explore my career by company">
        <span class="route-line" data-route-line aria-hidden="true"><span class="route-energy" data-route-energy></span><span class="route-packet" data-route-packet></span></span>
        ${route}
      </nav>
    </header>
    <div class="journey-hud" aria-hidden="true"><span class="hud-inc mono"><span class="hud-skills">${skillDots}</span><span>Skills picked up</span></span><span class="hud-hops">${hops}</span><span class="hud-status mono" data-hud-status>2016 · IIT Roorkee</span></div>
    <div class="journey-track" data-track>
      <svg class="journey-svg" aria-hidden="true"><defs><linearGradient id="path-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f49b8b"/><stop offset=".3" stop-color="#7cb4ff"/><stop offset=".55" stop-color="#bba3fa"/><stop offset=".8" stop-color="#90d8ce"/><stop offset="1" stop-color="#edbc75"/></linearGradient></defs><path class="path-base"/><path class="path-live" stroke="url(#path-grad)"/></svg>
      <span class="packet" aria-hidden="true" data-packet><span class="packet-rings">${ringEls}</span>${cube('', 'packet-cube')}<span class="packet-glow"></span><span class="skill-pop mono" data-skill-pop></span></span>
      <span class="trail" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
      <div class="journey-start" id="journey-start">
        <div class="start-node" data-start>${renderBrandMark(brandMarks.iit, e, 'institute-mark')}</div>
        <div class="incident-card start-card"><span class="mono incident-label">2016 · IIT ROORKEE</span><p>B.Tech in Electrical Engineering.<br>My first step into software.</p><button class="button primary send-btn" type="button" data-send hidden>Start here</button></div>
      </div>
      ${stops}
      ${agent}
    </div>
  </section>`;
}

/** Side projects: each card has a tilted 3D phone that plays the production pipeline as a loop. */
export function renderProjects({ sideProjects, e }) {
  const realReel = (p, k) => {
    const first = p.reels[0];
    return `<div class="phone-stage real-reel" data-reel-player>
      <div class="phone" style="--k:${k}"><div class="phone-screen video-screen">
        <video class="reel-video" data-reel-video src="./assets/reels/${first.id}.mp4" poster="./assets/reels/${first.id}.jpg" muted loop playsinline preload="none" controls aria-label="${e(first.title)} (preview, first 14 seconds)"></video>
        <span class="reel-controls"><button class="sound-btn" type="button" data-reel-toggle hidden>Pause</button><button class="sound-btn" type="button" data-reel-sound hidden aria-pressed="false">Sound off</button></span>
      </div></div>
      <div class="reel-picker" role="group" aria-label="Choose a reel">${p.reels.map((r, i) => `<button class="reel-thumb" type="button" data-reel="${r.id}" data-title="${e(r.title)}" data-credit="${e(r.credit)}" data-date="${e(r.date)}" data-lang="${r.lang || 'en'}" data-full-video="${e(r.fullVideo)}" aria-pressed="${i === 0}"><img src="./assets/reels/${r.id}.jpg" alt="" loading="lazy" width="54" height="96"><span class="sr-only">${e(r.title)}</span></button>`).join('')}</div>
      <div class="reel-meta"><p class="reel-title" data-reel-title lang="${first.lang || 'en'}">${e(first.title)}</p><p class="reel-links"><span class="mono" data-reel-date>${e(first.date)}</span><a href="${e(first.fullVideo)}" data-reel-full target="_blank" rel="noopener noreferrer">Watch full reel<span class="sr-only"> (opens in a new tab)</span></a></p><p class="reel-credit" data-reel-credit>${e(first.credit)}</p></div>
    </div>`;
  };
  const cards = sideProjects.items.map((p, k) => `<article class="project-card${p.reels ? ' has-reels' : ''}" id="project-${p.id}">
      ${p.reels ? realReel(p, k) : `<div class="phone-stage" aria-hidden="true"><div class="phone" style="--k:${k}">
        <div class="phone-screen">
          <div class="reel-top mono"><span class="rec"></span>${k === 0 ? 'ReelStudio' : 'NewsStudio'}</div>
          <div class="reel-art"><span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span></div>
          <p class="reel-headline" lang="${p.reel.lang}">${e(p.reel.headline)}</p>
          <p class="reel-caption" lang="${p.reel.lang}">${e(p.reel.caption)}</p>
          <ol class="reel-stages">${p.stages.map((s, i) => `<li style="--i:${i}">${e(s)}</li>`).join('')}</ol>
          <div class="reel-progress"><span></span></div>
        </div>
      </div></div>`}
      <div class="project-body">
        <div class="project-identity">${p.icon ? `<span class="project-profile" aria-hidden="true"><img src="${e(p.icon.src)}" alt="" width="56" height="56" loading="lazy" decoding="async"></span>` : ''}<div><p class="eyebrow">${e(p.kind.toUpperCase())}</p><h3>${e(p.name)}</h3></div></div>
        <p class="proj-summary">${e(p.summary)}</p>
        <ul class="project-points">${p.points.map(x => `<li>${e(x)}</li>`).join('')}</ul>
        <p class="project-stack">${p.stack.map(x => `<span class="tag">${e(x)}</span>`).join('')}</p>
        <p class="project-actions"><a class="button secondary project-link" href="${e(p.url)}" rel="noopener noreferrer" target="_blank">View on GitHub<span class="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a></p>
      </div>
    </article>`).join('');
  return `<section class="projects-section wrap section-space" id="projects" aria-labelledby="projects-title">
    <div class="projects-head"><div><p class="eyebrow">AFTER HOURS / PERSONAL PROJECTS</p><h2 id="projects-title">AI studios that make<br>short videos on a tiny budget.</h2></div>
      <p class="projects-note"><span class="cost-badge mono">GOAL · 2 REELS &lt; $1</span>${e(sideProjects.note)}</p></div>
    <div class="project-grid">${cards}</div>
  </section>`;
}

/** Beliefs as 3D flip cards: front is the belief, back is where it came from. */
export function renderBeliefs({ beliefs, e }) {
  const cards = beliefs.map((b, i) => `<div class="belief" id="belief-${e(b.id)}">
      <button class="belief-card" type="button" disabled aria-expanded="true" aria-controls="belief-story-${e(b.id)}" style="--i:${i}">
        <span class="belief-face belief-front"><span class="belief-no mono">0${i + 1}</span><span class="belief-text">${e(b.belief)}</span><span class="belief-hint mono">Tap for where I learned it ↻</span></span>
        <span class="belief-face belief-back" id="belief-story-${e(b.id)}"><span class="belief-where mono">${e(b.where.toUpperCase())}</span><span class="belief-story">${e(b.story)}</span><span class="belief-hint mono">↻ Back</span></span>
      </button>
    </div>`).join('');
  return `<section class="beliefs-section wrap section-space" id="beliefs" aria-labelledby="beliefs-title">
    <div class="section-heading"><div><p class="eyebrow">WHAT I BELIEVE</p><h2 id="beliefs-title">Three things I learned the hard way.</h2></div></div>
    <div class="belief-grid">${cards}</div>
  </section>`;
}
