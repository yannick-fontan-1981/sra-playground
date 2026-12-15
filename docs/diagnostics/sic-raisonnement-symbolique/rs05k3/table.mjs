// Native runs with separate controls and per-level and cumulative costs.
import { readFileSync } from 'node:fs';
const { records, variant } = JSON.parse(readFileSync(process.argv[2]));
console.log(
  'jeu,mode,tête_git,niveau,crédit,plafond_actions,actions,undo,reset,gestes,gestes_cumulés,ms_cumulées,pic_parcours_Kio,écart_trajectoire_ou_plan',
);
for (const r of records) {
  for (const mode of ['sic', variant]) {
    let total = 0;
    const run = r[mode];
    for (const l of run.levels) {
      const gestures = l.actions + l.undo + l.reset;
      total += gestures;
      const base = r.sic.levels[l.level - 1];
      const equal = l.trace === base?.trace && l.tickets === base?.tickets;
      console.log(
        [
          r.code,
          mode,
          run.revision.slice(0, 9),
          l.level,
          Number(l.won),
          r.cap,
          l.actions,
          l.undo,
          l.reset,
          gestures,
          total,
          l.elapsedMs,
          run.peakKiB,
          equal ? 'non' : 'oui',
        ].join(','),
      );
    }
  }
}
