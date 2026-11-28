/* Logo route: hovering or focusing a stop moves the light; links work without JavaScript. */
(() => {
  const route = document.querySelector('[data-career-route]');
  if (!route) return;
  const stops = [...route.querySelectorAll('[data-route-stop]')];
  const line = route.querySelector('[data-route-line]');
  const energy = route.querySelector('[data-route-energy]');
  const packet = route.querySelector('[data-route-packet]');
  let selected = 0;
  const paint = (index) => {
    selected = index;
    const progress = index / (stops.length - 1);
    stops.forEach((stop, i) => stop.classList.toggle('is-preview', i === index));
    energy.style.transform = `scaleX(${progress})`;
    packet.style.transform = `translate3d(${line.clientWidth * progress}px,0,0) rotate(45deg)`;
  };
  stops.forEach((stop, index) => {
    stop.addEventListener('pointerenter', () => paint(index));
    stop.addEventListener('focus', () => paint(index));
    stop.addEventListener('click', () => paint(index));
  });
  const syncHash = () => {
    const index = stops.findIndex(stop => stop.getAttribute('href') === location.hash);
    if (index >= 0) paint(index);
  };
  if ('ResizeObserver' in window) new ResizeObserver(() => paint(selected)).observe(line);
  else addEventListener('resize', () => paint(selected));
  addEventListener('hashchange', syncHash);
  syncHash();
})();

/* Career journey — scroll-driven with no dependencies.
   A path is drawn between stop nodes, a 3D packet follows the scroll along it,
   and each stop activates when the packet arrives. */
