import { retainNativeJson } from '../../../../../src/logos-engine/v6-native-owned.ts';
// Jeux du banc uniquement. L'adaptateur public relie les commandes à l'interface transformée.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { brancher } from '../ss11/sondes.mjs';
import { proposer, poursuivre, observer } from './pilote.mjs';
import { raccorderF } from './sondes.mjs';
import { DuoPuzzleSession } from '../../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../../experiments/sinking-star-ss11/src/levels.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';

const dossier = process.argv[2];
const source = JSON.parse(readFileSync(dossier)).transfer;
const essais = {};
const original = SS11_LEVELS[7];
for (const [i, x] of [3, 4, 5].entries())
  for (const [j, u] of [2, 3, 4].entries()) {
    const niveau = structuredClone(original),
      rows = niveau.rows.map((r) => r.replace(/[WZ]/g, '.').split(''));
    rows[0][x] = 'W';
    rows[11][u] = 'Z';
    niveau.rows = rows.map((r) => r.join(''));
    essais['variante-' + i + '-' + j] = { niveau, flipX: i !== 1, flipY: i !== 0 };
  }
// Cartes réduites à six charges, sans le prolongement en L du dernier îlot.
for (const k of [15, 16, 17])
  for (const largeur of [5, 6]) {
    const a = Array.from({ length: 20 }, () => Array(20).fill('~'));
    function terre(x, y, n, h) {
      for (let j = y; j < y + h; j++) a[j].fill('.', x, x + n);
    }
    terre(2, 1, 5, 4);
    terre(0, 11, largeur, 4);
    terre(8, 7, 4, 5);
    terre(13, 4, 7, 4);
    terre(14, 14, 6, 4);
    a[2][4] = 'W';
    a[13][3] = 'Z';
    for (const [x, y] of [
      [1, 11],
      [0, 12],
      [8, 8],
      [k, 15],
      [15, 5],
      [17, 6],
    ])
      a[y][x] = 'o';
    a[9][10] = 'g';
    a[10][9] = 'g';
    const niveau = { id: 'essai', title: 'Transfert', rows: a.map((r) => r.join('')) };
    essais['carte-' + k + '-' + largeur] = { niveau, flipY: k === 16, flipX: largeur === 6 };
  }
