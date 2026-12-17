// Build a portable copy for quick UI checks on machines without a dev server.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (path) =>
  readFileSync('dist/' + path.replace(/^\.\//, ''), 'utf8');
const page = read('index.html')
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, path) => '<script type="module">' + read(path) + '</script>',
  )
  .replace(
    /<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/,
    (_, path) => '<style>' + read(path) + '</style>',
  );
writeFileSync('dist/wordometer.html', page);
