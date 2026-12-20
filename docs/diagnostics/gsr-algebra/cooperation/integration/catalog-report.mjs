// Aggregate exactly one archived run per game. Keep conflicts and sources in catalog.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const path = (name) => new URL(name, import.meta.url);
const games = JSON.parse(readFileSync(path('catalog.json')));
const native = JSON.parse(readFileSync(path('I3.json'))).comparisons.slice(0, 4);
const previous = JSON.parse(readFileSync(path('I1-I2.json')));
const map = new Map();
const counts = {};
const rows = [];
assert.equal(new Set(games.map((g) => g.code)).size, games.length);
for (const g of games) {
  assert(g.frame && g.levels > 0);
  const best = [...g.history].sort((a, b) => b.levels - a.levels)[0];
  const score = best?.levels;
  let primary = '—',
    diversity = '—';
  if (best) {
    const src = JSON.parse(gunzipSync(readFileSync(best.path)));
    const { run } = src.packet ?? src;
    assert.equal(run.levels, score);
    assert.equal(run.authority, run.actions);
    assert.equal(run.levelStats.filter((l) => l.won).length, score);
    assert.equal(run.relations.mode, 'active');
    assert.equal(run.parallelWorkers, 1);
    primary = best.dominant.replace(/^sic_/, '');
    diversity = Object.keys(run.usage).length;
    for (const [kind, data] of Object.entries({ family: run.usage, decision: run.decisions })) {
      for (const [label, count] of Object.entries(data)) {
        const key = kind + '/' + label;
        const item = map.get(key) ?? { kind, label, commands: 0, games: [] };
        item.commands += count;
        item.games.push(g.code);
        map.set(key, item);
      }
    }
  }
  const item = (counts[g.group] ??= { games: 0, total: 0, complete: 0, partial: 0, unknown: 0, credits: 0 });
  item.games++;
  item.total += g.levels;
  item[!best ? 'unknown' : score === g.levels ? 'complete' : 'partial']++;
  item.credits += score ?? 0;
  const test = native.find((t) => t.code === g.code);
  const trial = previous.scout.find((t) => t.code === g.code);
  const status = test?.only
    ? 'L1, deux trajets'
    : test?.active
      ? 'L1, gain par retrait'
      : g.code === 'DIM4'
        ? 'I2, L1 crédité'
        : trial
          ? 'I2, ' + trial.levels + ' niveaux'
          : 'non mesuré';
  const next = test?.active
    ? 'Tester L2 depuis L1'
    : test?.only
      ? 'Tester le relais'
      : g.code === 'SS09'
        ? 'Revoir L4 en priorité'
        : g.code === 'DIM4'
          ? 'Réduire le coût'
          : trial
            ? 'Revoir L' + (trial.levels + 1)
            : !best
              ? 'Établir un témoin'
              : score === g.levels
                ? 'Retirer la méthode dominante'
                : 'Rejouer vers L' + (score + 1);
  rows.push(
    '| ' +
      [
        g.code,
        g.group,
        g.levels,
        best ? score : '—',
        primary,
        diversity,
        g.tracks,
        g.roles,
        status,
        next,
      ].join(' | ') +
      ' |',
  );
}
const summary = Object.entries(counts).map(([name, x]) => '| ' + [name, ...Object.values(x)].join(' | '));
const labels = [...map.values()].sort((a, b) => b.commands - a.commands);
writeFileSync(path('decisions.json'), JSON.stringify(labels, null, 2) + '\n');
const report = [
  '# Analyse du catalogue ARC 3',
  '',
  'Toutes les entrées jouables ont été ouvertes depuis L1 avec le répartiteur public du moteur 785b7b761. Seule la colonne Essai indique une mesure de jeu des lots I1 à I3. Les autres ouvertures mesurent la perception, sans jouer le niveau.',
  '',
  '| Groupe | Jeux | Niveaux | Archives complètes | Partielles | Sans reçu retenu | Crédits historiques |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...summary,
  '',
  'Pour chaque jeu, le meilleur reçu SIC actif des deux registres est retenu, à égalité celui du développement. Les sources et versions peuvent différer. Un tiret désigne une donnée absente. Une réussite ancienne peut régresser, comme SS09. Voir [les sources par jeu](catalog.json) et [les commandes par famille et libellé de décision](decisions.json). Ces deux comptages se recouvrent. Ils mesurent une utilisation historique, jamais la nécessité causale du raisonnement.',
  '',
  'Les pistes sont les identités visuelles candidates au départ. Les rôles indiquent les acteurs reconnus par le lecteur de routes et de livraisons uniquement. Un zéro est normal pour de nombreux autres mécanismes. La diversité compte les familles de commandes dans une partie, sans prouver plusieurs solutions.',
  '',
  '| Jeu | Groupe | Niveaux | Crédits historiques | Famille dominante historique | Diversité | Pistes | Rôles | Essai | Priorité proposée |',
  '|---|---|---:|---:|---|---:|---:|---:|---|---|',
  ...rows,
  '',
];
writeFileSync(path('CATALOGUE.md'), report.join('\n'));
console.log(
  summary,
  Object.fromEntries(['family', 'decision'].map((k) => [k, labels.filter((x) => x.kind === k).length])),
);
