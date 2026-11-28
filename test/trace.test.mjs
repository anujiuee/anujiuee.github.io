import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { career, questions, journeyStops, agentReplay, sideProjects, brandMarks } from '../src/content.mjs';
import { monthIndex, spanPosition } from '../src/trace.mjs';

const now = new Date('2026-11-28T00:00:00Z');

test('career spans share an axis and current employment reaches its end', () => {
  const positions = career.map(item => spanPosition(item.start, item.end, now));
  assert.equal(positions[0].left, 0);
  const current = positions.at(-1);
  assert.ok(Math.abs(current.left + current.width - 100) < 0.0001);
  for (let index = 1; index < positions.length; index++) {
    assert.ok(positions[index].left > positions[index - 1].left);
    assert.ok(positions[index].width > 0);
  }
});

test('calendar calculations use months and handle year boundaries', () => {
  assert.equal(monthIndex('2021-01') - monthIndex('2020-12'), 1);
  const { width } = spanPosition('2020-12', '2021-01', now);
  assert.ok(Math.abs(width - 100 / 125) < 0.0001);
});

test('invalid months and reversed ranges are rejected', () => {
  for (const value of ['2024-00', '2024-13', '2024-1', 'invalid']) {
    assert.throws(() => monthIndex(value), TypeError);
  }
  assert.throws(() => spanPosition('2024-02', '2021-01', now), RangeError);
});

