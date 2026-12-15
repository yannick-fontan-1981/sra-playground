// Summarize observations already measured by impact.mjs. Never play a game here.
import { readFileSync } from 'node:fs';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const numbers = JSON.parse(read('./impact.json'));
const catalog = JSON.parse(read('../rs04/catalogue.json'));
const principles = Array.from(read('../rs05k7/operations.md').matchAll(/^\| (P\d\d) · ([^|]+)\|/gm), (m) => ({
  id: m[1],
  nom: m[2].trim(),
}));
if (catalog.length !== 28 || principles.length !== 32) throw Error('Incomplete catalog');
console.log('# Retraits locaux sur le parcours continu de HDL2\n');
console.log(
  'Chaque cellule donne les phases modifiées sur les phases où le mécanisme a été sollicité, en repartant de la trace réelle à chaque retrait. Une phase peut dépendre de plusieurs mécanismes. Un tiret signifie qu’il n’a pas été sollicité dans les points observés. La mention « non mesuré » désigne une opération sans instrumentation ici. [Protocole et limites](README.md) · [Mesures](impact.json).\n',
);
for (const [title, rows] of [
  ['Cohérences présupposées', catalog],
  ['Principes', principles],
  ['Vérification des preuves', [{ id: 'EBG', nom: 'Transfert' }]],
]) {
  console.log(
    '## ' +
      title +
      '\n\n| Mécanisme | L1 | L2 | L3 | L4 | L5 | L6 |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  );
  for (const { id, nom } of rows) {
    const entry = numbers[id];
    const values = Array.from({ length: 6 }, (_, i) => {
      if (!entry) return 'non mesuré';
      const prefix = 'L' + (i + 1) + '/';
      const total = entry.seen.filter((x) => x.startsWith(prefix)).length;
      const changed = entry.changed.filter((x) => x.at.startsWith(prefix)).length;
      return total ? changed + '/' + total : '—';
    });
    console.log('| ' + id + ' · ' + nom + ' | ' + values.join(' | ') + ' |');
  }
  if (title !== 'Vérification des preuves') console.log('');
}
