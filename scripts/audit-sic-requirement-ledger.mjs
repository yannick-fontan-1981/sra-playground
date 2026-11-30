/** Complete accounting for the published marker vocabulary, without a game load. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const [output, markerMatrix] = process.argv.slice(2);
assert.ok(output);
const atlas = JSON.parse(await readFile(markerMatrix ?? new URL(
  '../docs/diagnostics/sic-plan-arbitration/cycle-28-matrice-indicateurs-ss10-ss25.json', import.meta.url), 'utf8'));

const contracts = [
  ['Commande et liaison', 'Conserver le même plateau et modifier le contrôleur ou le geste possible. Exiger un déplacement attribué au bon sujet et la consommation de sa nouvelle pose.',
    'phase:walk select'],
  ['État de pression et accès', 'Modifier seulement le poids ou son détenteur. Vérifier le changement de phase du même accès, puis l’admission ou le refus du trajet. Refaire le test avec une alternative au poids initial.',
    'control_released gate_closes gate_opens gate_used_after_opening phase:gate press:bard press:merchant press:mirrors press:monsters press:stones press:thief press:warrior press:wizard'],
  ['Maintien et sous-but', 'Retirer le remplaçant, intervertir libération et relève ou retirer l’obligation de quitter provisoirement un but. Exiger une suite qui prend en compte l’invariant pendant toute l’interruption.',
    'holder_changes_after_release holder_changes_continuously leave_goal_temporarily'],
  ['Transport local et attribution', 'Changer seulement le sujet ou l’espace libre aval à commande égale. Mesurer tous les déplacements, distinguer le contrôleur des corps transportés, puis vérifier la décision qui consomme le résultat.',
    'move_mirror passive_hero phase:pull phase:push pull:hero pull:mirror pull:stone push push_chain push_hero'],
  ['Trajets optiques', 'Conserver départ et inventaire et changer une orientation, l’ordre des obstacles ou la première cible. Mesurer la trajectoire ou le blocage puis rendre obligatoire la consommation du transfert.',
    'bent_swap phase:reflect phase:swap reflect:monster reflect:stone reflect_hero reflect_several_heroes swap:monster swap:stone swap_hero'],
  ['Appui et durée', 'Garder la destination et modifier un seul appui ou sa phase. Exiger un changement de traversée, et revalider le fait si le support est déplacé ou si la vue est restaurée.',
    'created_support mobile_support phase:platform platform_appears platform_withdraws use_conditional_platform use_support'],
  ['Cascade et conséquences', 'Modifier une condition de déclenchement à même geste. Comparer les phases ordonnées et chaque destinataire, puis le trajet admis après les effets automatiques.',
    'monster_removed phase:combat phase:crush phase:piston piston:mirror piston:monster piston:stone piston_hero'],
  ['Champ et sélectivité', 'Comparer même commande et même scène à un sujet près, à la portée ou hors de portée. Vérifier les mobilités et immobilités et utiliser le retour dans une prochaine décision.',
    'phase:song song:monster song:stone song:support song_hero song_near_stationary_peer'],
];

const byMarker = new Map();
for (const [family, counterexample, names] of contracts) {
  for (const id of names.split(' ')) {
    assert.ok(!byMarker.has(id), id + ' has two owners');
    assert.ok(Object.hasOwn(atlas.markers, id), id + ' is outside the published inventory');
    byMarker.set(id, { family, counterexample });
  }
}
assert.equal(byMarker.size, Object.keys(atlas.markers).length);
const markers = Object.entries(atlas.markers).map(([id, data]) => ({
  id, ...byMarker.get(id), occurrences: data.occurrences,
  status: data.localEvidence ? 'local_certificate' : 'certificate_required',
  evidence: data.localEvidence,
}));
const levels = atlas.levels.map(row => ({
  game: row.game, level: row.level, marked: row.observed.length, locallyCertified: row.locallyCertified.length,
  pending: row.observed.filter(marker => !row.locallyCertified.includes(marker)),
  orderedLevelObligations: 'not_established_by_published_inventory',
}));
assert.equal(levels.length, 128);
const known = markers.filter(row => row.status === 'local_certificate');
const covered = known.reduce((sum, row) => sum + row.occurrences, 0);
const pairs = markers.reduce((sum, row) => sum + row.occurrences, 0);
assert.equal(covered, atlas.summary.locallyCertifiedLevelMarkerPairs);
assert.equal(pairs, atlas.summary.observedLevelMarkerPairs);
assert.equal(levels.reduce((sum, row) => sum + row.pending.length, 0), pairs - covered);
const summary = {
  inventoriedLevels: levels.length,
  classifiedMarkerKinds: markers.length, publishedMarkerKinds: Object.keys(atlas.markers).length,
  locallyCertifiedKinds: known.length, pendingKinds: markers.length - known.length,
  pairs, locallyCertifiedPairs: covered, pendingPairs: pairs - covered,
  exhaustiveNeedDenominator: null, completeLevelCertificatesInLinkedReceipts: 0,
};
const lines = rows => rows.map(row => '    ' + JSON.stringify(row)).join(',\n');
await writeFile(output, '{\n  "summary": ' + JSON.stringify(summary) + ',\n  "markers": [\n' + lines(markers)
  + '\n  ],\n  "levels": [\n' + lines(levels) + '\n  ]\n}\n');
console.log(JSON.stringify(summary));
