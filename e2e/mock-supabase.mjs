import { createServer } from 'node:http';

const user = {
  id: 'playwright-fixture-user',
  app_metadata: { provider: 'google', providers: ['google'] },
  user_metadata: { full_name: 'Playwright Fixture' },
  aud: 'authenticated',
  role: 'authenticated',
  email: 'playwright-fixture@example.test',
  created_at: '2026-01-01T00:00:00.000Z',
};

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  if (pathname === '/health') {
    response.writeHead(200).end('ok');
    return;
  }

  if (pathname === '/auth/v1/user' && request.method === 'GET') {
    if (request.headers.authorization !== 'Bearer playwright-fixture-token') {
      response.writeHead(401, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ message: 'Unauthorized' }));
      return;
    }

    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(user));
    return;
  }

  if (pathname === '/auth/v1/logout' && request.method === 'POST') {
    response.writeHead(204).end();
    return;
  }

  response.writeHead(404, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(54322, '127.0.0.1');