(() => {
  const journey = document.querySelector('[data-journey]');
  if (!journey) return;
  const root = document.documentElement;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => !motionQuery.matches;
  const track = journey.querySelector('[data-track]');
  const svg = track.querySelector('.journey-svg');
  const base = svg.querySelector('.path-base');
  const live = svg.querySelector('.path-live');
  const packet = track.querySelector('.packet');
  const trailDots = [...track.querySelectorAll('.trail i')];
  const startNode = track.querySelector('[data-start]');
  const stops = [...journey.querySelectorAll('[data-stop]')];
  const hudHops = [...journey.querySelectorAll('[data-hud-hop]')];
  const hudStatus = journey.querySelector('[data-hud-status]');
  const skillNames = [...stops.map(s => s.querySelector('[data-skill]')?.dataset.skill).filter(Boolean), 'Applied AI'];
  const statuses = stops.map(s => s.dataset.status);
  const packetEl = track.querySelector('[data-packet]');
  const pop = track.querySelector('[data-skill-pop]');
  const hudCount = journey.querySelector('[data-hud-count]');
  const skillDots = [...journey.querySelectorAll('[data-skill-dot]')];
  const collect = (i) => {
    packetEl?.classList.add(i < 4 ? `has-${i}` : 'charged');
    skillDots[i]?.classList.add('on');
    if (pop && motion()) {
      pop.textContent = `+ ${skillNames[i]}`;
      pop.classList.toggle('to-left', !!stops[i]?.classList.contains('side-right'));
      pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show');
    }
  };

  /* ---------- Counters ---------- */
  const formatCount = (el, value) => {
    const d = Number(el.dataset.decimals || 0);
    el.textContent = `${el.dataset.prefix || ''}${value.toFixed(d)}${el.dataset.suffix || ''}`;
  };
  const runCounter = (el) => {
    const to = Number(el.dataset.to);
    formatCount(el, to);
    if (motion()) el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
  };

  /* ---------- Stop activation ---------- */
  const activated = new Set();
  let currentIndex = -1;
  function activate(i) {
    if (activated.has(i)) return;
    activated.add(i);
    const stop = stops[i];
    stop.classList.add('is-active');
    stop.querySelectorAll('.count').forEach(runCounter);
    collect(i);
  }
  function setCurrent(i) {
    if (i === currentIndex) return;
    currentIndex = i;
    stops.forEach((s, k) => s.classList.toggle('is-current', k === i));
    hudHops.forEach((hop, k) => { hop.classList.toggle('done', k < i || (k === i && resolved)); hop.classList.toggle('current', k === i && !resolved); });
    if (hudStatus) hudStatus.textContent = resolved ? 'Today · fix found, with sources' : (i < 0 ? (sent ? 'Heading to Target…' : '2016 · IIT Roorkee') : statuses[i]);
  }

  /* ---------- Send button ---------- */
  let sent = false;
  const sendBtn = journey.querySelector('[data-send]');
  if (sendBtn) {
    sendBtn.hidden = false;
    sendBtn.addEventListener('click', () => {
      sent = true;
      sendBtn.textContent = 'On its way ↓';
      sendBtn.classList.add('sent');
      startNode.classList.add('sent');
      setCurrent(-2); setCurrent(-1);
      stops[0].scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'center' });
    });
  }

  /* ---------- Path geometry ---------- */
  let lut = [], nodeLens = [], total = 0, cur = 0, target = 0, running = false, visible = false;
  const center = (el) => {
    const r = el.getBoundingClientRect(), t = track.getBoundingClientRect();
    return { x: r.left - t.left + r.width / 2, y: r.top - t.top + r.height / 2 };
  };
  function buildPath() {
    const w = track.clientWidth, h = track.scrollHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const pts = [center(startNode), ...stops.map(s => center(s.querySelector('.stop-node')))];
    const amp = w < 860 ? 8 : Math.min(150, w * 0.11);
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], dy = b.y - a.y, s = k % 2 ? 1 : -1;
      d += ` C${a.x + amp * s},${a.y + dy * 0.4} ${b.x - amp * s},${b.y - dy * 0.4} ${b.x},${b.y}`;
    }
    base.setAttribute('d', d);
    live.setAttribute('d', d);
    total = live.getTotalLength();
    lut = [];
    const n = Math.max(200, Math.ceil(total / 4));
    for (let k = 0; k <= n; k++) {
      const len = total * k / n, p = live.getPointAtLength(len);
      lut.push({ len, x: p.x, y: p.y });
    }
    nodeLens = pts.map(p => {
      let best = 0, bestD = Infinity;
      for (const q of lut) { const dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (dd < bestD) { bestD = dd; best = q.len; } }
      return best;
    });
    live.style.strokeDasharray = `${total}`;
    if (!motion()) {
      live.style.strokeDashoffset = '0';
      stops.forEach((_, i) => activate(i));
      if (hudStatus) hudStatus.textContent = 'Career overview';
    } else {
      currentIndex = -2;
      update(true);
    }
  }
  const pointAt = (len) => {
    if (!lut.length) return { x: 0, y: 0 };
    const f = Math.max(0, Math.min(1, len / total)) * (lut.length - 1);
    const i = Math.floor(f), a = lut[i], b = lut[Math.min(lut.length - 1, i + 1)], t = f - i;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  };
  const lenForY = (y) => {
    if (y <= lut[0].y) return 0;
    let lo = 0, hi = lut.length - 1;
    if (y >= lut[hi].y) return total;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lut[mid].y < y) lo = mid; else hi = mid; }
    const a = lut[lo], b = lut[hi];
    return a.len + (b.len - a.len) * ((y - a.y) / Math.max(1e-6, b.y - a.y));
  };
  function computeTarget() {
    if (!lut.length) return;
    const anchor = innerHeight * (innerWidth < 860 ? 0.5 : 0.52) - track.getBoundingClientRect().top;
    target = lenForY(anchor);
  }

  /* ---------- Animation loop ---------- */
  const history = [];
  let resolved = false;
  function update(force) {
    computeTarget();
    cur += (target - cur) * (force ? 1 : 0.14);
    if (Math.abs(target - cur) < 0.3) cur = target;
    const p = pointAt(cur);
    packet.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
    live.style.strokeDashoffset = `${total - cur}`;
    history.unshift(p); history.length = Math.min(history.length, 40);
    trailDots.forEach((dot, k) => {
      const q = history[(k + 1) * 5];
      if (!q) { dot.style.opacity = '0'; return; }
      dot.style.transform = `translate3d(${q.x}px,${q.y}px,0) scale(${1 - k * 0.13})`;
      dot.style.opacity = String(Math.abs(target - cur) > 2 ? 0.55 - k * 0.08 : 0);
    });
    let reached = -1;
    for (let i = 1; i < nodeLens.length; i++) if (cur >= nodeLens[i] - 6) { activate(i - 1); reached = i - 1; }
    if (reached >= 0 && !sent) { sent = true; if (sendBtn) { sendBtn.textContent = 'On its way ↓'; sendBtn.classList.add('sent'); } startNode.classList.add('sent'); }
    setCurrent(reached);
  }
  function loop() {
    update(false);
    if (Math.abs(target - cur) > 0.3) requestAnimationFrame(loop);
    else running = false;
  }
  const kick = () => { if (!running && motion()) { running = true; requestAnimationFrame(loop); } };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      journey.classList.toggle('journey-in-view', visible);
      if (visible) kick();
    }).observe(journey);
  } else { visible = true; journey.classList.add('journey-in-view'); }
  addEventListener('scroll', kick, { passive: true });
  let resizeTimer;
  const rebuild = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { buildPath(); kick(); }, 120); };
  if ('ResizeObserver' in window) new ResizeObserver(rebuild).observe(track); else addEventListener('resize', rebuild);
  motionQuery.addEventListener?.('change', () => {
    root.classList.toggle('motion', motion());
    rebuild();
  });
  buildPath();
  if (document.fonts?.ready) document.fonts.ready.then(rebuild);

  /* ---------- 3D tilt on cards (fine pointers only) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    journey.querySelectorAll('.stop-card').forEach(card => {
      card.addEventListener('pointermove', (ev) => {
        if (!motion() || !card.closest('.is-active')) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--ry', `${((ev.clientX - r.left) / r.width - 0.5) * 7}deg`);
        card.style.setProperty('--rx', `${-((ev.clientY - r.top) / r.height - 0.5) * 7}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
    });
  }

  /* ---------- FLIP helper ---------- */
  function flip(elements, mutate, { duration = 650, stagger = 70 } = {}) {
    const first = new Map(elements.map(el => [el, el.getBoundingClientRect()]));
    mutate();
    if (!motion()) return;
    elements.forEach((el, k) => {
      const a = first.get(el), b = el.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }],
        { duration, delay: k * stagger, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards' });
    });
  }

  /* ---------- Distributed lock (Cure.fit) ---------- */
  const lock = journey.querySelector('[data-lock]');
  if (lock) {
    const lane = lock.querySelector('[data-lock-lane]');
    const slot = lock.querySelector('[data-lock-slot]');
    const queue = lock.querySelector('[data-lock-queue]');
    const btn = lock.querySelector('[data-lock-btn]');
    const reqs = [...lock.querySelectorAll('.req')].sort((a, b) => a.textContent.localeCompare(b.textContent));
    const winner = lock.querySelector('.req.winner');
    const reset = () => { reqs.forEach(r => lane.appendChild(r)); slot.classList.add('lock-open'); winner.classList.remove('winner-on'); };
    reset();
    btn.hidden = false;
    let busy = false;
    btn.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      const play = () => {
        lock.classList.add('racing');
        setTimeout(() => {
          lock.classList.remove('racing');
          flip(reqs, () => {
            slot.appendChild(winner);
            reqs.filter(r => r !== winner).forEach(r => queue.appendChild(r));
          });
          slot.classList.remove('lock-open');
          btn.textContent = 'Replay';
          btn.classList.add('done');
          busy = false;
        }, motion() ? 650 : 0);
      };
      if (btn.classList.contains('done')) { flip(reqs, reset, { duration: 450, stagger: 30 }); setTimeout(play, motion() ? 550 : 0); }
      else play();
    });
  }

  /* ---------- Agent replay ---------- */
  const agent = journey.querySelector('[data-agent]');
  const resolvedBanner = journey.querySelector('[data-resolved]');
  if (agent) {
    const stage = journey.querySelector('.orbit-stage');
    const list = agent.querySelector('[data-evidence-list]');
    const items = [...list.querySelectorAll('[data-evidence]')];
    const status = agent.querySelector('[data-pull-status]');
    const result = agent.querySelector('[data-recommendation]');
    const buttons = [...agent.querySelectorAll('[data-pull]')];
    const runAll = agent.querySelector('[data-pull-all]');
    const pulled = new Set();
    result.inert = true;
    agent.querySelector('[data-pull-row]').hidden = false;
    items.forEach(li => { li.hidden = true; });
    const empty = agent.querySelector('[data-evidence-empty]');
    if (empty) empty.hidden = false;
    status.textContent = `0 of ${items.length} sources retrieved`;

    const rerank = () => {
      const shown = items.filter(li => !li.hidden);
      flip(shown, () => {
        shown.sort((a, b) => Number(b.dataset.score) - Number(a.dataset.score)).forEach((li, k) => {
          li.querySelector('.ev-rank').textContent = `[${k + 1}]`;
          list.appendChild(li);
        });
      }, { duration: 500, stagger: 0 });
    };
    const finish = () => {
      result.classList.add('ready');
      result.inert = false;
      resolved = true;
      journey.classList.add('resolved-state');
      resolvedBanner?.classList.add('lit');
      const last = hudHops.length - 1;
      currentIndex = -9; setCurrent(last);
    };
    const pull = (id) => {
      if (pulled.has(id)) return;
      pulled.add(id);
      const btn = buttons.find(b => b.dataset.pull === id);
      btn.setAttribute('aria-pressed', 'true'); btn.disabled = true;
      journey.querySelector(`[data-orbit="${id}"]`)?.classList.add('pulled');
      stage?.classList.add('thinking');
      setTimeout(() => stage?.classList.remove('thinking'), 700);
      const li = items.find(x => x.dataset.evidence === id);
      li.hidden = false;
      if (empty) empty.hidden = true;
      if (motion()) li.animate([{ opacity: 0, transform: 'translateY(-14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
      rerank();
      status.textContent = `${pulled.size} of ${items.length} sources retrieved`;
      if (pulled.size === items.length) { runAll.disabled = true; setTimeout(finish, motion() ? 500 : 0); }
    };
    buttons.forEach(b => b.addEventListener('click', () => pull(b.dataset.pull)));
    journey.querySelectorAll('[data-orbit]').forEach(card => card.addEventListener('click', () => pull(card.dataset.orbit)));
    runAll.addEventListener('click', () => {
      buttons.filter(b => !pulled.has(b.dataset.pull)).forEach((b, k) => setTimeout(() => pull(b.dataset.pull), motion() ? k * 420 : 0));
    });
  }

  /* ---------- Light up the full trace ---------- */
  const traceWindow = document.querySelector('[data-trace-window]');
  if (traceWindow && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { traceWindow.classList.add('is-lit'); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(traceWindow);
  } else traceWindow?.classList.add('is-lit');
})();

/* Real reels: autoplay muted when visible (motion allowed), pick between reels, optional sound. */
(() => {
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-reel-player]').forEach(player => {
    const video = player.querySelector('[data-reel-video]');
    const sound = player.querySelector('[data-reel-sound]');
    const thumbs = [...player.querySelectorAll('[data-reel]')];
    const title = player.querySelector('[data-reel-title]');
    const credit = player.querySelector('[data-reel-credit]');
    const date = player.querySelector('[data-reel-date]');
    const fullReel = player.querySelector('[data-reel-full]');
    let inView = false;
    const toggle = player.querySelector('[data-reel-toggle]');
    let userPaused = false;
    const syncControls = () => {
      video.controls = motionQuery.matches;
      sound.hidden = motionQuery.matches;
      toggle.hidden = motionQuery.matches;
      toggle.textContent = video.paused ? 'Play' : 'Pause';
    };
    syncControls();
    toggle.addEventListener('click', () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); } else { userPaused = true; video.pause(); }
    });
    video.addEventListener('play', () => { toggle.textContent = 'Pause'; });
    video.addEventListener('pause', () => { toggle.textContent = 'Play'; });
    const tryPlay = () => { if (!motionQuery.matches && inView && !userPaused) video.play().catch(() => { video.controls = true; }); };
    motionQuery.addEventListener('change', () => {
      syncControls();
      if (motionQuery.matches) video.pause();
      else tryPlay();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) { if (video.preload === 'none') video.preload = 'auto'; tryPlay(); } else video.pause();
      }, { threshold: 0.4 }).observe(video);
    }
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      sound.setAttribute('aria-pressed', String(!video.muted));
      sound.textContent = video.muted ? 'Sound off' : 'Sound on';
      if (!video.muted && !userPaused && inView) video.play().catch(() => {});
    });
    thumbs.forEach(btn => btn.addEventListener('click', () => {
      thumbs.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const id = btn.dataset.reel;
      video.poster = `./assets/reels/${id}.jpg`;
      video.src = `./assets/reels/${id}.mp4`;
      video.setAttribute('aria-label', `${btn.dataset.title} (preview, first 14 seconds)`);
      title.textContent = btn.dataset.title;
      credit.textContent = btn.dataset.credit;
      date.textContent = btn.dataset.date;
      fullReel.href = btn.dataset.fullVideo;
      title.lang = btn.dataset.lang || 'en';
      userPaused = false;
      tryPlay();
    }));
  });
})();


