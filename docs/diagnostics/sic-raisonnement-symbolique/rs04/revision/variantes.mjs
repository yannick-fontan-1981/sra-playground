import { mesurer } from './distance.mjs';
import { retainNativeJson } from '../../../../../src/logos-engine/v6-native-owned.ts';
// Jeux du banc uniquement. L'adaptateur public relie les commandes à l'interface transformée.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { brancher } from '../ss11/sondes.mjs';
import { proposer, poursuivre } from './pilote.mjs';
import { reprise } from './sondes.mjs';
import { DuoPuzzleSession } from '../../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../../experiments/sinking-star-ss11/src/levels.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';

const dossier = process.argv[2];
const source = JSON.parse(readFileSync(dossier)).transfer;
const comparaison = process.env.RS04E_DISTANCE === '1';
let simulation;
const essais = {};
const original = SS11_LEVELS[6];
for (const [i, duo] of ['W...Z', 'Z.W..', '..ZW.'].entries())
  for (const [j, pt] of [
    [0, { x: 12, y: 15 }],
    [1, { x: 11, y: 16 }],
    [2, { x: 12, y: 16 }],
  ]) {
    const niveau = structuredClone(original);
    niveau.rows[6] = niveau.rows[6].replace('.W...', duo);
    niveau.rows[7] = niveau.rows[7].replace('Z', '.');
    niveau.circuits[1].buttons = [pt];
    niveau.circuits[0].color = 12;
    niveau.circuits[1].color = 14;
    essais['variante-' + i + '-' + j] = { niveau, flipX: i !== 1, flipY: i !== 0 };
  }
// Deux charges seulement. La commande principale est accessible à pied.
// La longueur du rayon, le côté à rejoindre et la seconde barrière varient.
function essai(n, sens, barrière) {
  const grille = Array.from({ length: 18 }, () => Array(19).fill('#'));
  const place = (x, y, c = '.') => (grille[y][x] = c);
  const x = 8,
    y = 5,
    b = y + n;
  for (let j = 3; j <= 6; j++) for (let i = x - 3; i <= x + 2; i++) place(i, j);
  for (let i = 1; i <= n; i++) place(x + i, y);
  for (let i = 1; i <= 3; i++) place(x, i);
  place(x, 1, 'g');
  place(x - 2, 4, 'W');
  place(x - 3, 6, 'Z');
  for (let j = y + 1; j <= b; j++) place(x, j, '~');
  if (barrière) place(x, y + 2);
  for (let j = b + 1; j <= b + 2; j++) for (let i = x; i <= x + 2; i++) place(i, j);
  place(x, b + 1, 'o');
  place(x + sens, b);
  place(x + sens, b - 1, 'o');
  place(x + 2 * sens, b - 1, '~');
  for (let i = 3; i <= 5; i++) for (let j = b - 2; j <= b; j++) place(x + i * sens, j);
  place(x + 4 * sens, b - 2, 'g');
  const porte = { at: { x, y: 2 }, circuit: 'a', direction: 'N', closedWhen: 'released' };
  return {
    id: 'essai',
    title: 'Laboratoire',
    rows: grille.map((r) => r.join('')),
    mirrors: [{ at: { x, y: y - 1 }, facing: 'SE' }],
    circuits: [
      { id: 'a', buttons: [{ x: x + n, y }], color: 12 },
      { id: 'b', buttons: [{ x: x + 2, y: b + 2 }], color: 14 },
    ],
    gates: [
      porte,
      ...(barrière ? [{ ...porte, at: { x, y: y + 2 } }] : []),
      { at: { x: x + sens, y: b - 1 }, direction: sens < 0 ? 'W' : 'E', closedWhen: 'pressed', circuit: 'b' },
    ],
  };
}
for (const n of [4, 6, 7])
  for (const axe of [-1, 1])
    essais['carte-' + n + (axe < 0 ? 'O' : 'E')] = {
      niveau: essai(n, axe, n !== 6),
      flipX: axe < 0,
      flipY: n === 6,
    };
// Nouvelle série après le second gel. Le rivage change de côté, tout
// comme le besoin de consommer la charge. L'autre commande reste lisible.
for (const n of [5, 8, 9])
  for (const sens of [-1, 1]) {
    const niveau = essai(n, sens, n === 8);
    const rows = niveau.rows.map((r) => r.split(''));
    const bas = n + 5;
    rows[bas + 1][8 + sens] = sens < 0 ? '.' : '#';
    rows[bas + 2][6] = '.';
    rows[bas + 2][7] = '.';
    niveau.rows = rows.map((r) => r.join(''));
    niveau.circuits[1].buttons = [{ x: 6, y: bas + 2 }];
    essais['réserve-' + n + (sens < 0 ? 'O' : 'E')] = { niveau, flipX: n === 8, flipY: sens < 0 };
  }
if (comparaison) essais.cible = { niveau: original };
const ambigu = structuredClone(original);
ambigu.circuits[0].buttons.push({ x: 7, y: 6 });
essais.ambigu = { niveau: ambigu };
const inerte = structuredClone(original);
inerte.gates = inerte.gates.filter((g) => g.closedWhen !== 'pressed');
essais.inerte = { niveau: inerte };
essais.contradiction = { niveau: original };
let trace, mode;
globalThis.poursuivre = (input) => poursuivre(input, (t) => (trace = t));
globalThis.arbitre = (input) =>
  comparaison
    ? ((simulation = mesurer(input)), undefined)
    : proposer(input, mode, (t) => {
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
      reprise(edit);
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
    if (comparaison) {
      assert.ok(simulation?.length);
      return { cas, simulation };
    }
    retainNativeJson(famille.state().relayField ?? null);
    const prévu = famille.state().relayField?.révision && famille.state().relay?.length;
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
      if (bloqué || (cas === 'inerte' && j - 1 === trace.sonde)) {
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
          sonde: trace.sonde,
          révision: trace.après?.journal.at(-1).verdict ?? 'direct',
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
    if (comparaison && cas !== 'cible' && !cas.startsWith('réserve')) continue;
    simulation = undefined;
    for (const bras of comparaison
      ? ['distance']
      : cas.startsWith('réserve')
        ? ['complet', 'sans-révision', 'sans-réaffectation', 'libre']
        : ['complet']) {
      const r = await tester(cas, bras);
      if (trace) assert.equal(trace.mode, bras);
      console.log(JSON.stringify(r));
    }
  }
} finally {
  hook.deregister();
  delete globalThis.construction;
  delete globalThis.arbitre;
  delete globalThis.poursuivre;
}
