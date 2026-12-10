// Node 24. Travail hors ligne sur les images de l'analyse 01. Aucun fichier du moteur n'est écrit.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../../../../../', import.meta.url);
const here = name => new URL(name, import.meta.url);
const read = name => JSON.parse(readFileSync(here(name), 'utf8'));
const packet = read('donnees.json');
function verified(path, expected) {
  const b = readFileSync(new URL(path, root));
  const hash = createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
  assert.equal(hash, expected, 'Fichier différent du témoin figé : ' + path);
  return b.toString('utf8');
}
const files = Object.fromEntries(Object.entries(packet.blobs).map(([p,h]) => [p,verified(p,h)]));
const { rows } = JSON.parse(verified(packet.reconstruction.path, packet.reconstruction.blob));
const engine = 'src/sic/logic-cascade.ts';
const { readCascade, chooseCascade, measureLogicCascade } = await import(new URL(engine,root));
const { measureNativeObservation, publicFrameHash } = await import(new URL('src/logos-engine/v6-native-observer.ts', root));
const native = packet.actions.filter(x => x.level === 5);
assert.deepEqual(native.map(x => x.sequence), [17,18,19,20,21]);
const first = rows[0].frame;
const obs = await measureNativeObservation({frame_rows:first,frame_hash:await publicFrameHash(first),
  level:5,levels_completed:4,state:'NOT_FINISHED',available_action_refs:['ACTION6']},0,'analyst-logi-l5');
const layout = measureLogicCascade(obs, first);
assert.equal(layout.gates.length, 3);
assert.equal(layout.terminals.length, 3);

// Un seul point de filtrage change dans la copie. Le calcul du score et le tri restent ceux du dépôt.
// Le tableau capturé contient toutes les options avant le tri. Les visites gardent tous les échantillons.
function replaceOnce(s, a, b) {
  assert.equal(s.split(a).length, 2, 'Point de mesure introuvable ou multiple : ' + a);
  return s.replace(a, () => b);
}
let code = replaceOnce(files[engine], "'../logos-engine/v6-coupled-displays.ts'",
  JSON.stringify(new URL('src/logos-engine/v6-coupled-displays.ts',root).href));
code = replaceOnce(code, 'gateHypotheses(rows, layout, samples, index)',
  'gateHypotheses(rows, layout, (mask & (1 << index)) ? samples : samples.slice(0,-1), index)');
code = replaceOnce(code, '  goals.sort(', '  measured = goals.map(g => ({...g}));\n  goals.sort(');
code += '\nlet mask = 7; export let measured = []; export function useMask(m) { mask = m; }\n';
const temp = mkdtempSync(join(tmpdir(), 'sic-logi-'));
const report = {scope: 'LOGI L5 · choix isolé sur cinq images reconstruites, budget analytique 80 − indice',
  engineBlob: packet.blobs[engine], decisions: [], filtersA21: []};
try {
  const path = join(temp,'controls.ts');
  writeFileSync(path,code);
  const instrument = await import(pathToFileURL(path));
  const samples = [];
  for (const [i, expected] of native.entries()) {
    // Seuls les pixels précédant la décision sont utilisés. Aucune règle cachée ni image de victoire.
    const frame = rows[i].frame;
    assert.equal(createHash('sha256').update(JSON.stringify(frame)).digest('hex'), expected.beforeSha256);
    if (i) assert.equal(native[i-1].afterSha256, expected.beforeSha256);
    const current = readCascade(frame,layout);
    assert.deepEqual(current,expected.reading);
    samples.push(current);
    const args = [frame,layout,samples,current,[],80-i];
    const actual = chooseCascade(...args);
    assert.deepEqual(actual,expected.choice);
    const measure = mask => {
      instrument.useMask(mask);
      const response = instrument.chooseCascade(...args);
      return {response,options:instrument.measured};
    };
    const full = measure(7);
    assert.deepEqual(full.response,actual);
    const options = items => items.map(g => [g.setting,g.distance]);
    const same = alt => assert.deepEqual(options(alt.options), options(full.options));
    const brief = x => ({goal:x.ranking.goalSetting, next:x.setting, hypotheses:x.hypotheses});
    const without = i ? measure(0) : null;
    if (without) same(without);
    report.decisions.push({action:expected.sequence,frameSha256:expected.beforeSha256,
      current:current.setting,compared:actual.settingsCompared,normal:brief(actual),
      withoutLatest:without ? brief(without.response) : null});
    if (expected.sequence !== 21) continue;
    assert.equal(actual.settingsCompared,27);
    for (let mask=0; mask<8; mask++) {
      const trial = measure(mask);
      same(trial);
      const score = target => trial.options.find(g => g.setting===target).score;
      report.filtersA21.push({models:[1,2,3].filter(n => mask & (1 << (n-1))),
        ...brief(trial.response), score19:score(19), score21:score(21)});
    }
  }
} finally {
  rmSync(temp,{recursive:true,force:true});
}
assert.equal(report.filtersA21.length,8);
assert.equal(report.filtersA21[0].goal,19);
assert.equal(report.filtersA21[7].goal,21);
if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else {
  assert.deepEqual(report,read('reference.json'));
  console.log('LOGI L5 · 5 images et 5 choix conformes · 4 retraits contrôlés · 8 combinaisons à A21 · 27 options identiques.');
}