/* Hero "right now" ticker and belief flip cards. */
(() => {
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const ticker = document.querySelector('[data-now]');
  if (ticker) {
    const list = ticker.querySelector('.now-list');
    const lines = [...list.children];
    let i = 0;
    let timer;
    const syncTicker = () => {
      clearInterval(timer);
      if (motionQuery.matches) return;
      timer = setInterval(() => {
        lines[i].setAttribute('aria-hidden', 'true');
        i = (i + 1) % lines.length;
        lines[i].removeAttribute('aria-hidden');
        list.style.transform = `translateY(${-i * 1.5}em)`;
      }, 2800);
    };
    syncTicker();
    motionQuery.addEventListener('change', syncTicker);
  }
  document.querySelectorAll('.belief-card').forEach(card => {
    card.setAttribute('aria-expanded', 'false');
    card.disabled = false;
    card.addEventListener('click', () => {
      const open = card.getAttribute('aria-expanded') !== 'true';
      card.setAttribute('aria-expanded', String(open));
    });
  });
})();

/* Email links: also copy the address and show it, because some browsers have no mail app set up. */
(() => {
  const toast = document.createElement('div');
  toast.className = 'email-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let timer;
  const show = (text) => {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 4200);
  };
  document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', () => {
      const address = link.getAttribute('href').slice(7);
      const done = () => show(`Email copied: ${address}`);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(address).then(done, () => show(`My email: ${address}`));
      else show(`My email: ${address}`);
    });
  });
})();

