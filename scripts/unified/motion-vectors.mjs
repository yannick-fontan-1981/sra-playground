// Reconstruct missing final images only through the public evaluator.
// A cached before image may be reused as a return iff it has that hash.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {replay} from './replay.mjs';
import {checked} from './campaign.mjs';
import {facing} from './world-replay.mjs';
import {gridPermanence} from '../../src/sic/algebra/grid-permanence.ts';
import {displacement} from '../../src/gsa/object-field.mjs';
import {motionAspects,motionKind} from '../../src/gsa/effect-components.mjs';

async function publicReturns(r,frames,row,trials){
  const ds=r.unified.decisions;
  const missing=new Map();
  const out=ds.map(({receipt:y},i)=>{
    if(y.credit)return;
    const f=frames[i+1];
    if(f&&y.after.endsWith(':frame:'+digest(f).slice(0,16)))return f;
    if(i<ds.length-1||trials.get(i+1)?.return)missing.set(i,y.after);
  });
  if(missing.size){
    const physical=await replay(row,(_,after,i)=>{
      if(!missing.has(i))return;
      out[i]=facing(after.frame,{reference:ds[i].reference,exchange:{source:missing.get(i)}});
    });
    assert.equal(physical.physical,row.physical);
  }
  return {out,replayed:missing.size};
}

export async function movements(r,frames,row,events){
  const ds=r.unified.decisions;
  const trials=new Map(events.map(t=>[t.basis.at,t]));
  const {out,replayed}=await publicReturns(r,frames,row,trials);
  const tracker=gridPermanence();
  const {journal}=r.unified.knowledge;
  const laws=new Map(journal.filter(t=>t.kind==='define').map(t=>[t.id,t.body]));
  const proofs=new Map(journal.filter(t=>t.kind==='justify').map(t=>[t.id,t]));
  const records=[],sites=new Map();
  for(const [i,d]of ds.entries()){
    const input=frames[i];
    assert(d.exchange.source.endsWith(':frame:'+digest(input).slice(0,16)));
    if(i===0||ds[i-1].receipt.credit)tracker.reset();
    const left=tracker.begin(input);
    assert.equal(left.size,d.exchange.expectations.world.tracks);
    const t=trials.get(i+1);
    let base,track;
    if(t){
      const [claim,priorAt,origin]=t.basis.law;
      const law=laws.get(claim);
      assert.equal(law.relation,'moves-by');
      assert.equal(proofs.get(origin).claim,claim);
      assert.equal(proofs.get(origin).source.ref,ds[priorAt-1].receipt.after);
      assert(priorAt<i+1);
      assert.equal(d.exchange.command,'ACTION'+law.when.input);
      track=law.subject;
      assert.equal(t.basis.track,law.scope+'/'+track);
      assert(left.has(track));
      const [l,u,b,v]=left.get(track);
      // A local equality key. No absolute position is made available.
      const place=[law.scope,track,l+b,u+v].join('/');
      if(!sites.has(place))sites.set(place,sites.size);
      base={at:i+1,prior:law.object,site:sites.get(place),law:claim};
    }
    const right=out[i]&&tracker.locate(out[i]);
    if(!t)continue;
    let observed=null;
    if(t.return){
      const proof=proofs.get(t.return.proof);
      assert.equal(proof.source.ref,d.receipt.after);
      assert.equal(proof.claim,(t.return.match?'':'against/')+base.law);
      assert(right&&!d.receipt.credit);
      const vector=displacement(left,right,track);
      assert(vector);
      const aspects=motionAspects(base.prior,vector);
      assert.equal(aspects.matches,t.return.match);
      observed={vector,aspects,link:tracker.link(track)??null};
    }
    records.push({base,observed});
  }
  assert.equal(records.length,events.length);
  return {code:r.code,replayed,records};
}

export function characterize(runs,extra){
  const seen=new Map(),flagged=[];
  const all=[];
  for(const r of runs){
    const used=new Map(extra.cases.find(t=>t.code===r.code).minutes.map(t=>[t.at,t]));
    for(const t of r.records){
      const {at,site,law}=t.base;
      if(!t.observed)continue;
      const m=used.get(at),proposed=m?.q.status==='unanimous';
      const key=r.code+'/'+site+'/'+law;
      const {aspects,vector}=t.observed;
      const prior=seen.get(key);
      const item={at,code:r.code,kind:motionKind(aspects),vector,proposed,wrong:proposed&&m.q.expected!==aspects.matches};
      if(prior&&vector.join()!==prior.vector.join())flagged.push({code:r.code,site,law,prior:prior.at,at});
      seen.set(key,item);
      all.push(item);
    }
  }
  const tally=a=>Object.fromEntries(Object.entries(Object.groupBy(a,r=>r.kind)).map(([k,v])=>[k,v.length]));
  return {all:tally(all),issued:tally(all.filter(t=>t.proposed)),errors:tally(all.filter(t=>t.wrong)),flagged};
}

export async function vectors(id,root){
  const sheet=read(evidence+id+'-condition-trials.json.gz');
  const previous=read(evidence+id+'-conditional-effects.json.gz');
  const log=read(evidence+id+'-interventions.json');
  assert.equal(previous.source,digest(sheet));
  const packets=read(evidence+id+'-learning-receipts.json.gz'),panel=checked(id+'-native');
  assert.equal(digest(packets),log.receipts);
  const runs=[];
  for(const [i,g]of sheet.games.entries()){
    const p=packets[i],row=panel.rows[i];
    assert.equal(row.receipt,p.sha256);
    assert.equal(p.sha256,digest(p.receipt));
    assert.equal(row.code,g.code);
    if(!g.observations.length){runs.push({code:g.code,replayed:0,records:[]});continue}
    const tape=read(root+'/'+g.code+'.json.gz');
    assert.equal(tape.expected,p.sha256);
    assert.equal(digest(tape.frames),log.details[i].frames);
    runs.push(await movements(p.receipt,tape.frames,row,g.observations));
  }
  return {id,source:digest(sheet),study:digest(previous),runs,summary:characterize(runs,previous)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,op]=process.argv.slice(2);
  const result=await vectors(id,root);
  const target=evidence+id+'-motion-vectors.json.gz';
  if(op==='--write')save(target,result);
  assert.deepEqual(read(target),result);
  const {all,issued,errors,flagged}=result.summary;
  console.log('all',all,'predicted',issued,'errors',errors,'divergent returns at same site',flagged.length);
}
