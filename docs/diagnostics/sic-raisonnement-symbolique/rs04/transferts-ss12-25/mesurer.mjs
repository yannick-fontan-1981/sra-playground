import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
const [dir, ...sélection] = process.argv.slice(2);
const jeux = sélection.length ? sélection : Array.from({ length: 14 }, (_, i) => 'SS' + (i + 12));
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const comparer = [];
for (const code of jeux) {
  assert.match(code, /^SS(1[2-9]|2[0-5])$/);
  const i = code.slice(2);
  const module = await import('../../../../../src/games/sinking-star-ss' + i + '.ts');
  const cas = { code };
  const lignes = [];
  for (const bras of ['référence', 'F']) {
    const fichier = join(dir, code + '-' + bras + '.jsonl');
    const r = lire(fichier),
      tickets = r.executedTickets;
    const jeu = module['createSs' + i + 'Backend']();
    let board = jeu.dispatch({ type: 'load', code, level: 1 });
    assert.deepEqual(
      [r.code, r.solver, r.start, r.initialCompleted, r.finish, r.cap, r.parallelWorkers, r.initial],
      [code, 'sic', 1, 0, board.levelCount, 240, 1, hash(board.frame)],
    );
    assert.ok(
      r.issued === r.sic &&
        tickets.length === r.issued &&
        tickets.length === r.levels.reduce((a, v) => a + v.actions, 0),
    );
    let resets = 0,
      pos = 0;
    const actions = [],
      buts = [];
    for (const [j, n] of r.levels.entries()) {
      assert.equal(n.level, j + 1);
      assert.ok(n.actions <= r.cap && n.level === board.level);
      const avant = board.levelsCompleted;
      for (let k = 0; k < n.actions; k++) {
        const t = tickets[pos++];
        assert.equal(t.level, n.level);
        assert.equal(t.outcomeCount, 1);
        while (resets < t.resets) {
          board = jeu.dispatch({ type: 'reset' });
          resets++;
        }
        assert.equal(resets, t.resets);
        assert.equal(board.level, n.level);
        const id = Number(t.action.slice(6));
        board = jeu.dispatch({ type: 'action', actionId: id, data: t.data ?? {} });
        const image = await publicFrameHash(board.frame);
        assert.equal(image, t.outcome.observation_ref.split(':frame:').at(-1), code + ' ' + bras + ' ' + pos);
        actions.push([
          t.level,
          id,
          t.data?.x ?? null,
          t.data?.y ?? null,
          t.resets,
          image,
          t.outcome.matched,
          t.actionIndex,
        ]);
      }
      const crédit = board.levelsCompleted > avant;
      assert.equal(n.won, crédit);
      assert.equal(n.state, board.state);
      if (crédit) buts.push(n.level);
      else assert.equal(j, r.levels.length - 1);
    }
    assert.equal(resets, r.resets);
    assert.equal(board.levelsCompleted, buts.length);
    assert.ok(r.levels.length === 8 || !r.levels.at(-1).won);
    lignes.push(actions);
    cas[bras] = {
      crédits: buts.length,
      atteints: r.levels.length,
      gestes: r.issued,
      reprises: r.resets,
      niveaux: r.levels.map((n) => ({ niveau: n.level, crédit: n.won, gestes: n.actions, motif: n.reason })),
      empreinte: hash(actions),
      trajectoire: r.trajectory,
    };
    if (bras === 'F')
      cas.pilote = {
        rappels: lire(fichier + '.json').length,
        appels: lire(fichier + '.audit.json'),
        journaux: ['.preuves.json', '.arbitrage.json', '.revision.json', '.questions.json'].filter((ext) =>
          existsSync(fichier + ext),
        ),
      };
  }
  const [a, b] = lignes;
  const indice = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i).find(
    (j) => JSON.stringify(a[j]) !== JSON.stringify(b[j]),
  );
  cas.premierÉcart = indice === undefined ? null : indice + 1;
  cas.delta = cas.F.crédits - cas.référence.crédits;
  comparer.push(cas);
}
console.log(JSON.stringify(comparer, null, 2));
