// Micro-test de la fonction de correspondance. Aucun lancement de partie.
// Node 24. Les étiquettes de jeu ci-dessous sont synthétiques et restent hors du moteur.
import { explainSuccess, otherSituations } from '../../../../src/sic/coherence-transfer.ts';
import assert from 'node:assert/strict';

const motif = (a, b) => ['C11', 'C17'].map((rule) => [{ rule, sites: [a, b] }]);
const source = motif(4, 8).map((claims, i) => ({ claims, receipt: 'r' + i }));
const proofs = explainSuccess('A-obs1', source, 'credit');
assert.equal(proofs.length, 1);
assert.equal(proofs[0].relation, 'restore_control');
const apply = (id, seq) => otherSituations(proofs, id, seq).length;
const renamed = motif(7, 23);
const results = {
  sansCredit: explainSuccess('A-obs1', source).length,
  memeObservation: apply('A-obs1', renamed),
  memeJeuAutreObservation: apply('A-obs2', renamed),
  autreJeu: apply('B-obs1', renamed),
  ordreInverse: apply('B-obs1', renamed.toReversed()),
  lienRompu: apply('B-obs1', [renamed[0], motif(7, 24)[1]]),
};
assert.deepEqual(Object.values(results), [0, 0, 1, 1, 0, 0]);

// Proposition de garde en laboratoire. Dans le moteur, filtrer les épisodes
// AVANT de construire les index ou d'apprendre les statistiques du pli.
// Toutes les origines d'un résumé doivent être connues et admissibles.
function admissible(origins, target, byFamily = false) {
  return Boolean(
    target?.game &&
      (!byFamily || target.family) &&
      origins?.length &&
      origins.every(
        (o) => o?.game && o.game !== target.game && (!byFamily || (o.family && o.family !== target.family)),
      ),
  );
}
const a = { game: 'A', family: 'alpha' },
  b = { game: 'B', family: 'alpha' },
  c = { game: 'C', family: 'beta' };
assert.equal(admissible([a], a), false);
assert.equal(admissible([b], a), true);
assert.equal(admissible([b], a, true), false);
assert.equal(admissible([c], a, true), true);
assert.equal(admissible([c, a], a), false);
assert.equal(admissible([], a), false);
assert.equal(admissible([{}], a), false);
assert.equal(admissible([{ game: 'C' }], a, true), false);
console.log({ correspondances: results, gardeExperimentale: '8 contrôles réussis' });