/* Open the collapsed career trace when something links into it, and pick a reel from a shortcut. */
(() => {
  const details = document.querySelector('[data-trace-details]');
  const openFor = (hash) => {
    if (!details || !hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target && (target === details.parentElement || details.contains(target))) details.open = true;
  };
  document.addEventListener('click', (ev) => {
    const link = ev.target.closest?.('a[href^="#"]');
    if (!link) return;
    openFor(link.getAttribute('href'));
    const reel = link.dataset.reelSelect;
    if (reel) document.querySelector(`[data-reel="${reel}"]`)?.click();
  });
  addEventListener('hashchange', () => openFor(location.hash));
  openFor(location.hash);
})();


/* Citations: [n] highlights the evidence ranked n. */
(() => {
  document.querySelectorAll('[data-cite]').forEach(btn => btn.addEventListener('click', (event) => {
    const n = `[${btn.dataset.cite}]`;
    const item = [...document.querySelectorAll('[data-evidence]')].find(li => !li.hidden && li.querySelector('.ev-rank')?.textContent === n);
    if (!item) return;
    event.preventDefault();
    document.querySelectorAll('.evidence-item.cited').forEach(li => li.classList.remove('cited'));
    item.classList.add('cited');
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(() => item.classList.remove('cited'), 2600);
  }));
})();

