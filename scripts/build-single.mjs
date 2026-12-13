import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// Собирает автономный expense-tracker.html: JS — IIFE-бандл без CSS-импортов,
// CSS — уже обработанный Tailwind файл из dist (важно: esbuild сам Tailwind не прогоняет).

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const assetsDir = join(distDir, 'assets');

if (!existsSync(distDir)) {
  console.error('Нет папки dist — сначала выполните `pnpm build`.');
  process.exit(1);
}

const cssFile = readdirSync(assetsDir).find((name) => name.endsWith('.css'));
if (!cssFile) {
  console.error('В dist/assets нет CSS — сначала выполните `pnpm build`.');
  process.exit(1);
}

const css = readFileSync(join(assetsDir, cssFile), 'utf8');
const tmpJs = join(root, '.single-build.js');

await build({
  entryPoints: [join(root, 'src/main.jsx')],
  bundle: true,
  minify: true,
  format: 'iife',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.css': 'empty' },
  outfile: tmpJs,
  logLevel: 'warning',
});

const js = readFileSync(tmpJs, 'utf8').replace(/<\/script/gi, '<\\/script');
unlinkSync(tmpJs);

const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Трекер расходов</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>
`;

writeFileSync(join(root, 'expense-tracker.html'), html);
console.log(
  `expense-tracker.html: ${(html.length / 1024).toFixed(1)} КБ (CSS ${(css.length / 1024).toFixed(1)} КБ из ${cssFile})`,
);
