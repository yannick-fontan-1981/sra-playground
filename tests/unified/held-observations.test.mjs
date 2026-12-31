import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {controls,digest,resultTable,seed} from '../../scripts/unified/held-observations.mjs';
import {conditions,series,laboratory,exactFirst} from '../../scripts/unified/measurement-world.mjs';
import {createEpisodeReader} from '../../src/gsa/knowledge/atlas/episode-reader.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';

const root='docs/unified/evidence/';
const get=key=>JSON.parse(gunzipSync(readFileSync(root+'U660d-'+key+'.json.gz')));
const archive=get('first'),second=get('repeat'),library=compileAtlas();
const prior=JSON.parse(readFileSync(root+'U660b-before.json','utf8'));
const signature=a=>digest(a.cases.map(c=>Object.values(c.controls).map(({cost,...x})=>x)));

test('The negative onset and both sealed trials use the same first stimulus',()=>{
  assert.equal(prior.sha,seed);
  assert.equal(archive.seed,seed);
  assert.equal(archive.sha,'ef22941636676f1cbdbcd9a296f7467397058076');
  assert.equal(archive.sha,second.sha);
  assert.equal(prior.proof.status,'no-evidence');
  assert.equal(prior.action,false);
  const w=laboratory(archive.seed,0,'early');
  const state={frame:w.opening(w.rows[0],true),menu:w.menu,remaining:1};
  assert.equal(digest(state),prior.seal);
  assert.deepEqual(state,prior.input);
  assert(createEpisodeReader({library}).consider(state));
  assert.equal(signature(archive),signature(second));
  assert.deepEqual(archive.examples,second.examples);
  for(const t of [archive,second]){
    assert.deepEqual(t.controls,controls);
    assert.deepEqual(resultTable(t),t.stats);
    assert.deepEqual(t.conditions,conditions);
    assert.equal(t.cases.length,series*conditions.length);
    assert.deepEqual(t.cases.map(c=>[c.rep,c.condition]),
      Array.from({length:series},(_,r)=>conditions.map(k=>[r,k])).flat());
    for(const [arm,c]of Object.entries(t.stats)){
      assert(c.peak<=(arm==='longer'?128:32));
      assert.equal(c.cut,0);
      assert(c.before[2]<250&&c.review[2]<250&&c.maxRss<=512*1024*1024);
    }
  }
});

test('Every sealed command reproduces and the exhaustive first actions bound all cases',()=>{
  for(const c of archive.cases){
    const w=laboratory(archive.seed,c.rep,c.condition);
    assert.deepEqual(c.exact,exactFirst(w));
    assert.deepEqual(c.indices,w.sample);
    const base=c.controls.model;
    assert.equal(base.training.actions,8*w.menu.length);
    assert.equal(base.training.learned.effects,base.training.actions);
    for(const [arm,profile]of Object.entries(c.controls)){
      assert.equal(profile.runs.length,8);
      if(arm!=='cold')assert.deepEqual(profile.training,base.training);
      for(const [j,run]of profile.runs.entries()){
        let menu=w.menu,won=false;
        const returns=[],caseId=w.sample[j];
        assert(run.commands.length<=w.remaining);
        for(const op of run.commands){
          const reply=w.step(caseId,op,menu);
          returns.push(reply);
          menu=reply.menu;won=reply.credit;
        }
        assert.equal(run.after,digest(returns));
        assert.equal(run.won,won);
        const safe=c.exact.choices.find(x=>x.xs.includes(caseId)).actions;
        if(['model','direct','sham','allFields'].includes(arm)){
          assert.deepEqual(run.commands,base.runs[j].commands);
          assert.equal(run.won,!!safe.length);
          if(safe.length)assert(safe.includes(run.commands[0]));
          else assert.equal(run.commands.length,0);
        }
      }
    }
  }
});

test('A model re-learns all first controls and commits the projected readings before the examiner moves',()=>{
  const sample=archive.examples[0];
  const {result,rep,condition}=sample,w=laboratory(archive.seed,rep,condition);
  const r=createEpisodeReader({library}),trace=[];
  for(const k of w.rows)for(let n=0;n<w.menu.length;n++){
    r.boundary();
    const before={frame:w.opening(k,true),menu:w.menu.slice(),remaining:1};
    const {command}=r.consider(structuredClone(before));
    const commit=r.commit(command);
    const response=w.step(k,command,before.menu);
    const receipt=r.receive(structuredClone(response));
    trace.push({before,command,commit,response,receipt});
  }
  assert.equal(digest(trace),sample.training.seal);
  r.boundary();
  let frame=w.opening(w.sample[0],false),menu=w.menu.slice(),plan;
  for(const [j,p]of result.proofs.entries()){
    const state={frame,menu,remaining:w.remaining-j};
    const {command,proof}=r.consider(structuredClone(state)),commit=r.commit(command);
    if(!j)plan=proof.tree;
    assert.equal(command,plan.action);
    assert.equal(digest({state,proof,command,commit}),p.seal);
    const outcome=w.step(w.sample[0],command,menu);
    const receipt=r.receive(outcome);
    assert.deepEqual(receipt,result.receipts[j]);
    if(!outcome.credit){
      assert(receipt.availability);
      plan=plan.choices.find(t=>t.reading===receipt.reading).next;
    }
    ({menu,frame}=outcome);
  }
  const first=result.proofs[0].forecast.proof;
  assert.deepEqual(first.rounds.map(t=>t.success),[false,true]);
  assert.deepEqual(result.receipts.map(t=>t.after?.length??t.status),[4,1,'credit']);
  assert.equal(result.credit,true);
  assert.deepEqual(archive.cases[0].exact.choices[0].actions,[result.choices[0]]);
});

test('Neither an extra search allowance nor a broken binding creates the missing effect',()=>{
  const s=archive.stats;
  assert.deepEqual(s.model.byCondition,[96,96,96,0,96,96,96]);
  assert.deepEqual([s.model.reconstructed,s.model.missed,s.model.unsafe],[480,0,0]);
  for(const key of ['single','noCover','noLink','longer','neither'])
    assert.deepEqual(s[key].byCondition,[0,0,0,0,0,96,0]);
  assert.deepEqual(s.noExpiry.byCondition,[0,96,96,0,96,96,96]);
  assert.equal(s.model.won-s.noExpiry.won-s.single.won+s.neither.won,96);
  assert.equal(s.allFields.changed,0);
  assert(s.allFields.branches<s.model.branches);
});
