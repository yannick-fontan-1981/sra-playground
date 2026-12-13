// Jeux du banc uniquement. L'adaptateur public relie les commandes à l'interface transformée.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { brancher } from './sondes.mjs';
import { proposer } from './adaptateur.mjs';
import { DuoPuzzleSession } from '../../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../../experiments/sinking-star-ss11/src/levels.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';

const dossier = process.argv[2];
const source = JSON.parse(readFileSync(dossier)).transfer;
const essais = {};
const original = SS11_LEVELS[5];
for (const y of [3, 4, 5])
  for (const [i, duo] of ['WZ...', 'W.Z..', '.W.Z.'].entries()) {
    const niveau = structuredClone(original);
    niveau.circuits[0].buttons[0].y = y;
    niveau.rows[11] = niveau.rows[11].replace('WZ...', duo);
    essais['colonne-' + y + '-' + i] = { niveau, flipX: i !== 1, flipY: i !== 0 };
  }
function carte(rows, commande, porte, miroir) {
  return {
    id: 'transfert',
    title: 'Transfert',
    rows,
    circuits: [{ id: 'lien', buttons: [commande], color: 14 }],
    gates: [{ at: porte, circuit: 'lien', direction: 'E', closedWhen: 'released' }],
    mirrors: [{ at: miroir, facing: 'NW' }],
  };
}
essais.maintien = {
  niveau: carte(
    ['~~~~~~~~~~~~', '~.....~~...~', '~.W.o....g.~', '~..Z..~~..g~', '~~~~~~~~~~~~'],
    { x: 5, y: 2 },
    { x: 6, y: 2 },
    { x: 1, y: 1 },
  ),
  flipY: true,
};
essais.détour = {
  niveau: carte(
    ['~~~~~~~~~~~', '~....~....~', '~.W.o~...g~', '~..Z.....g~', '~~~~~~~~~~~', '~~.~~~~~~~~', '~~~~~~~~~~~'],
    { x: 2, y: 5 },
    { x: 5, y: 3 },
    { x: 1, y: 1 },
  ),
  flipX: true,
};
for (const [i, commande] of [
  { x: 6, y: 2 },
  { x: 5, y: 1 },
  { x: 3, y: 5 },
].entries()) {
  essais['double-' + i] = {
    niveau: carte(
      [
        '~~~~~~~~~~~~~~',
        '~......~~~~~~~',
        '~...o..~~...g~',
        '~.W.o..~.....~',
        '~.Z....~~...g~',
        '~......~~~~~~~',
        '~~~~~~~~~~~~~~',
      ],
      commande,
      { x: 8, y: 3 },
      { x: 1, y: 1 },
    ),
    flipX: i === 1,
    flipY: i !== 1,
  };
}
essais.contradiction = { niveau: original };
const ambigu = structuredClone(original);
ambigu.circuits[0].buttons.push({ x: 2, y: 3 });
essais.ambigu = { niveau: ambigu };
let trace, mode;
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
    if (new URL(url).pathname.endsWith('/sic/observed-actor-composition.ts')) raccorder(edit, 'complet', () => {});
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
        level: 7 + screen.levelsCompleted,
        levels_completed: 6 + screen.levelsCompleted,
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
    const prévu = famille.state().relayField?.révision;
    if (cas === 'ambigu') {
      assert.ok(!prévu && !trace);
      return { cas, bras, issue: 'liaison suspendue' };
    }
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
      if (!v.matched) return { cas, bras, issue: v.reason, geste: j - 1 };
      if (i) continus++;
      if (t.relay && t.relay.after.supports.length > t.relay.before.supports.length) appuis.push(j - 1);
      if (screen.levelsCompleted) {
        assert.equal(j - 1, trace.gestes);
        return {
          cas,
          bras,
          issue: 'crédit',
          retenus: trace.retenus,
          premier: trace.départ,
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
    for (const bras of ['ambigu', 'contradiction'].includes(cas) ? ['complet'] : ['complet', 'isolé', 'neutre']) {
      const r = await tester(cas, bras);
      if (cas !== 'ambigu') assert.equal(trace?.mode, bras);
      console.log(JSON.stringify(r));
    }
  }
} finally {
  hook.deregister();
  delete globalThis.construction;
  delete globalThis.arbitre;
}
