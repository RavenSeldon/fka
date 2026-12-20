// Local preview with HTTP byte ranges for media seeking.
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname } from 'node:path';
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};
createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : new URL(req.url, 'http://localhost').pathname.slice(1);
  if (
    !/^(?:index\.html|ASSET-LEDGER\.md|(?:assets|css|js)\/[a-zA-Z\d_./-]+)$/.test(file) ||
    file.includes('..')
  )
    return res.writeHead(404).end();
  const stat = statSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile()) return res.writeHead(404).end();
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
  if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size }).end();
  if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
  res.writeHead(range ? 206 : 200, {
    'Accept-Ranges': 'bytes',
    'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8',
    'Content-Length': end - start + 1,
  });
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file, { start, end });
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}).listen(5129, '127.0.0.1', () => console.log('http://127.0.0.1:5129'));
