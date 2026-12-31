import test from 'node:test';
import assert from 'node:assert/strict';
import {briefing,currentTags} from '../../scripts/unified/archetype-briefing.mjs';
import {verify} from '../../scripts/unified/meaning-transfer.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Briefing uses the approved reference, every research chapter and all fourteen questions',()=>{
  const recent=currentTags();
  assert(recent.includes('U591z'));
  const file=briefing(),check=read('docs/unified/evidence/'+recent.at(-1)+'-verdict.json');
  assert(file.includes(check.source.slice(0,9)));
  assert.equal(file.match(/<details>/g).length,6);
  assert.equal(file.split('aria-label="Fonctions exécutées par question"')[1].split('<tbody>')[1].split('</tbody>')[0].match(/<tr>/g).length,14);
  assert(!file.includes('{{'));
  assert(!/<script|<iframe|http:\/\//i.test(file));
  assert(!file.includes('undefined'));
});
test('The reduced intensity is separate and controls exist for every declared presentation',()=>{
  const a=read('docs/unified/evidence/U593k-controls.json.gz');
  verify(a);
  assert.equal(a.pair,false);
  assert.equal(a.trials.length,36);
  assert.equal(a.blocked.length,0);
  assert.equal(a.contrasts.length,18);
  assert(a.contrasts.every(v=>v.same&&!v.won&&!v.paid));
  assert(a.trials.filter(t=>t.salt==='narrow').every(t=>t.openings.every(o=>o.labels<=2)));
  assert.equal(a.results.checked,3490);assert.equal(a.results.images,25982);
});

test('The isolated reader uses the archived comparisons, separate from the pilot and blind jury',async()=>{
  const {development,developmentStatus}=await import('../../scripts/unified/archetype-progress.mjs');
  const {lines,pilots,checks}=development();
  const until=lines.slice(0,lines.findIndex(t=>t.id==='U670')+1);
  assert.equal(until.at(-1).native.won,53);
  const preparation=lines.find(t=>t.id==='U672');
  assert.equal(preparation.native.won,54);
  assert.equal(preparation.views.won,484);
  const casting=lines.find(t=>t.id==='U673');
  assert.deepEqual([casting.native.won,casting.views.won],[55,491]);
  const mobility=lines.find(t=>t.id==='U674');
  assert.deepEqual([mobility.native.won,mobility.views.won],[56,497]);
  const stock=lines.find(t=>t.id==='U677');
  assert.deepEqual([stock.native.won,stock.views.won,stock.views.gained,stock.views.lost],[56,509,12,0]);
  const rowU679=lines.find(t=>t.id==='U679');
  assert.deepEqual([rowU679.native.won,rowU679.views.won,rowU679.views.gained,rowU679.views.lost],[56,514,5,0]);
  const status=developmentStatus({lines:until,pilots,checks});
  assert(status.intro.includes('SS06 +5'));
  assert(!status.intro.includes('SS05'));
  assert(status.controls.includes('U667w (privation) donne 38/80'));
  assert.deepEqual(checks.filter(t=>t.id==='U676k').map(r=>[r.won,r.commands]),[
    [80,4193],[80,4165],[79,4197]]);
  assert.deepEqual(until.slice(-3).map(r=>r.native.won),[51,43,53]);
  assert.deepEqual(checks.filter(t=>t.id==='U680w').map(t=>[t.won,t.commands]),[[40,2632]]);
  assert.deepEqual(checks.filter(t=>t.id==='U683n').map(t=>[t.won,t.commands]),[[41,2548]]);
  assert.deepEqual(pilots.map(t=>t.won),[80,39]);
  const r=lines.find(t=>t.id==='U658');
  assert.deepEqual([r.native.won,r.views.won,r.native.actions,r.views.actions],[46,435,2191,20310]);
  assert.equal(r.native.source,r.views.source);
  assert.deepEqual(r.views.changes,[['SS10',1],['SS10',1],['SS10',1]]);
  const html=briefing();
  assert(html.includes(r.id)&&html.includes(r.label));
  const block=html.split('aria-label="Mesures du pilote sur les dix jeux de développement"')[1].split('</table>')[0];
  assert.equal(block.split('<tr').length-1,1+pilots.length+checks.length);
  for(const row of checks)assert(block.includes(row.id)&&block.includes(row.mode));
  assert(block.includes('U676k-model.json.gz')&&block.includes('79/80'));
  assert.equal(html.split('Sur les neuf jeux de contrôle').length-1,1);
  assert(!block.includes('neuf jeux'));
});
