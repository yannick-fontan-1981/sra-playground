// Examiner-only ledger. Pairing or deducing an effect here cannot
// create a question, preference or action in any student.
import assert from 'node:assert/strict';
import {read,digest} from '../harness.mjs';
import {startup} from './cross-origin.mjs';
import {auditSet,contrastBatch} from './cross-readings.mjs';
import {gather,path} from '../relational/scope-study.mjs';
import {table,aggregate,paired} from '../relational/pulse-study.mjs';
const test=(name,gz=true)=>read('docs/unified/evidence/'+name+(gz?'.json.gz':'.json'));
const sources={
  U864b:[['CATL','unclassified nomark dimensions immediate'],
    ['HOLE','neither unclassified nomark parts setting dimensions immediate shadow nochoice local direct']],
  U868b:[['HOLE','unplanned independent withdrawn'],
    ['MIND','neither unplanned independent withdrawn pooled simple direct quantities allocation availability']],
  U870b:[['MIND','neither firstaxis secondaxis'],
    ['THER','neither firstaxis secondaxis local extent projection fixed ordered opposite direct']]
};

function historical(){
  const batches=Object.entries(sources).map(([tag,arms])=>contrastBatch(tag,arms));
  const pairs=batches.flatMap(t=>t.pairs);
  const select=(k,arm)=>pairs.find(t=>t.code===k&&t.arm===arm);
  const summary=[];
  for(const [name,x,y]of [['HOLE','parts','setting'],['MIND','allocation','availability'],
    ['THER','projection','extent']]){
    const [d,a,b]=['neither',x,y].map(key=>select(name,key));
    for(const t of [a,b])assert.deepEqual(t.full,d.full);
    const [s00,s10,s01,s11]=[d.control.won,a.control.won,b.control.won,d.full.won];
    const interaction=s11-s10-s01+s00;
    summary.push({name,x,y,arms:[s00,s10,s01,s11],interaction,
      firstUnlock:s11>0&&!(s00||s10||s01),later:Math.max(0,s11-Math.max(s00,s10,s01)-1)});
  }
  for(const [code,arm,start,gain]of [['HOLE','unclassified',1,6],['HOLE','nomark',1,6],
    ['MIND','withdrawn',81,1],['MIND','independent',81,1],
    ['THER','local',2,6],['THER','firstaxis',4,4],['THER','secondaxis',1,6]]){
    const d=select(code,arm);assert.equal(d.start.at,start);assert.equal(d.delta,gain);
  }
  assert.equal(select('MIND','pooled').delta,0);
  assert.deepEqual(select('HOLE','unclassified').removed,['distinction/derive']);
  assert.deepEqual(select('HOLE','nomark').removed,['designation/correspond']);
  const choice=select('THER','ordered');
  assert.equal(choice.start.at,1);assert.equal(choice.comparableBefore,true);
  assert.deepEqual(choice.start.tested.spent,choice.start.reference.spent);
  assert.equal(choice.delta,0);assert.equal(choice.full.steps,choice.control.steps);
  assert.deepEqual(choice.alternative,{noDiscrimination:true});
  assert.equal(choice.control.spent.edges-choice.full.spent.edges,9260);
  assert.equal(choice.control.spent.probes-choice.full.spent.probes,3);
  assert.deepEqual(choice.firstRead.enabled,['prefix']);
  assert.deepEqual(choice.firstRead.removed,['prefix','single']);
  const files=batches.map(q=>q.files);
  const classifier=files[0]['descriptive-classes'],preparation=files[1]['prepared-contrast'];
  assert(classifier&&preparation&&files[2]['finite-allocations']);
  assert(files.every(g=>g['descriptive-classes']===classifier));
  assert.equal(files[2]['prepared-contrast'],preparation);
  return {batches,summary};
}

