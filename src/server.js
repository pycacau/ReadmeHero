const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8989;
const root = path.resolve(__dirname, '..');
const viewerDir = path.join(root, 'viewer');

function type(ext) {
  return {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png'
  }[ext] || 'text/plain';
}

const server = http.createServer((req, res) => {
  const url = req.url === '/' ? '/index.html' : req.url;
  const file = path.join(viewerDir, url);
  if (!fs.existsSync(file)) {
    res.statusCode = 404;
    return res.end('Not Found');
  }
  const ext = path.extname(file).toLowerCase();
  res.setHeader('Content-Type', type(ext));
  res.end(fs.readFileSync(file));
});

server.listen(port, () => {
  console.log(`http://localhost:${port}/`);
});