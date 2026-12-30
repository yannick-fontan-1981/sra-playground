import test from 'node:test';
import assert from 'node:assert/strict';
import {lensPrior,ContextLenses,subsets,combineLens} from '../../src/gsa/factors/context-lenses.mjs';
import {collectVotes} from '../../scripts/unified/semantic-subsets.mjs';
const root=['container','C19','enclosure','marker','address'];
const detail=['inside','solid','one','pair','initial'];
const path=[...root,...detail];
const point=(positive,repeat=1)=>Array.from({length:repeat},()=>({path,values:{local:positive}}));

test('all combinations retain the typed parent and bind only public categories',()=>{
  const tree=new ContextLenses();
  const {views}=tree.binding(path);
  assert.equal(views.length,32);
  assert.equal(new Set(views.map(v=>v.id)).size,32);
  assert.deepEqual(views[0].fields,[]);
  assert.deepEqual(views[31].fields,detail);
  assert.deepEqual(views[17].fields,['inside','initial']);
  assert.throws(()=>tree.binding([...path.slice(0,9),'game/7']));
  assert.throws(()=>tree.binding(['container','C01',...path.slice(2)]));
  assert.throws(()=>tree.expect(path,'solution'));
});
test('equal support from multiple aligned projections remains a single observation',()=>{
  const t=new ContextLenses();
  t.observe(point(true,5));
  const v=t.expect(path,'local');
  assert.equal(v.views,32);
  assert.equal(v.evidence,1);
  assert.ok(Math.abs(v.probability-2/3)<1e-12);
  t.observe([...point(true,3),...point(false),...point(true)]);
  assert.equal(t.expect(path,'local').evidence,1);
  assert.equal(t.expect(path,'related'),undefined);
});
test('an early mismatch can preserve the later context without borrowing the action',()=>{
  const a=new ContextLenses(new Map(),'prefix'),b=new ContextLenses(new Map(),'nearest');
  for(const t of [a,b]){
    t.observe(point(true));
    t.observe([{path:[...root,'open','marked',...detail.slice(2)],values:{local:false}}]);
  }
  const other=[...root,'edge',...detail.slice(1)];
  assert.equal(a.expect(other,'local').probability,.5);
  const q=b.expect(other,'local');
  assert.equal(q.k,30);assert.equal(q.depth,9);
  assert.deepEqual(q.specific,['edge']);
  assert.ok(q.probability>.5);
  assert.equal(b.expect([...root.slice(0,-1),'contact',...detail],'local'),undefined);
});
test('a direct contrary result revises that branch and leaves the prior unchanged',()=>{
  const p=lensPrior([[root,31,detail,'local',7,0]]);
  const a=new ContextLenses(p,'nearest'),b=new ContextLenses(p,'nearest');
  const original=b.expect(path,'local');
  assert.ok(original.probability>.5);assert.equal(original.evidence,3);
  a.observe(point(false));
  const next=a.expect(path,'local');
  assert.equal(next.conflict,true);assert.ok(next.probability<.5);
  assert.deepEqual(b.expect(path,'local'),original);
});
test('prior validation rejects repeated, under-supported or malformed evidence',()=>{
  const ok=[root,1,['inside'],'local',3,0];
  assert.throws(()=>lensPrior([ok,ok]));
  for(const row of [[root,1,['above'],'local',3,1],[root,4,[],'finish',4,2],
    [root,0,[],'finish',2,0],[root,32,[],'local',4,4],[root,0,[],'local',1.5,4]])
    assert.throws(()=>lensPrior([row]));
});
test('donor votes cover one intervention per reading and never its alternatives',()=>{
  const other=[...root,'edge',...detail.slice(1)];
  const observation=p=>({menu:[[[path,false]],[[other,false]]],after:[{local:p}]});
  const votes=collectVotes({rows:[observation(true),observation(true),observation(false)]});
  assert.equal(votes.length,subsets.length);
  assert.ok(votes.every(t=>t.positive&&!t.fields.includes('edge')));
  assert.deepEqual(collectVotes({rows:[observation(false),observation(true)]}),[]);
});
test('dynamic weighting uses earlier errors and remains stable for long histories',()=>{
  const list=[{k:1,evidence:2,probability:.75},{k:16,evidence:2,probability:.25}];
  const logs=new Float64Array(32).fill(9000);logs[16]=10400;
  const answer=method=>combineLens(list,method,'local',path,logs);
  assert.equal(answer('learnt').probability,.75);
  assert.equal(answer('pooled').probability,.5);
  assert.equal(answer('history').probability,.25);
  assert.equal(answer('prefix').probability,.75);
  assert.throws(()=>answer('random'));
});
