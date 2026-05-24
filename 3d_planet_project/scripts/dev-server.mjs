import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve('.');
const requestedPort = Number.parseInt(process.env.PORT ?? '5173', 10);

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.wasm', 'application/wasm']
]);

function getSafeFilePath(urlPath) {
  const decodedPath = decodeURIComponent(urlPath.split('?')[0]);
  const normalizedPath = normalize(decodedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = join(root, normalizedPath === '/' ? 'index.html' : normalizedPath);

  if (!filePath.startsWith(root)) {
    return null;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    return join(filePath, 'index.html');
  }

  return filePath;
}

function makeServer() {
  return createServer((request, response) => {
    const filePath = getSafeFilePath(request.url ?? '/');

    if (!filePath || !existsSync(filePath)) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const contentType = mimeTypes.get(extname(filePath)) ?? 'application/octet-stream';
    response.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store'
    });
    createReadStream(filePath).pipe(response);
  });
}

function listenOnAvailablePort(port) {
  const server = makeServer();

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && port < requestedPort + 20) {
      listenOnAvailablePort(port + 1);
      return;
    }

    console.error(error);
    process.exit(1);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Procedural Earth Viewer is running at http://127.0.0.1:${port}`);
  });
}

listenOnAvailablePort(requestedPort);
