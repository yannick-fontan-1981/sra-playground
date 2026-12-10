/** Compare two display projections of the same immutable campaign.
 * node scripts/summarize-sic-editorial-projection.mjs BEFORE_JSON AFTER_JSON BEFORE_ADMISSION_SHA AFTER_ADMISSION_SHA OUT_JSON OUT_MD [LOCAL_PROJECTION_JSON...]
 * All counts are display admission; this command never assigns quality ratings.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';

const [beforePath, afterPath, beforeAdmissionSha, afterAdmissionSha, jsonPath, markdownPath, ...localPaths] = process.argv.slice(2);
assert.ok(beforePath && afterPath && beforeAdmissionSha && afterAdmissionSha && jsonPath && markdownPath);
const read = path => { const encoded = readFileSync(path); return path.endsWith('.gz') ? gunzipSync(encoded) : encoded; };
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const beforeBytes = read(beforePath), afterBytes = read(afterPath);
const before = JSON.parse(beforeBytes), after = JSON.parse(afterBytes);
assert.equal(after.sourceSha, before.sourceSha);
assert.equal(after.runId, before.runId);
assert.deepEqual(after.counts, before.counts);
assert.match(beforeAdmissionSha, /^[a-f0-9]{40}$/); assert.match(afterAdmissionSha, /^[a-f0-9]{40}$/);
const fields = ['reason', 'expectation', 'result'], statuses = ['composed_qualified', 'prewritten', 'absent'];
const totals = counts => Object.fromEntries(statuses.map(status => [status, fields.reduce((sum, field) => sum + counts[field][status], 0)]));
const id = (row, field) => `${row.game}:${row.level}:${row.sequence}:${row.kind}:${field}`;
const priorFields = new Map(before.operations.flatMap(row => fields.map(field => [id(row, field), row.fields[field]])));
const changes = [];
for (const row of after.operations) for (const field of fields) {
  const key = id(row, field), previous = priorFields.get(key), current = row.fields[field];
  assert.ok(previous, key + ': same native operation required');
  if (previous.status !== current.status || previous.text !== current.text) changes.push({ id: key, game: row.game,
    level: row.level, sequence: row.sequence, kind: row.kind, channel: field, criterion: row.criterion,
    previous: { status: previous.status, text: previous.text, variant: previous.variant },
    current: { status: current.status, text: current.text, variant: current.variant }, locations: row.locations });
}
const perGame = Object.fromEntries(Object.entries(after.perGame).map(([game, value]) => [game, {
  actions: value.actions, recoveries: value.recoveries, operations: value.operations,
  channels: value.channels, total: totals(value.channels), allThreeQualified: value.allThreeQualified,
  nativeIndex: value.index,
}]));
const locals = localPaths.map(path => {
  const bytes = read(path), local = JSON.parse(bytes);
  assert.equal(local.nativeSourceSha, after.sourceSha);
  assert.equal(local.allRefusalsPreserved, true);
  const remote = after.operations.filter(row => row.game === local.game && row.kind === 'action');
  assert.equal(remote.length, local.actions);
  for (const row of remote) for (const channel of fields) {
    const retained = local.rows.find(example => example.level === row.level && example.sequence === row.sequence && example.channel === channel);
    assert.ok(retained);
    assert.equal(retained.status, row.fields[channel].status, `${retained.id}: remote/local display status`);
    assert.equal(retained.text, row.fields[channel].text, `${retained.id}: remote/local exact words`);
  }
  return { game: local.game, nativeSourceSha: local.nativeSourceSha, actions: local.actions,
    counts: local.counts, total: local.total, sourceProofSha256: local.sourceProofSha256,
    comparisonsSha256: local.comparisonsSha256, projectionSha256: sha256(bytes),
    exactLocalAndRemoteDisplayAgreement: true, acceptedButNotAdmitted: local.acceptedButNotAdmitted,
    refusedFieldCount: local.refusedFields.length, allRefusalsPreserved: true };
});
const result = { schema: 'sic.editorial-admission-projection-comparison.v1', nativeSourceSha: after.sourceSha,
  runId: after.runId, beforeAdmissionSha, afterAdmissionSha,
  scope: 'All retained remote campaign actions and recoveries. Separate local native proofs are compared without relabelling them as campaign receipts. This is a mechanical display projection, not human review or replay.',
  counts: after.counts, fields: after.counts.operations * 3,
  before: { channels: before.channels, total: totals(before.channels), proofIndexSha256: sha256(beforeBytes),
    registrySha256: sha256(read(join(dirname(beforePath), 'explanation-channels-registry.json'))) },
  after: { channels: after.channels, total: totals(after.channels), proofIndexSha256: sha256(afterBytes),
    registrySha256: sha256(read(join(dirname(afterPath), 'explanation-channels-registry.json'))),
    allThreeQualified: Object.values(perGame).reduce((sum, game) => sum + game.allThreeQualified, 0) },
  changedFields: changes, localProofs: locals, perGame,
  nativeOperationsWithNoComposedWhy: after.counts.operations - after.channels.reason.composed_qualified - after.channels.reason.structured_qualification_pending,
  caveats: ['The historical campaign used its frozen pre-review registry; its qualification failure is unchanged.',
    'The absence of empty display fields does not imply that dynamic sentences exist or are reviewed.',
    'White status requires the exact independently attested wording as well as the existing semantic and evidence guards.',
    'No numerical quality rating is inferred from these counts.'],
};
writeFileSync(jsonPath, JSON.stringify(result, null, 2) + '\n');
const names = { reason: 'Why', expectation: 'Check', result: 'Observed' };
const lines = ['# Candidate F — projection des admissions sur les traces conservées', '',
  `Source native : \`${result.nativeSourceSha}\`, run \`${result.runId}\`.`, '',
  `Admission avant correction : \`${beforeAdmissionSha}\`. Admission avec garde exacte : \`${afterAdmissionSha}\`.`, '',
  `Les **${result.counts.actions} actions et ${result.counts.recoveries} récupérations** des **${Object.keys(perGame).length} jeux** sont projetées, soit **${result.fields} champs**. Aucun nouveau rejeu, aucune nouvelle note, aucune approbation éditoriale ne sont créés par ce calcul.`, '',
  '| Champ | Blanc avant | Blanc après | Orange après | Absent après |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...fields.map(field => `| ${names[field]} | ${before.channels[field].composed_qualified} | ${after.channels[field].composed_qualified} | ${after.channels[field].prewritten} | ${after.channels[field].absent} |`),
  `| **Total** | **${result.before.total.composed_qualified}** | **${result.after.total.composed_qualified}** | **${result.after.total.prewritten}** | **${result.after.total.absent}** |`, '',
  `${result.after.allThreeQualified} opérations ont les trois champs blancs. **${result.nativeOperationsWithNoComposedWhy} actions restent sans raison dynamique** : leur raison héritée orange remplit le champ. Zéro champ absent à l'écran ne signifie donc pas zéro lacune dynamique.`, '',
  '## Admission inter-jeux suspendue', '',
  'La garde précédente associait des faits et une forme de phrase à une revue SPOR, puis admettait quatre formulations liées à des couleurs et positions différentes dans CATR/CONN. Ces quatre textes n’avaient pas leur propre comparaison éditoriale. La garde courante vérifie aussi la phrase exacte du reçu relu, son empreinte et son canal. Les choix du moteur restent inchangés.', '',
  '| Action | Champ | Ancienne variante ayant débordé | Statut courant |',
  '| --- | --- | --- | --- |',
  ...changes.map(row => `| ${row.game} L${row.level}, action ${row.sequence} | ${names[row.channel]} | \`${row.previous.variant}\` | ${row.current.status} |`), '',
  '## Relectures locales et campagne distante', '',
  'Les projections locales ci-dessous conservent leurs jugements déjà acquis. Chaque texte affiché et chaque statut correspondent aussi à l’action homologue de la campagne F. Cette égalité ne remplace pas une relecture des 106 autres jeux.', '',
  '| Jeu | Actions locales | Blanc | Orange | Absent | Refus conservés | Avis favorables encore suspendus |',
  '| --- | ---: | ---: | ---: | ---: | ---: | --- |',
  ...locals.map(local => `| ${local.game} | ${local.actions} | ${local.total.composed_qualified} | ${local.total.prewritten} | ${local.total.absent} | ${local.refusedFieldCount} | ${local.acceptedButNotAdmitted.join(', ') || 'Aucun'} |`), '',
  '## Couverture par jeu', '',
  'Les comptes comprennent les récupérations dans leur jeu. Les notes et leurs cinq sous-notes restent dans `candidate-f-explainability.md`, avec leur propre source et portée de relecture.', '',
  '| Jeu | Actions | Récupérations | Why blancs | Check blancs | Observed blancs | Blanc total | Orange | Absent |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...Object.entries(perGame).map(([game, row]) => `| ${game} | ${row.actions} | ${row.recoveries} | ${row.channels.reason.composed_qualified} | ${row.channels.expectation.composed_qualified} | ${row.channels.result.composed_qualified} | ${row.total.composed_qualified} | ${row.total.prewritten} | ${row.total.absent} |`), '',
  '## Reproduction', '',
  'Exécuter `scripts/sic-explanation-channels-audit.mjs` sur l’extraction vérifiée de F avec chacun des deux SHA d’admission, dans deux répertoires de sortie distincts. Le projecteur vérifie les empreintes des 109 index, les dénominateurs, la source gelée et les preuves disponibles. Comparer ensuite les deux `explanation-channels-proof-index.json` avec `scripts/summarize-sic-editorial-projection.mjs`. Les trois projections locales sont produites par `scripts/project-sic-native-editorial-admission.mjs` à partir des paquets natifs et comparaisons conservés.', '',
  `Empreinte du registre projeté avant/après et empreintes de tous les fichiers de preuve : voir le JSON associé. L’empreinte du résultat détaillé après correction est \`${result.after.proofIndexSha256}\`.`, '',
];
writeFileSync(markdownPath, lines.join('\n'));
console.log(JSON.stringify({ games: Object.keys(perGame).length, fields: result.fields,
  before: result.before.total, after: result.after.total, changedFields: changes.map(row => row.id),
  localProofs: locals.map(local => local.game) }));
