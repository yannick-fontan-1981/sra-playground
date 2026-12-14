import { readFileSync } from 'node:fs';
const { records } = JSON.parse(readFileSync(new URL('./native.json', import.meta.url)));
console.log(
  'jeu,bras,niveau,plafond_actions,crédit,actions,undo,reprise,gestes,gestes_cumulés,ms_cumulées,empreinte_commune',
);
for (const row of records)
  for (const name of ['reference', 'candidate']) {
    let total = 0;
    const r = row[name];
    for (const l of r.levels) {
      const gestures = l.actions + l.undo + l.reset;
      total += gestures;
      const other = row.reference.levels[l.level - 1];
      const equal = other?.trace === l.trace && other?.tickets === l.tickets;
      console.log(
        [
          row.code,
          name === 'reference' ? (row.matchedControls ? 'retrait' : 'K.3a') : 'K.4',
          l.level,
          r.cap,
          Number(l.won),
          l.actions,
          l.undo,
          l.reset,
          gestures,
          total,
          l.elapsedMs,
          equal ? 'oui' : 'non',
        ].join(','),
      );
    }
  }
