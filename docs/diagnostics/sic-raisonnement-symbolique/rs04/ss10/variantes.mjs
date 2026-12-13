// Jeux du banc uniquement. L'adaptateur public relie les commandes à l'interface transformée.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { raccorder } from './construction.mjs';
import { DuoPuzzleSession } from '../../../../../experiments/sinking-star-ss10/src/core.ts';
import { SS10_LEVELS } from '../../../../../experiments/sinking-star-ss10/src/levels.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';

const dossier = process.argv[2];
const source = JSON.parse(readFileSync(dossier)).transfer;
const étroit = ['~~~~~~~~~~~', '~....~~~~~~', '~.W.o~...g~', '~.T..~~..g~', '~~~~~~~~~~~'];
const double = ['~~~~~~~~~~~~~', '~......~~~~~~', '~.W.oo~~..gg~', '~...T.~~~...~', '~~~~~~~~~~~~~'];
const ambigu = ['~~~~~~~~~~~', '~....~....~', '~.Wo.~...g~', '~.T..~~..g~', '~~~~~~~~~~~'];
const modifié = SS10_LEVELS[7].rows.slice();
modifié[7] = modifié[7].replace('~g~~~~~', 'g~~~~~~');
const autre = SS10_LEVELS[7].rows.slice();
autre[1] = autre[1].replace('......', '~.....');
autre[5] = autre[5].replace('T.W..', 'T..W.');
const essais = {
  plafond: SS10_LEVELS[7].rows,
  étroit,
  double,
  ambigu,
  contradiction: étroit,
  modifié,
  autre,
  miroir: SS10_LEVELS[7].rows,
};
let trace, mode;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (new URL(url).pathname.endsWith('/sic/observed-actor-composition.ts')) {
      raccorder(
        (a, b) => {
          assert.equal(String(r.source).split(a).length, 2);
          r.source = String(r.source).replace(a, b);
        },
        mode,
        (t) => {
          trace = t;
        },
      );
    }
    return r;
  },
});
async function tester(cas, bras) {
  trace = undefined;
  mode = bras;
  const { createObservedActorComposition } = await import(
    '../../../../../src/sic/observed-actor-composition.ts?' + bras + cas
  );
  const rows = essais[cas];
  const jeu = new DuoPuzzleSession([{ id: 'banc', title: 'Banc', rows }, SS10_LEVELS[0]]);
  const début = jeu.observe();
  const transfer = structuredClone(source);
  const flipX = cas !== 'double' && cas !== 'plafond',
    flipY = cas === 'double';
  const action = (n) => (cas !== 'plafond' && n <= 4 ? (flipX ? 5 - n : ((n - 1) ^ 1) + 1) : n);
  const palette = début.palette.map((v) => v.toUpperCase());
  const noms =
    cas === 'plafond'
      ? Object.fromEntries(transfer.verifiedRoster.colors.map((v) => [v, v]))
      : Object.fromEntries(transfer.verifiedRoster.colors.map((v, i) => [v, flipX ? '#BB920' + i : '#938FC' + i]));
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
        level: 9 + screen.levelsCompleted,
        levels_completed: 8 + screen.levelsCompleted,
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
  const cap = cas === 'plafond' ? 150 : 160;
  while (j <= cap) {
    const p = await famille.propose(b.o, b.rows, {}, cap + 1 - j);
    const prévu = famille.state().relayField?.construction;
    if (!prévu || !p?.steps.length) {
      return { cas, bras, candidats: trace?.candidats?.length, ambigu: trace?.ambigu, issue: 'abstention', j };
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
      const bloqué = cas === 'contradiction' && !!t.relay;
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
      assert.ok(v.matched, cas + ' ' + (j - 1) + ' ' + v.reason);
      if (i) continus++;
      if (t.relay && t.relay.after.supports.length > t.relay.before.supports.length) appuis.push(j - 1);
      if (screen.levelsCompleted) {
        assert.equal(j - 1, trace.gestes);
        return {
          cas,
          bras,
          issue: 'crédit',
          stratégie: trace.ordre ? 'ordonnée' : 'libre',
          ambigu: trace.ambigu,
          gestes: j - 1,
          continus,
          appuis,
          candidats: trace.candidats?.length,
        };
      }
      b = a;
      if (v.seal_prefix) break;
    }
  }
  throw Error('plafond');
}
try {
  for (const cas of process.argv.length > 3 ? process.argv.slice(3) : Object.keys(essais))
    for (const bras of ['ambigu', 'contradiction', 'plafond'].includes(cas)
      ? ['complet']
      : ['complet', 'sans-bca', 'sans-iv']) {
      const r = await tester(cas, bras);
      assert.equal(trace?.mode, bras);
      if (cas === 'plafond') assert.equal(r.issue, 'abstention');
      if (cas === 'ambigu' || (cas === 'double' && bras === 'complet'))
        assert.ok(r.ambigu && r.stratégie === 'libre');
      if (['étroit', 'double', 'ambigu'].includes(cas)) assert.equal(r.issue, 'crédit');
      if (['autre', 'miroir'].includes(cas)) assert.equal(r.issue, bras === 'complet' ? 'crédit' : 'abstention');
      console.log(JSON.stringify(r));
    }
} finally {
  hook.deregister();
  delete globalThis.construction;
}
