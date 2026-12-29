// Dev-сервер на Bun (без Vite): HTML-entrypoint + пересборка при изменениях.
// HMR выключен явно: в bun 1.5.0 HMR-трансформация теряет импорты *.module.css
// (import_AppBar_module is not defined), поэтому обновления приходят перезагрузкой страницы.
//
// /api/v1/* проксируется на живой бэкенд админки, чтобы страница и API были
// same-origin: cookie сессии (Secure, SameSite=Strict) корректно ставятся на
// localhost, а CORS не нужен. В проде эту роль выполняет Caddy (/admin/ → API).
import index from './index.html';

const API_UPSTREAM = 'https://fropti.org/admin/api/v1';

async function proxyApi(request) {
  const url = new URL(request.url);
  const upstream = API_UPSTREAM + url.pathname.slice('/api/v1'.length) + url.search;
  const headers = new Headers(request.headers);
  headers.delete('host');
  try {
    return await fetch(upstream, {
      method: request.method,
      headers,
      body: request.body,
      redirect: 'manual',
    });
  } catch {
    return Response.json({ error: { code: 'upstream_unreachable', message: 'Бэкенд недоступен' } }, { status: 502 });
  }
}

Bun.serve({
  port: 3000,
  routes: {
    '/': index,
    '/api/v1/*': proxyApi,
  },
  development: { hmr: false },
});

console.log('fropti admin (React) → http://localhost:3000, API → ' + API_UPSTREAM);
