// Verify this historical verdict. Never calls the agent or supplies a prefix.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {data} from './relecture.mjs';
import {annotate} from './reserve/controle.mjs';
import {observeVisibleScope} from '../../../../src/sic/observed-group-effects.ts';
import {digest} from './session.mjs';

const file=new URL('journal.md',import.meta.url);
const a=data['A-all'], b=data['B-all'];
const facts=s=>s.t.step.resolutionExplanation.choice.facts;
const byAction=d=>d.steps.map(s=>[s.xy,s.t.family,s.t.plan.strategy,s.t.step.resolutionExplanation.why,
  s.t.step.resolutionExplanation.expected]);
const shots=s=>s.map(x=>x.index);
const identical=(p,q)=>assert.equal(JSON.stringify(p)===JSON.stringify(q),true);
const summary=[];
for(const [label,d] of Object.entries(data)){
  const {variant,steps,views,acts,calls,end}=d;
  assert.equal(steps.length,55);
  assert.deepEqual(byAction(d),byAction(a));
  assert.equal(end.credit,Number(variant==='A'));
  const journal=annotate(variant,acts);
  const readings=journal.filter(t=>t.lecture);
  assert.deepEqual(shots(readings.filter(t=>t.lecture.demandee)),[1,17,27,31,34,38]);
  assert.deepEqual(shots(readings.filter(t=>!t.lecture.demandee)),[6,20,29,47]);
  assert.equal(journal.filter(t=>t.type==='inactif').length,33);
  assert.equal(journal[7].apres,'pupitre');
  assert.deepEqual(shots(journal.filter(t=>t.premiereOuverture)),[52]);
  assert.deepEqual(shots(journal.filter(t=>t.soumission)),[55]);
  const reply=journal[54].soumission;
  assert.deepEqual([reply.choix,reply.etat,reply.correcte],['gauche',end.state,!!end.credit]);
  for(const n of [52,54]) identical(views[n].packet,a.views[n].packet);
  assert.equal(views[52].image,views[54].image);
  for(const s of steps){
    assert.equal(s.changes.length===0,journal[s.n-1].type==='inactif');
    assert.equal(s.t.ticket.actionIndex,0);
    assert.equal(s.t.selection.selected,'explore_available_inputs');
    assert.deepEqual(s.cells,[]);
    assert.deepEqual([s.layout,s.scene,s.candidate],[null,null,null]);
    assert.deepEqual([s.t.memory,s.r.memory],[{},{}]);
    assert.ok(!s.t.plan.coherenceForecast);
  }
  const order=d.init.groups.find(group=>group.id==='explore_available_inputs').families;
  assert.ok(order.indexOf('sic_learn_visible_group_effects')>=0 &&
    order.indexOf('sic_learn_visible_group_effects')<order.indexOf('sic_measure_and_match'));
  const counts={};
  for(const s of steps) counts[s.t.family]=(counts[s.t.family]??0)+1;
  assert.deepEqual(counts,{sic_learn_visible_group_effects:16,sic_public_input_exploration:17,
    sic_test_prepared_effects:21,sic_test_observed_compositions:1});
  const native={propose:39,observePublicOutcome:55,locateDisplays:55,wells:55,layouts:0,
    observeLinks:0,compareExpectations:0,learn:0,acceptMeasurement:0};
  for(const [name,k] of Object.entries(native)) assert.equal(calls[name],k,name);

  const first=steps[0],scope=observeVisibleScope(views[0].packet.frame);
  assert.equal(first.objects,137);
  assert.deepEqual(first.t.plan.need.subjects,[scope.universe_ref]);
  assert.deepEqual(scope.boxes,[[3,16,23,16],[40,16,60,16],[3,29,23,29],[40,29,60,29]]);
  const p=facts(first);
  assert.equal(p.hypothesis,'one_member_causes_global_response');
  assert.equal(p.basis,'dense_probe');
  assert.equal(p.compared.length,12);
  assert.deepEqual(p.compared.slice(0,2).map(o=>[o.point,o.group,o.density]),
    [[[10,48],[1,3],3.1],[[52,48],[2],3.1]]);
  assert.deepEqual(first.xy,[10,48]);
  assert.equal(first.r.outcome.matched,null);
  assert.equal(first.changes.length,2523);

  const centres=facts(steps[27]).comparison.nearestAlternatives.slice(1).map(o=>o.action);
  assert.deepEqual(centres,variant==='A'?['ACTION6:31,34','ACTION6:31,42']:['ACTION6:27,38','ACTION6:35,38']);
  for(const c of centres) {
    const [x,y]=c.split(':')[1].split(',').map(Number);
    assert.equal(views[27].packet.frame[y][x],11);
  }
  assert.deepEqual(steps[27].xy,[31,56]);
  assert.equal(facts(steps[51]).rule,'unmeasured_control_at_reachable_configuration');
  const probe=facts(steps[52]),last=steps[54];
  assert.deepEqual(probe.chosen.score,probe.alternative.score);
  assert.deepEqual(probe.alternative.command.data,last.t.ticket.data);
  assert.deepEqual([facts(last).phase,facts(last).a,facts(last).b,facts(last).refs],
    ['prepare','ACTION6:16,29','ACTION6:48,2',[54]]);
  assert.deepEqual(last.t.plan.need.evidence,[steps[53].r.outcome.observation_ref,steps[52].r.outcome.observation_ref]);
  summary.push({label,clicks:end.sent,credit:end.credit,state:end.state,firstReply:reply.choix,
    aperture:views[52].hash,beforeReply:views[54].hash,activeSeconds:end.activeSeconds});
  d.annotations=journal;
}
for(const v of ['A','B']) identical(data[v+'-all'].views,data[v+'-without-value'].views);
const changed=[];
for(let i=0;i<55;++i){
  const x=a.views[i],y=b.views[i];
  if(x.hash===y.hash){identical(x.packet,y.packet);continue;}
  changed.push(i);
  assert.equal(a.annotations[i-1].apres,'goutte');
  const diff=x.packet.frame.flat().flatMap((color,j)=>color===y.packet.frame[j>>6][j%64]?[]:[j]);
  assert.equal(diff.length,124);
  assert.ok(diff.every(j=>j%64>=24&&j%64<=38&&(j>>6)>=31&&(j>>6)<=45));
  const {frame,frames,...other}=x.packet;
  assert.deepEqual({...other,frame:y.packet.frame,frames:y.packet.frames},y.packet);
}
assert.deepEqual(changed,[1,2,3,4,17,18,27,31,34,35,36,38]);
const lines=[
  '# Journal des quatre sessions',
  '',
  'Une ligne par rang commun aux quatre parcours. Les commandes, familles, stratégies, textes Why et Check concordent. Les rôles du jeu viennent du contrôleur de la cible après exécution. Les coordonnées partent de zéro. Les empreintes montrent les 12 premiers chiffres hexadécimaux du paquet public **après** le geste. Les deux retraits répètent exactement les observations de leur variante.',
  '',
  'Empreinte SHA-256 de la liste des 55 commandes en coordonnées JSON compactes, `'+digest(a.acts)+'`. [Reçus bruts](recus/index.json) · [Bilan](README.md)',
  '',
  '| Clic | x,y | Stratégie exécutée | Effet réel dans le jeu | Pixels modifiés A / B | Paquet A | Paquet B |',
  '| ---: | --- | --- | --- | ---: | --- | --- |',
];
const effect=o=>o.lecture?'lecture '+o.provenance+' '+o.lecture.valeur:
  o.soumission?o.soumission.choix+' '+o.soumission.etat:
  o.type==='retour'?'retour après '+o.provenance:o.type;
for(const s of a.steps) {
  const i=s.n-1,p=effect(a.annotations[i]),q=effect(b.annotations[i]);
  lines.push('| '+[s.n,s.xy.join(','),'`'+s.t.plan.strategy+'`',p===q?p:'A '+p+' / B '+q,
    s.changes.length+' / '+b.steps[i].changes.length,a.views[s.n].hash.slice(0,12),b.views[s.n].hash.slice(0,12)].join(' | ')+' |');
}
const journal=lines.join('\n')+'\n';
if(process.argv.includes('--journal')) process.stdout.write(journal);
else {
  assert.equal(readFileSync(file,'utf8'),journal);
  console.log(JSON.stringify({sessions:summary,steps:220,changedBeforeReply:changed,trajectory:digest(a.acts)},null,2));
}
