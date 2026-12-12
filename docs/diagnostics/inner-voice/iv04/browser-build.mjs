// Fallback for a native-module browser check when the full bundler runs out of memory.
// Run at repository root with Node 24. Keep every import and both original module workers.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {stripTypeScriptTypes} from 'node:module';

const dest = process.argv[2];
if (!dest || existsSync(dest)) throw new Error('Supply a new temporary directory.');
const files = ['src/main.ts'], seen = new Set(), styles = [];
function save(file, source) {
  const target = join(dest, file);
  mkdirSync(dirname(target), {recursive:true});
  writeFileSync(target, source);
}
function add(parent, specifier) {
  const file = join(dirname(parent), specifier);
  const extension = !existsSync(file) && existsSync(file + '.ts') ? '.ts' : '';
  files.push(file + extension);
  return specifier + extension;
}

while (files.length) {
  const file = files.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const raw = readFileSync(file, 'utf8');
  if (!file.endsWith('.ts') && !file.endsWith('.mjs')) {
    save(file, raw);
    continue;
  }
  const js = file.endsWith('.mjs') ? raw : stripTypeScriptTypes(raw, {mode:'transform', sourceMap:false});
  const code = js.replaceAll('import.meta.env.DEV', 'false')
    .replace(/import\s+['"](\.\S+?\.css)['"];/g, (_, path) => {
      add(file, path);
      styles.push(join(dirname(file), path));
      return '';
    })
    .replace(/((?:from\s+|import\s*\(?|new URL\()\s*['"])(\.[^'"\s]+)(['"])/g,
      (_, start, path, quote) => start + add(file, path) + quote)
    .replace(/(from\s*['"][^'"\s]+\.json['"])\s*;/g, "$1 with { type: 'json' };");
  save(file, code);
}
const links = styles.map(path => '<link rel="stylesheet" href="/' + path + '">').join('');
save('index.html', readFileSync('index.html','utf8').replace('</head>', links + '</head>'));
for (const file of ['game-mosaic.png', 'favicon.svg']) {
  if (existsSync('public/' + file)) save(file, readFileSync('public/' + file));
}
console.log(seen.size, 'files');
