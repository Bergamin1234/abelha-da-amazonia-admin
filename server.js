/**
 * Servidor Local HTTP — Painel Administrativo Abelha da Amazônia
 * Roda na porta 3001 por padrão (para operar em paralelo com a loja na porta 3000)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

const server = http.createServer((req, res) => {
  let cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);

  if (cleanUrl === '/' || cleanUrl === '/painel') cleanUrl = '/index.html';
  else if (cleanUrl === '/login' || cleanUrl === '/entrar') cleanUrl = '/login.html';

  const safePath = path.normalize(cleanUrl).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      if (!path.extname(filePath) && fs.existsSync(filePath + '.html')) {
        filePath += '.html';
      } else {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 - Página não encontrada</h1><p><a href="/">Voltar ao Painel</a></p>');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`\n=============================================================`);
  console.log(`🔒 Painel Administrativo — Abelha da Amazônia`);
  console.log(`=============================================================`);
  console.log(`  📊 Painel:  http://localhost:${PORT}`);
  console.log(`  🔑 Login:   http://localhost:${PORT}/login.html`);
  console.log(`=============================================================\n`);
});