essais.contradiction = { niveau: original };
let trace, mode;
globalThis.suiteF = (input) => poursuivre(input, (t) => (trace = t));
globalThis.lireF = (h, v, r) => observer(h, v, r, (t) => (trace = t));
globalThis.arbitre = (input) =>
  proposer(input, mode, (t) => {
    trace = t;
  });
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2);
      r.source = String(r.source).replace(a, b);
    }
    brancher(url, edit);
    if (new URL(url).pathname.endsWith('/sic/observed-actor-composition.ts')) {
      raccorder(edit, 'complet', () => {});
      raccorderF(edit);
    }
    return r;
  },
});
const { raccorder } = await import('../ss10/construction.mjs');
async function tester(cas, bras) {
  trace = undefined;
  mode = bras;
  const { createObservedActorComposition } = await import('../../../../../src/sic/observed-actor-composition.ts');
  const { niveau, flipX, flipY } = essais[cas];
  const jeu = new DuoPuzzleSession([niveau, SS11_LEVELS[0]]);
  const début = jeu.observe();
  const transfer = structuredClone(source);
  const action = (n) => (n <= 4 ? (flipX ? 5 - n : ((n - 1) ^ 1) + 1) : n);
  const palette = début.palette.map((v) => v.toUpperCase());
  const noms = Object.fromEntries(
    transfer.verifiedRoster.colors.map((v, i) => [v, flipX ? '#BB920' + i : '#938FC' + i]),
  );
  transfer.roles = Object.fromEntries(Object.entries(transfer.roles).map(([k, r]) => [noms[k], r]));
  transfer.verifiedRoster.colors = transfer.verifiedRoster.colors.map((k) => noms[k]);
  for (const ds of [transfer.directions, ...Object.values(transfer.roles).map((r) => r.controls ?? [])])
    for (const d of ds) {
      if (flipX) d.axis[0] *= -1;
      if (flipY) d.axis[1] *= -1;
      d.action = 'ACTION' + action(Number(d.action.slice(6)));
    }
  const famille = createObservedActorComposition();
  famille.restore({ transfer });
  let j = 1,
    continus = 0,
    appuis = [];
  async function lire(screen) {
    const rows = screen.frame.map((row) => (flipX ? [...row].reverse() : [...row]));
    if (flipY) rows.reverse();
    const o = await measureNativeObservation(
      {
        frame_rows: rows,
        frame_hash: await publicFrameHash(rows),
        level: 8 + screen.levelsCompleted,
        levels_completed: 7 + screen.levelsCompleted,
        state: 'NOT_FINISHED',
        palette: palette.map((c) => noms[c] ?? c),
        available_action_refs: transfer.interface.split(','),
      },
      j,
      cas,
    );
    return { o, rows };
  }
  let b = await lire(début);
  const cap = 240;
  while (j <= cap) {
    const p = await famille.propose(b.o, b.rows, {}, cap + 1 - j);
    retainNativeJson(famille.state().relayField ?? null);
    const prévu = famille.state().relayField?.révision && famille.state().relay?.length;
    if (!prévu || !p?.steps.length) {
      return { cas, bras, issue: 'abstention', j, extractions: trace?.extractions };
    }
    if (j === 1) {
      assert.ok(p.offer.evidence.includes(transfer.support.evidence));
      assert.ok(p.offer.evidence.includes(transfer.verifiedRoster.observation));
    }
    for (const [i, t] of p.steps.entries()) {
      const gate = await famille.before(p, i, { frame_rows: b.rows }, b.o);
      assert.ok(gate.admitted, gate.reason);
      const act = t.action,
        n = Number(act.action_ref.slice(6)),
        { x, y } = act.data;
      const bloqué = cas === 'contradiction' && j === trace.coûtTests;
      const screen = bloqué
        ? jeu.observe()
        : jeu.action(action(n), n === 6 ? { x: flipX ? 63 - x : x, y: flipY ? 63 - y : y } : act.data);
      j++;
      const a = await lire(screen);
      const v = await famille.after(p, i, b.o, a.o, b.rows, a.rows, []);
      await famille.record(b.o, a.o, act, b.rows, a.rows, p, i, []);
      if (bloqué) {
        assert.ok(!v.matched && v.seal_prefix);
        assert.ok(!famille.state().relay?.length);
        assert.equal(famille.state().transfer.support.evidence, source.support.evidence);
        return { cas, bras, issue: v.reason, geste: j - 1 };
      }
      if (!v.matched) return { cas, bras, issue: v.reason, geste: j - 1 };
      if (i) continus++;
      if (t.relay && t.relay.after.supports.length > t.relay.before.supports.length) appuis.push(j - 1);
      if (screen.levelsCompleted) {
        assert.equal(j - 1, trace.gestes);
        return {
          cas,
          bras,
          issue: 'crédit',
          tests: trace.coûtTests,
          restants: trace.questions.map((q) => q.résultat.restants.length),
          extractions: trace.extractions,
          gestes: j - 1,
          continus,
          appuis,
        };
      }
      b = a;
      if (v.seal_prefix) break;
    }
  }
  throw Error('plafond');
}
try {
  for (const cas of process.argv.length > 3 ? process.argv.slice(3) : Object.keys(essais)) {
    for (const bras of cas === 'contradiction' ? ['complet'] : ['complet', 'sans-sonde', 'pair-prioritaire']) {
      const r = await tester(cas, bras);
      if (trace) assert.equal(trace.mode, bras);
      console.log(JSON.stringify(r));
    }
  }
} finally {
  hook.deregister();
  delete globalThis.construction;
  delete globalThis.arbitre;
  delete globalThis.suiteF;
  delete globalThis.lireF;
}