function interpret(){
  const map=test('U871a-directions',false);
  const {initial,stages}=map;
  const a=stages['U846b-native'],b=stages['U868b-general'];
  assert.deepEqual([initial.LS20.controls.model.won,initial.LS20.controls.single.won,
    initial.LS20.controls.single.firstChange],[1,0,5]);
  for(const id of ['LS19','LS20']){
    const p=a[id],s=p.comparisons;
    assert.equal(s.strict.hash===p.reference.hash,id==='LS20');
  }
  const l=a.LS19;
  assert.equal(l.comparisons.stubborn.first.at,9);
  assert.equal(l.reference.won,l.comparisons.stubborn.won);
  const changed=b.LS19.support.changes[0];
  assert.deepEqual([changed.at,changed.active,changed.returned,changed.transformations],[20,6,5,0]);
  const sensor=test('U869a-reception'),chain=test('U869a-itineraries');
  const rewi=chain.measured.find(x=>x.code==='REWI');
  const first=[...Map.groupBy(rewi.events,e=>e.level).values()].map(es=>es[0]);
  assert.equal(first.length,6);
  assert(first.every(e=>!e.pixels&&e.sameMenu&&!e.credit));
  assert.equal(sensor.tests.length,29);assert.equal(sensor.exact.failures,6);
  return {group:initial,refusals:a,cardinality:b.LS19.support,
    timing:{REWI:first,DICO:{questions:sensor.tests.length,minimum:sensor.exact.failures,
      ambiguous:sensor.exact.ambiguous,classes:sensor.exact.classes}}};
}

export function internal(){
  const u=test('U863b-choices'),m=test('U866b-comparison');
  const {full:f,deprived:d}=u.outcomes;
  const square=[d.blind,d.active,f.blind,f.active].map(r=>r.answers);
  const [n,p,t,b]=square;
  assert.deepEqual(square,[28,239,448,448]);
  assert.equal(b-t-p+n,u.interaction.answers);
  const extra=p-n,extraCost=f.active.transitions-f.unconditional.transitions;
  assert.equal(extraCost,18606);
  const trajectories=m.report.total;
  const {active,immediate,information}=trajectories;
  assert.deepEqual([active.qualified.at(-1),immediate.qualified.at(-1),information.qualified.at(-1)],
    [204,118,232]);
  const parts=[0,1,2,3].map(i=>read(path(i)));
  const faithful=gather(parts,d=>d.group!=='silent');
  const adverse=gather(parts,d=>d.group==='silent');
  assert.deepEqual([faithful.kept.aggregate.joint,faithful.prior.aggregate.joint,
    adverse.kept.aggregate.wrong],[159,150,22]);
  const list=table();
  const record=k=>({rule:aggregate(list,k,t=>t.group==='Z'),
    correction:aggregate(list,k,t=>t.group==='corrected')});
  const remedy={before:record('inherited'),after:record('after'),
    pairs:paired(list,'after','inherited',t=>t.group==='Z'),
    onNew:paired(list,'after','inherited',t=>t.group==='corrected')};
  assert.equal(remedy.pairs.losses,96);
  return {comparison:{source:m.source,active,immediate,information},
    revision:{source:parts[0].source,faithful,adverse},
    checking:{source:u.domain,square,extra,extraCost,
      interaction:u.interaction.answers,with:f.active,always:f.unconditional,without:d.blind},
    remedy};
}
export function integrate(){
  const {counts,seed}=startup();
  const baseline=auditSet();
  const {open,starts,totals}=baseline;
  assert.deepEqual([open.length,totals.complete,totals.reached,totals.steps],[16,24,171,4746]);
  const byCode=id=>starts.find(t=>t.code===id);
  const at=id=>open.find(t=>t.code===id);
  const s=at('SS09'),l=at('LS19');
  assert.equal(s.gestures,0);
  assert.equal(s.opening.requests.length,2);
  assert.equal(s.opening.work.edges,300000);
  assert.equal(s.opening.trials[0].cut,'surface-budget');
  assert.deepEqual([l.outcomes.needs,l.outcomes.connected,l.outcomes.selected],[31,18,0]);
  assert.equal(l.outcomes.denied['no-compatible-transformation'],18);
  const single=byCode('CATL').rows[0].methods;
  assert.equal(single.length,1);assert.deepEqual(single[0].degree,[1]);
  const {batches,summary}=historical();
  const safety=interpret();
  const other=internal();
  // Equality of a realised trajectory does not carry the attribution
  // to a more recent policy. Record the two statements separately.
  const evolution=batches.flatMap(g=>[...Map.groupBy(g.pairs,t=>t.code)].map(([code,xs])=>{
    const then=xs[0].full,now=byCode(code);
    return {tag:g.tag,code,equal:then.hash===now.seal,old:then.won,current:now.won};
  }));
  return {version:1,anchor:seed.reference,counts,
    baseline,batches,summary,evolution,safety,other,
    receipts:digest({baseline,summary,evolution,safety,other})};
}
