// Inventaire statique du moteur, indépendant des parties et de leurs résultats.
// Depuis la racine du dépôt, passer un ou plusieurs commits (HEAD par défaut).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { posix as path } from 'node:path';
import ts from 'typescript';

const root = 'src/logos-engine/v6-native-runtime.ts';
const algebra = 'src/sic/algebra/';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
const cache = new Map();

function imports(file, ref, modified) {
  const local = !modified.has(file) && existsSync(file);
  const key = local ? file : ref + ':' + file;
  if (!cache.has(key)) {
    const source = local ? readFileSync(file, 'utf8') : git('show', key);
    const js = file.endsWith('.ts') ? stripTypeScriptTypes(source, { mode: 'transform' }) : source;
    const specs = ts.preProcessFile(js, true, true).importedFiles;
    cache.set(
      key,
      specs.filter((s) => s.fileName.startsWith('.')).map((s) => path.join(path.dirname(file), s.fileName)),
    );
  }
  return cache.get(key);
}

export function measure(revision, includeFiles = false) {
  const ref = git('rev-parse', '--verify', '--end-of-options', revision + '^{commit}').trim();
  const files = new Set(git('ls-tree', '-r', '--name-only', '-z', ref, '--', 'src').split('\0'));
  const modified = new Set(git('diff', '--no-renames', '--name-only', '-z', ref, '--', 'src').split('\0'));
  const modules = [...files].filter((f) => f.startsWith(algebra) && f.endsWith('.ts'));
  const reached = new Set([root]);
  const direct = new Set();
  for (const file of reached) {
    for (const dep of imports(file, ref, modified)) {
      if (!dep.startsWith('src/') || /\.(json|css|svg|wasm)$/.test(dep)) continue;
      if (!files.has(dep) || !/\.[cm]?[tj]s$/.test(dep))
        throw new Error('Import à examiner dans ' + file + ' → ' + dep);
      if (!file.startsWith(algebra) && dep.startsWith(algebra)) direct.add(dep);
      reached.add(dep);
    }
  }
  const list = (test) => modules.filter(test).map((f) => f.slice(algebra.length, -3));
  return {
    revision: ref.slice(0, 9),
    total: modules.length,
    reachable: modules.filter((f) => reached.has(f)).length,
    direct: list((f) => direct.has(f)),
    indirect: list((f) => reached.has(f) && !direct.has(f)),
    noPath: list((f) => !reached.has(f)),
    ...(includeFiles ? { reached: [...reached].sort() } : {}),
  };
}

if (import.meta.main)
  for (const ref of process.argv.length > 2 ? process.argv.slice(2) : ['HEAD']) {
    console.log(JSON.stringify(measure(ref)));
  }
