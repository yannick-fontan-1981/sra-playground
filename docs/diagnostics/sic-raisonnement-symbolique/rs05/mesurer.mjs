import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';

const lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const empreinte = (val) => createHash('sha256').update(JSON.stringify(val)).digest('hex');
const image = (ref) => ref.split(':frame:').at(-1);
export async function rejouer(f, code, mode, avecImages = false) {
  const r = lire(f),
    trace = existsSync(f + '.rs05.json') ? lire(f + '.rs05.json') : undefined;
  const i = code.slice(2);
  const jeu = (await import('../../../../src/games/sinking-star-ss' + i + '.ts'))['createSs' + i + 'Backend']();
  let b = jeu.dispatch({ type: 'load', code, level: 1 });
  const l = r.levels[0],
    tickets = r.executedTickets.slice(0, l.actions);
  assert.deepEqual(
    [r.code, r.solver, r.start, r.initialCompleted, r.cap, r.parallelWorkers, r.initial, l.level],
    [code, 'sic', 1, 0, 240, 1, empreinte(b.frame), 1],
  );
  assert.equal(r.sic, r.issued);
  assert.equal(tickets.length, l.actions);
  if (mode !== 'F') {
    assert.equal(trace.mode, mode);
    assert.equal(r.finish, 1);
    assert.equal(r.issued, l.actions);
  }
  let reprises = 0,
    max = 0,
    continus = 0,
    précédent;
  const images = [],
    séquence = [],
    révisions = [],
    consommées = [];
  const ajouter = (hash, action) => {
    if (avecImages)
      images.push({
        hash,
        action,
        crédit: b.levelsCompleted,
        niveau: b.level,
        pixels: b.frame
          .flat()
          .map((n) => n.toString(16))
          .join(''),
      });
  };
  ajouter(await publicFrameHash(b.frame), 'Départ');
  const retours = new Map(trace?.retours.map((t) => [t.retour, t]) ?? []);
  let interventions = 0;
  for (const [j, t] of tickets.entries()) {
    assert.equal(t.level, 1);
    assert.equal(t.outcomeCount, 1);
    while (reprises < t.resets) {
      b = jeu.dispatch({ type: 'reset' });
      reprises++;
    }
    assert.equal(t.resets, reprises);
    const même = précédent?.planId === t.planId;
    assert.equal(t.actionIndex, même ? précédent.actionIndex + 1 : 0);
    const fin = t.planId !== tickets[j + 1]?.planId;
    assert.equal(t.sealCount, Number(fin));
    if (fin) assert.equal(t.sealed, t.actionIndex + 1);
    assert.ok(t.actionIndex < 16);
    max = Math.max(max, t.actionIndex + 1);
    if (même) continus++;
    assert.equal(b.level, 1);
    const avant = b;
    b = jeu.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: t.data ?? {} });
    const hash = await publicFrameHash(b.frame);
    assert.equal(hash, image(t.outcome.observation_ref));
    ajouter(hash, t.action + (t.data?.x !== undefined ? ' (' + t.data.x + ', ' + t.data.y + ')' : ''));
    séquence.push([t.action, t.data?.x, t.data?.y, t.resets, hash]);
    const n = retours.get(t.outcome.observation_ref);
    if (n) {
      interventions++;
      assert.equal(await publicFrameHash(avant.frame), image(n.entrée));
      assert.equal(n.step.action.action_ref, t.action);
      assert.equal(n.crédit, b.levelsCompleted === 1);
      if (n.step.contraste && n.avis) {
        révisions.push({ geste: j + 1, propositions: Object.keys(n.avis.verdicts), retenus: n.avis.retenus });
        const indice = tickets.findIndex((v, k) => k > j && v.actorPlan?.evidence?.includes(n.retour));
        if (indice > j) consommées.push([j + 1, indice + 1]);
      }
    }
    précédent = t;
  }
  assert.equal(interventions, retours.size);
  assert.equal(l.won, b.levelsCompleted === 1);
  if (!l.won) assert.equal(tickets.length, 240);
  if (mode === 'complet' && [13, 15, 18].includes(+i)) {
    assert.ok(l.won && interventions === l.actions && reprises === 0 && continus > 0);
    assert.ok(consommées.some(([n, k]) => k === n + 1));
    assert.ok(tickets.every((t) => t.outcome.matched));
  }
  return {
    images,
    palette: b.palette,
    séquence,
    bilan: {
      code,
      mode,
      crédit: b.levelsCompleted,
      gestes: l.actions,
      reprises,
      continus,
      max,
      interventions,
      empreinte: empreinte(séquence),
      révisions,
      consommées,
      retraits: trace?.recherches.reduce((s, p) => s + p.retraits, 0),
      réservation: trace?.réservation?.conflits,
    },
  };
}
export const expériences = {
  SS15: ['complet', 'sans-bca', 'sans-c06', 'sans-iv'],
  SS13: ['complet', 'sans-bca', 'sans-iv'],
  SS18: ['complet', 'sans-bca', 'sans-iv'],
  SS14: ['complet'],
  SS23: ['complet'],
};
export async function mesurer(dir, ref, jeux) {
  const résultats = [];
  for (const code of jeux) {
    const témoin = await rejouer(join(ref, code + '-F.jsonl'), code, 'F');
    résultats.push(témoin.bilan);
    let complet;
    for (const mode of expériences[code]) {
      const { bilan, séquence } = await rejouer(join(dir, code + '-' + mode + '.jsonl'), code, mode);
      if (mode === 'complet') complet = séquence;
      const autre = mode === 'complet' ? témoin.séquence : complet;
      const i = séquence.findIndex((s, j) => JSON.stringify(s) !== JSON.stringify(autre[j]));
      bilan.premierÉcart = i < 0 ? (séquence.length === autre.length ? null : séquence.length + 1) : i + 1;
      résultats.push(bilan);
    }
  }
  return résultats;
}