test('all curated answers and local fragment links resolve in the built document', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'document IDs must be unique');
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor ${match[1]}`);
  for (const question of questions) {
    assert.ok(ids.includes(`question-${question.id}`));
    assert.ok(ids.includes(question.source));
    assert.ok(html.includes(question.answer.replaceAll('&', '&amp;')));
  }
});

test('journey stops tell each role with its results, and the trace keeps every project', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const ids = new Set();
  for (const job of career) {
    const stop = html.split(`id="${job.id}" data-chapter`)[1].split('</article>')[0];
    assert.ok(stop.includes(job.summary.replaceAll('&', '&amp;')));
    assert.match(stop, /class="work-details"/);
    for (const metric of journeyStops[job.id].metrics) assert.ok(stop.includes(`data-to="${metric.to}"`), `${job.id} metric ${metric.to}`);
    for (const project of job.projects) {
      assert.ok(!ids.has(project.id));
      ids.add(project.id);
      assert.ok(html.includes(`id="span-${project.id}"`));
      assert.ok(html.includes(project.result.replaceAll('&', '&amp;').replaceAll('<', '&lt;')));
      assert.ok(project.detail.length > 50);
      assert.equal('start' in project, false, 'project dates are not supplied by the resume');
    }
  }
  assert.doesNotMatch(html, /drive\.google\.com|csnzoo|claude\.ai/);
  assert.match(html, /\.\/assets\/anuj-arora-resume\.pdf/);
  assert.match(html, /get_experience\(&quot;AI&quot;\)/);
  assert.match(html, /Pre-written answers/);
  assert.doesNotMatch(html, /No live agent or tool calls|storytelling metaphor|as reported in my resume|Conversion \+~/);
  assert.match(html, /github\.com\/anujiuee/);
});

test('agent replay is labelled illustrative and lists every source with evidence', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const agent = html.split('id="case-study"')[1];
  assert.match(agent, /illustrative replay/);
  for (const source of agentReplay.sources) {
    assert.ok(agent.includes(`data-pull="${source.id}"`));
    assert.ok(agent.includes(`data-evidence="${source.id}"`));
  }
  assert.match(agent, /40% less triage time/);
  for (const file of ['journey.js', 'journey.css']) {
    assert.deepEqual(await readFile(new URL(`../dist/${file}`, import.meta.url)), await readFile(new URL(`../src/${file}`, import.meta.url)));
  }
});

test('resume download preserves the provided source PDF byte-for-byte', async () => {
  const source = await readFile(new URL('../src/assets/anuj-arora-resume.pdf', import.meta.url));
  const download = await readFile(new URL('../dist/assets/anuj-arora-resume.pdf', import.meta.url));
  assert.deepEqual(download, source);
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const version = createHash('sha256').update(source).digest('hex').slice(0, 12);
  const links = [...html.matchAll(/href="(\.\/assets\/anuj-arora-resume\.pdf[^\"]*)"/g)];
  assert.ok(links.length >= 2);
  for (const [, href] of links) assert.equal(new URL(href, 'https://anujiuee.github.io').searchParams.get('v'), version);
});

test('personal projects link to their repositories and keep the cost claim framed as a goal', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  for (const project of sideProjects.items) {
    assert.ok(html.includes(`id="project-${project.id}"`));
    assert.ok(html.includes(`href="${project.url}"`));
  }
  assert.match(html, /GOAL · 2 REELS &lt; \$1/);
  assert.match(html, /benchmark is still in progress/);
});

test('alert illustration has 150 cells with 15 actionable cells and native citation links resolve', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const field = html.split('<div class="alert-field"')[1].split('</div>')[0];
  assert.equal([...field.matchAll(/<i class=/g)].length, 150);
  assert.equal([...field.matchAll(/class="keep"/g)].length, 15);
  assert.match(html, /data-alert-controls hidden/);
  const rankedSources = [...agentReplay.sources].sort((a, b) => b.score - a.score);
  rankedSources.slice(0, 3).forEach((source, index) => {
    assert.ok(html.includes(`href="#evidence-${source.id}" data-cite="${index + 1}"`));
    assert.ok(html.includes(`id="evidence-${source.id}"`));
  });
});

test('all five official marks are local, included in the page and copied unchanged', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.equal(Object.keys(brandMarks).length, 5);
  for (const mark of Object.values(brandMarks)) {
    const path = mark.src.slice(2);
    assert.match(path, /^assets\/logos\/[a-z-]+\.(png|webp|svg)$/);
    assert.ok(html.includes(`src="${mark.src}"`), mark.name);
    assert.deepEqual(await readFile(new URL(`../src/${path}`, import.meta.url)), await readFile(new URL(`../dist/${path}`, import.meta.url)));
    assert.ok(mark.source.startsWith('https://'));
  }
  for (const job of career) {
    const stop = html.split(`id="${job.id}" data-chapter`)[1].split('</article>')[0];
    assert.ok(stop.includes(`src="${brandMarks[job.id].src}"`));
  }
});

test('project icons ship locally without YouTube or Instagram links', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const projects = sideProjects.items.filter(project => project.icon);
  assert.equal(projects.length, sideProjects.items.length);
  for (const project of projects) {
    const path = project.icon.src.slice(2);
    assert.match(path, /^assets\/project-icons\/[a-z-]+\.jpg$/);
    assert.ok(html.includes(`src="${project.icon.src}"`));
    assert.ok(!html.includes(`href="${project.icon.source}"`));
    assert.deepEqual(await readFile(new URL(`../src/${path}`, import.meta.url)), await readFile(new URL(`../dist/${path}`, import.meta.url)));
  }
  assert.doesNotMatch(html, /href="https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|instagram\.com)\//);
  assert.match(html, /<span class="project-profile" aria-hidden="true">/);
});

test('full reels stay local and the site uses the supported career and retrieval wording', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  for (const reel of sideProjects.items.flatMap(project => project.reels || [])) {
    assert.equal(reel.fullVideo, `./assets/reels/${reel.id}-full.mp4`);
    assert.ok(html.includes(`data-full-video="${reel.fullVideo}"`));
    const full = await stat(new URL(`../dist/${reel.fullVideo.slice(2)}`, import.meta.url));
    assert.ok(full.size > 0);
  }
  const navigation = html.split('aria-label="Explore my career by company"')[1].split('</nav>')[0];
  for (const job of career) assert.ok(navigation.includes(`href="#${job.id}"`));
  assert.match(navigation, /Fintech/);
  assert.match(navigation, /Fitness/);
  assert.doesNotMatch(html, /The glowing cube is me|Every company gave me one skill|Watch them add up|Built along the way/);
  assert.match(html, /RAG, semantic retrieval/);
  assert.doesNotMatch(html, /hybrid retrieval|trail asks for the same things a production system/i);
  assert.ok((await readFile(new URL('../dist/assets/logos/iit-roorkee.webp', import.meta.url))).length < 15_000);
  assert.match(html, /brand-mark paytm-mark/);
});