/* Alert replay yields immediately to user input or reduced motion. */
(() => {
  const initAlertReplay = (box) => {
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    const range = box.querySelector('[data-alert-range]');
    const count = box.querySelector('[data-alert-count]');
    box.querySelector('[data-alert-controls]').hidden = false;
    let frame = 0;
    let delay = 0;
    let played = motionQuery.matches;
    const set = (value) => {
      const p = value / 100;
      const alerts = Math.round(150 - 135 * p);
      box.style.setProperty('--p', p.toFixed(3));
      count.textContent = String(alerts);
      range.value = String(value);
      range.setAttribute('aria-valuetext', `${alerts} alerts a day${value >= 100 ? ', after the cleanup' : value <= 0 ? ', before the cleanup' : ''}`);
    };
    const cancel = () => {
      played = true;
      clearTimeout(delay);
      cancelAnimationFrame(frame);
      frame = 0;
    };
    range.addEventListener('pointerdown', cancel);
    range.addEventListener('keydown', cancel);
    range.addEventListener('input', () => { cancel(); set(Number(range.value)); });
    motionQuery.addEventListener('change', () => {
      if (motionQuery.matches) { cancel(); set(100); }
    });
    const play = () => {
      if (played || motionQuery.matches) return;
      played = true;
      delay = setTimeout(() => {
        const started = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, Math.max(0, (now - started) / 2200));
          set(Math.round(100 * (1 - Math.pow(1 - progress, 3))));
          frame = progress < 1 ? requestAnimationFrame(tick) : 0;
        };
        frame = requestAnimationFrame(tick);
      }, 600);
    };
    if (!motionQuery.matches) {
      set(0);
      const stop = box.closest('[data-stop]');
      if (stop) {
        const playIfActive = () => { if (stop.classList.contains('is-active')) play(); };
        new MutationObserver(playIfActive).observe(stop, { attributes: true, attributeFilter: ['class'] });
        playIfActive();
      }
    }
  };
  const box = document.querySelector('[data-alerts]');
  if (box) initAlertReplay(box);
  const stage = document.querySelector('.orbit-stage');
  if (stage && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => stage.classList.toggle('in-view', e.isIntersecting)).observe(stage);
  }
})();
