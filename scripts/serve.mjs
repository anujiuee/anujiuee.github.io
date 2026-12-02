import { createServer } from 'node:http';
import { stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/journey.js', ['journey.js', 'text/javascript; charset=utf-8']],
  ['/journey.css', ['journey.css', 'text/css; charset=utf-8']],
  ['/assets/favicon.svg', ['assets/favicon.svg', 'image/svg+xml']],
  ['/assets/anuj-arora-resume.pdf', ['assets/anuj-arora-resume.pdf', 'application/pdf']],
  ['/assets/social-preview.png', ['assets/social-preview.png', 'image/png']],
  ['/assets/anuj-hiking.jpg', ['assets/anuj-hiking.jpg', 'image/jpeg']],
  ['/assets/anuj-portrait.jpg', ['assets/anuj-portrait.jpg', 'image/jpeg']],
  ['/assets/reels/robot-dogs.mp4', ['assets/reels/robot-dogs.mp4', 'video/mp4']],
  ['/assets/reels/robot-dogs-full.mp4', ['assets/reels/robot-dogs-full.mp4', 'video/mp4']],
  ['/assets/reels/robot-dogs.jpg', ['assets/reels/robot-dogs.jpg', 'image/jpeg']],
  ['/assets/reels/drug-design.mp4', ['assets/reels/drug-design.mp4', 'video/mp4']],
  ['/assets/reels/drug-design-full.mp4', ['assets/reels/drug-design-full.mp4', 'video/mp4']],
  ['/assets/reels/drug-design.jpg', ['assets/reels/drug-design.jpg', 'image/jpeg']],
  ['/assets/reels/claude-finance.mp4', ['assets/reels/claude-finance.mp4', 'video/mp4']],
  ['/assets/reels/claude-finance-full.mp4', ['assets/reels/claude-finance-full.mp4', 'video/mp4']],
  ['/assets/reels/claude-finance.jpg', ['assets/reels/claude-finance.jpg', 'image/jpeg']],
  ['/assets/reels/delhi-aqi.mp4', ['assets/reels/delhi-aqi.mp4', 'video/mp4']],
  ['/assets/reels/delhi-aqi-full.mp4', ['assets/reels/delhi-aqi-full.mp4', 'video/mp4']],
  ['/assets/reels/delhi-aqi.jpg', ['assets/reels/delhi-aqi.jpg', 'image/jpeg']],
  ['/assets/reels/news-2026-12-02.mp4', ['assets/reels/news-2026-12-02.mp4', 'video/mp4']],
  ['/assets/reels/news-2026-12-02-full.mp4', ['assets/reels/news-2026-12-02-full.mp4', 'video/mp4']],
  ['/assets/reels/news-2026-12-02.jpg', ['assets/reels/news-2026-12-02.jpg', 'image/jpeg']],
  ['/assets/reels/news-2026-11-29.mp4', ['assets/reels/news-2026-11-29.mp4', 'video/mp4']],
  ['/assets/reels/news-2026-11-29-full.mp4', ['assets/reels/news-2026-11-29-full.mp4', 'video/mp4']],
  ['/assets/reels/news-2026-11-29.jpg', ['assets/reels/news-2026-11-29.jpg', 'image/jpeg']],

  ['/assets/logos/iit-roorkee.webp', ['assets/logos/iit-roorkee.webp', 'image/webp']],
  ['/assets/logos/target.png', ['assets/logos/target.png', 'image/png']],
  ['/assets/logos/paytm-money.svg', ['assets/logos/paytm-money.svg', 'image/svg+xml']],
  ['/assets/logos/curefit.png', ['assets/logos/curefit.png', 'image/png']],
  ['/assets/logos/wayfair.png', ['assets/logos/wayfair.png', 'image/png']],
  ['/assets/project-icons/tech-for-everyday.jpg', ['assets/project-icons/tech-for-everyday.jpg', 'image/jpeg']],
  ['/assets/project-icons/news-for-everyday.jpg', ['assets/project-icons/news-for-everyday.jpg', 'image/jpeg']],
]);

// Native video players request byte ranges for seeking without loading the full reel.
function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) return null;
  return { start, end };
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'HEAD'].includes(request.method ?? '')) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }
  let pathname;
  try { pathname = new URL(request.url ?? '/', 'http://localhost').pathname; }
  catch { response.writeHead(400).end('Invalid request'); return; }
  const asset = assets.get(pathname);
  if (!asset) { response.writeHead(404).end('Not found'); return; }
  try {
    const path = `${root}${asset[0]}`;
    const { size } = await stat(path);
    const headers = { 'Content-Type': asset[1], 'Content-Length': size, 'Accept-Ranges': 'bytes' };
    let range;
    if (request.headers.range && request.method === 'GET') {
      range = byteRange(request.headers.range, size);
      if (!range) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
      headers['Content-Length'] = range.end - range.start + 1;
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') { response.end(); return; }
    const stream = createReadStream(path, range);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch { response.writeHead(404).end('Not found'); }
});

server.listen(4173, '127.0.0.1', () => console.log('Local: http://127.0.0.1:4173'));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
