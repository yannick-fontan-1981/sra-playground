import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, openSync, closeSync, existsSync, readFileSync } from 'node:fs';
import { freemem } from 'node:os';
import { setTimeout as pause } from 'node:timers/promises';
const [dir, n = '5', ...bras] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const tâches = [];
for (const i of [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25])
  for (const mode of bras) tâches.push([mode, 'SS' + i]);
async function exécuter() {
  while (tâches.length) {
    if (freemem() < 2000 * 1024 ** 2) {
      await pause(2000);
      continue;
    }
    const [mode, jeu] = tâches.shift(),
      sortie = dir + '/' + jeu + '-' + mode + '.jsonl';
    if (existsSync(sortie)) continue;
    const fd = openSync(sortie + '.log', 'wx');
    console.log('Début', jeu, mode);
    const p = spawn(process.execPath, [fileURLToPath(new URL('./banc.mjs', import.meta.url)), mode, jeu, sortie], {
      stdio: ['ignore', fd, fd],
      windowsHide: true,
    });
    closeSync(fd);
    const fin = await new Promise((resolve) => p.on('exit', resolve));
    if (fin !== 0) {
      console.log('Incident', jeu, mode, fin);
      process.exitCode = 1;
      continue;
    }
    const r = JSON.parse(readFileSync(sortie));
    console.log('Fin', jeu, mode, r.levels.filter((t) => t.won).length, r.issued);
  }
}
await Promise.all(Array.from({ length: Number(n) }, exécuter));
