// Dev-сервер на Bun (без Vite): HTML-entrypoint + пересборка при изменениях.
// HMR выключен явно: в bun 1.5.0 HMR-трансформация теряет импорты *.module.css
// (import_AppBar_module is not defined), поэтому обновления приходят перезагрузкой страницы.
import index from './index.html';

Bun.serve({
  port: 3000,
  routes: { '/': index },
  development: { hmr: false },
});

console.log('fropti admin (React) → http://localhost:3000');
