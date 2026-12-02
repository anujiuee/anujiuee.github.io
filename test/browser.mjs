import assert from 'node:assert/strict';
import { mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Accept an installed Playwright module path so the site itself stays dependency-free.
const { chromium } = await import(process.argv[2] ?? 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
await mkdir(`${root}tmp/screenshots`, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] ?? chromium.executablePath() });
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  page.on('pageerror', error => errors.push(error.message));
  const fullVideoRequests = [];
  page.on('request', request => { if (request.url().endsWith('-full.mp4')) fullVideoRequests.push(request.url()); });
  await page.goto('http://127.0.0.1:4173/');
  await page.screenshot({ path: `${root}tmp/screenshots/first-screen.png` });
  await page.screenshot({ path: `${root}tmp/screenshots/desktop.png`, fullPage: true });
  assert.equal(await page.locator('#trace-details').getAttribute('open'), null, 'full trace starts collapsed');
  await page.locator('nav a[href="#trace"]').click();
  assert.equal(await page.locator('#trace-details').getAttribute('open'), '');
  await page.evaluate(() => { document.getElementById('trace-details').open = true; });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    const sizes = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
    assert.ok(sizes.content <= sizes.viewport, `Horizontal overflow at ${width}: ${sizes.content}`);
    for (const chapter of ['target', 'paytm', 'curefit', 'wayfair']) {
      assert.ok(await page.locator(`#${chapter} .chapter-summary`).isVisible());
    }
    if (width === 390) {
      assert.ok(await page.locator('.mobile-dates').first().isVisible());
      assert.ok(!await page.locator('.trace-row .span-track').first().isVisible());
      await page.screenshot({ path: `${root}tmp/screenshots/mobile.png`, fullPage: true });
    }
  }
  await page.locator('.career-route a[href="#wayfair"]').hover();
  assert.equal(await page.locator('.career-stop.is-preview').getAttribute('href'), '#wayfair');
  await page.locator('.career-route a[href="#paytm"]').focus();
  assert.equal(await page.locator('.career-stop.is-preview').getAttribute('href'), '#paytm');
  await page.setViewportSize({ width: 900, height: 1000 });
  await page.waitForTimeout(200);
  const routeGeometry = await page.locator('[data-career-route]').evaluate(route => {
    const track = route.querySelector('[data-route-line]');
    const packet = route.querySelector('[data-route-packet]');
    return { width: track.clientWidth, transform: packet.style.transform };
  });
  assert.ok(routeGeometry.transform.includes(`${routeGeometry.width / 2}px`), 'packet follows its selected stop after resizing');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/#paytm');
  await page.getByRole('link', { name: 'Explore my journey' }).click();
  await page.waitForURL('**/#journey');
  await page.locator('[data-send]').click();
  for (const selector of ['[data-start]', '#target', '#paytm', '#curefit', '#wayfair']) {
    const logo = page.locator(`${selector} .brand-mark img`).first();
    await logo.scrollIntoViewIfNeeded();
    await logo.evaluate(image => image.decode());
    assert.ok(await logo.evaluate(image => image.naturalWidth > 0));
  }
  await page.locator('#curefit [data-lock-btn]').click();
  await page.waitForFunction(() => document.querySelector('[data-lock-slot] .winner') && document.querySelectorAll('[data-lock-queue] .req').length === 4);
  await page.locator('[data-pull="code"]').click();
  assert.ok(await page.locator('[data-evidence="code"]').isVisible());
  await page.locator('[data-pull-all]').click();
  await page.waitForSelector('[data-recommendation].ready');
  assert.ok(await page.locator('[data-resolved].lit').isVisible());
  assert.equal(await page.locator('[data-recommendation]').evaluate(el => el.inert), false);
  await page.locator('[data-cite="2"]').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'evidence-history');
  assert.ok(await page.locator('#evidence-history').evaluate(el => el.classList.contains('cited')));
  await page.locator('[data-reel-select="robot-dogs"]').click();
  for (const project of ['reelstudio', 'newsstudio']) {
    const icon = page.locator(`#project-${project} .project-profile img`);
    await icon.scrollIntoViewIfNeeded();
    await icon.evaluate(image => image.decode());
    assert.ok(await icon.evaluate(image => image.naturalWidth > 0));
  }
  await page.locator('[data-reel-select="robot-dogs"]').click();
  const techReels = page.locator('#project-reelstudio [data-reel-player]');
  assert.equal(await techReels.locator('[data-reel][aria-pressed="true"]').getAttribute('data-reel'), 'robot-dogs');
  assert.match(await techReels.locator('[data-reel-full]').getAttribute('href'), /robot-dogs-full\.mp4$/);
  await page.waitForFunction(() => !document.querySelector('#project-reelstudio [data-reel-video]').paused);
  await techReels.locator('[data-reel-toggle]').click();
  assert.equal(await techReels.locator('[data-reel-video]').evaluate(el => el.paused), true);
  await techReels.locator('[data-reel-sound]').click();
  assert.equal(await techReels.locator('[data-reel-video]').evaluate(el => el.paused), true, 'unmuting preserves an explicit pause');
  await page.locator('[data-reel-select="delhi-aqi"]').click();
  assert.equal(await techReels.locator('[data-reel][aria-pressed="true"]').getAttribute('data-reel'), 'delhi-aqi');
  assert.equal(await techReels.locator('[data-reel-title]').getAttribute('lang'), 'hi');
  assert.match(await techReels.locator('[data-reel-full]').getAttribute('href'), /delhi-aqi-full\.mp4$/);
  assert.equal(await page.locator('#projects a[href*="instagram.com"], #projects a[href*="youtube.com"], #projects a[href*="youtu.be"]').count(), 0);
  assert.match(await techReels.locator('[data-reel-video]').getAttribute('src'), /delhi-aqi\.mp4$/);
  assert.equal(fullVideoRequests.length, 0, 'full reels must load only when requested');
  const [fullReel] = await Promise.all([
    context.waitForEvent('page'),
    techReels.locator('[data-reel-full]').click(),
  ]);
  await fullReel.waitForLoadState('domcontentloaded');
  await fullReel.waitForFunction(() => document.querySelector('video')?.duration > 14);
  await fullReel.locator('video').evaluate(video => { video.pause(); video.currentTime = 20; });
  await fullReel.waitForFunction(() => document.querySelector('video').currentTime >= 20 && !document.querySelector('video').seeking);
  await fullReel.close();

  const fullRequestsBeforeNews = fullVideoRequests.length;
  const newsReels = page.locator('#project-newsstudio [data-reel-player]');
  const newsVideo = newsReels.locator('[data-reel-video]');
  assert.equal(await newsReels.locator('[data-reel-date]').textContent(), 'Dec 2, 2026');
  assert.match(await newsReels.locator('[data-reel-full]').getAttribute('href'), /news-2026-12-02-full\.mp4$/);
  const earlierNews = newsReels.getByRole('button', { name: 'आज की टॉप 10 खबरें' });
  await earlierNews.focus();
  await page.keyboard.press('Enter');
  assert.equal(await earlierNews.getAttribute('aria-pressed'), 'true');
  assert.equal(await newsReels.locator('[data-reel-date]').textContent(), 'Nov 29, 2026');
  assert.equal(await newsReels.locator('[data-reel-title]').getAttribute('lang'), 'hi');
  assert.match(await newsReels.locator('[data-reel-full]').getAttribute('href'), /news-2026-11-29-full\.mp4$/);
  assert.match(await newsVideo.getAttribute('src'), /news-2026-11-29\.mp4$/);
  await page.waitForFunction(() => {
    const video = document.querySelector('#project-newsstudio [data-reel-video]');
    return video.currentSrc.endsWith('news-2026-11-29.mp4') && video.videoWidth === 540 && video.videoHeight === 960;
  });
  assert.equal(await newsVideo.evaluate(el => getComputedStyle(el).objectFit), 'contain');
  assert.equal(await techReels.locator('[data-reel][aria-pressed="true"]').getAttribute('data-reel'), 'delhi-aqi');
  assert.equal(fullVideoRequests.length, fullRequestsBeforeNews, 'switching the news reel picker only requests previews');
  await page.locator('.decisions > summary').click();
  assert.ok(await page.getByText('How I measured the 40%', { exact: true }).isVisible());
  await page.locator('.decisions > summary').click();
  const belief = page.locator('.belief-card').first();
  await belief.hover();
  assert.equal(await belief.getAttribute('aria-expanded'), 'false');
  await belief.click();
  assert.equal(await belief.getAttribute('aria-expanded'), 'true');
  if (await page.locator('#trace-details').getAttribute('open') === null) await page.locator('#trace-details > summary').click();
  const project = page.locator('#span-wayfair-ai');
  await project.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert.ok(await project.locator('.project-result').isVisible());
  assert.match(await project.locator('.project-result').innerText(), /40%/);
  await page.locator('a.trace-row[href="#target"]').click();
  await page.waitForURL('**/#target');
  const work = page.locator('#target summary');
  await work.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#target details').getAttribute('open'), '');
  await page.locator('#question-ai summary').click();
  assert.match(await page.locator('#question-ai code').innerText(), /get_experience\("AI"\)/);
  await page.locator('#question-ai .answer a').click();
  await page.waitForURL('**/#case-study');
  await page.locator('[data-copy-email]').click();
  await page.waitForFunction(() => document.querySelector('[data-copy-email]').textContent === 'Email copied');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'anujkunalarora@gmail.com');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('Denied')) } }));
  await page.locator('[data-copy-email]').click();
  await page.waitForFunction(() => document.querySelector('[data-copy-email]').textContent === 'Use the email link');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('motion'));
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  assert.equal(await techReels.locator('[data-reel-video]').evaluate(el => el.controls && el.paused), true);
  for (const path of ['/', '/styles.css', '/app.js', '/journey.js', '/journey.css', '/assets/favicon.svg', '/assets/anuj-arora-resume.pdf', '/assets/reels/delhi-aqi.mp4', '/assets/logos/iit-roorkee.webp', '/assets/logos/target.png', '/assets/logos/paytm-money.svg', '/assets/logos/curefit.png', '/assets/logos/wayfair.png']) {
    assert.equal((await context.request.get(`http://127.0.0.1:4173${path}`)).status(), 200, path);
  }
  assert.match((await context.request.get('http://127.0.0.1:4173/assets/anuj-arora-resume.pdf')).headers()['content-type'], /application\/pdf/);
  for (const name of ['tech-for-everyday', 'news-for-everyday']) {
    const response = await context.request.get(`http://127.0.0.1:4173/assets/project-icons/${name}.jpg`);
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /image\/jpeg/);
  }
  assert.equal((await context.request.get('http://127.0.0.1:4173/.git/config')).status(), 404);
  for (const id of ['drug-design', 'robot-dogs', 'delhi-aqi', 'claude-finance', 'news-2026-12-02', 'news-2026-11-29']) {
    const url = `http://127.0.0.1:4173/assets/reels/${id}-full.mp4`;
    const head = await context.request.head(url);
    assert.equal(head.status(), 200);
    assert.match(head.headers()['content-type'], /video\/mp4/);
    const size = Number(head.headers()['content-length']);
    for (const [range, length] of [['bytes=0-99', 100], ['bytes=-100', 100], [`bytes=${size - 10}-`, 10]]) {
      const response = await context.request.get(url, { headers: { Range: range } });
      assert.equal(response.status(), 206);
      assert.equal((await response.body()).length, length);
      assert.match(response.headers()['content-range'], /^bytes \d+-\d+\/\d+$/);
    }
    for (const range of [`bytes=${size}-`, 'bytes=20-10', 'bytes=-0', 'bytes=nope']) {
      const response = await context.request.get(url, { headers: { Range: range } });
      assert.equal(response.status(), 416);
      assert.equal(response.headers()['content-range'], `bytes */${size}`);
    }
  }
  assert.equal((await context.request.post('http://127.0.0.1:4173/')).status(), 405);
  const noJs = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 390, height: 850 } });
  const staticPage = await noJs.newPage();
  await staticPage.goto('http://127.0.0.1:4173/#ask');
  await staticPage.locator('#question-ai summary').click();
  assert.ok(await staticPage.locator('#question-ai .answer').isVisible());
  assert.ok(await staticPage.getByRole('link', { name: 'Download resume PDF' }).isVisible());
  assert.ok(!await staticPage.locator('[data-copy-email]').isVisible());
  assert.ok(!await staticPage.locator('[data-alert-range]').isVisible());
  await staticPage.locator('.career-route a[href="#journey-start"]').click();
  await staticPage.waitForURL('**/#journey-start');
  const staticBelief = staticPage.locator('.belief-card').first();
  assert.equal(await staticBelief.isDisabled(), true);
  assert.equal(await staticBelief.locator('.belief-back').evaluate(el => getComputedStyle(el).transform), 'none');
  await staticPage.locator('[data-cite="2"]').click();
  await staticPage.waitForURL('**/#evidence-history');
  const localPage = await context.newPage();
  await localPage.goto(new URL('../dist/index.html', import.meta.url).href);
  await localPage.locator('#question-ai summary').click();
  assert.ok(await localPage.locator('#question-ai .answer').isVisible());
  assert.ok(await localPage.locator('[data-copy-email]').isVisible());

  const sliderPage = await context.newPage();
  sliderPage.setDefaultTimeout(10_000);
  sliderPage.on('pageerror', error => errors.push(error.message));
  await sliderPage.goto('http://127.0.0.1:4173/#wayfair');
  await sliderPage.waitForFunction(() => document.querySelector('#wayfair').classList.contains('is-active'));
  const slider = sliderPage.locator('[data-alert-range]');
  await slider.focus();
  await sliderPage.keyboard.press('Home');
  await sliderPage.waitForTimeout(3000);
  assert.equal(await slider.inputValue(), '0', 'automatic replay must not overwrite keyboard input');
  assert.equal(await sliderPage.locator('[data-alert-count]').textContent(), '150');
  await sliderPage.keyboard.press('End');
  assert.equal(await sliderPage.locator('[data-alert-count]').textContent(), '15');
  await sliderPage.reload();
  await sliderPage.waitForFunction(() => document.querySelector('[data-alert-count]').textContent === '15', null, { timeout: 6000 });
  assert.equal(await slider.inputValue(), '100');
  await sliderPage.emulateMedia({ reducedMotion: 'reduce' });
  await sliderPage.waitForFunction(() => !document.documentElement.classList.contains('motion'));
  assert.equal(await slider.inputValue(), '100');
  const reducedPage = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  reducedPage.on('pageerror', error => errors.push(error.message));
  await reducedPage.goto('http://127.0.0.1:4173/');
  assert.equal(await reducedPage.locator('[data-alert-count]').textContent(), '15');
  assert.equal(await reducedPage.locator('[data-hud-status]').textContent(), 'Career overview');
  assert.ok(await reducedPage.locator('[data-reel-video]').evaluateAll(videos =>
    videos.length === 2 && videos.every(video => video.controls && video.paused)));
  assert.equal(await reducedPage.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), 0);
  assert.deepEqual(errors, []);

  let bytes = 0;
  for (const file of ['index.html', 'styles.css', 'app.js', 'journey.js', 'journey.css', 'assets/favicon.svg']) bytes += (await stat(`${root}dist/${file}`)).size;
  assert.ok(bytes < 500_000);
  console.log(`Browser checks passed: responsive widths, anchors, keyboard, answers, clipboard success/failure, reduced motion, no JavaScript, PDF, server boundaries. Initial assets: ${bytes} bytes.`);
} finally { await browser.close(); }
