// Audit the predictions in the pilot receipt before revealing the
// corresponding changes. Reconstruct each witness independently of
// the induction code. All clock references must be strictly earlier.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {verifyReplay} from './transfer-score.mjs';

const key=roles=>JSON.stringify(roles);
const category=t=>key([t.shape,t.addresses.slice().sort((a,b)=>a-b)]);
const order=t=>key([t.shape,t.addresses]);
const effect=t=>t.addresses.map((v,i)=>[v,t.effect[i]]).filter(([,v])=>v).sort(([a],[b])=>a-b);
const transposed=(a,b)=>{
  const exchanges=a.map((x,i)=>[x,b[i]]).filter(([x,y])=>x!==y);
  assert.equal(exchanges.length,2);
  assert.equal(a.length,b.length);
  assert.equal(exchanges[0][0],exchanges[1][1]);
  assert.equal(exchanges[0][1],exchanges[1][0]);
  return new Map(exchanges);
};
const transported=(d,swap)=>d.map(([k,v])=>[swap.get(k)??k,v]).sort(([a],[b])=>a-b);

export function chronology(r){
  const history=new Map(),all=new Set(),current=new Set(),first=[],transposedOrders=[];
  let level;
  for(const [j,intent] of r.intents.entries()){
    const f=intent.inference;
    if(f?.law!=='viability')continue;
    if(level!==r.steps[j].level){level=r.steps[j].level;current.clear()}
    const drafts=[];
    const earlier=q=>{
      const t=history.get(key([q.turn,q.at]));
      assert(t&&t.j<j);
      return t;
    };
    for(const u of f.used){
      const proposal=u.exchange;
      if(!proposal)continue;
      const {symbol,args,forecast,sources}=proposal;
      assert.deepEqual(args,u.roles);
      assert.equal(symbol,u.reading.shape);
      const seen={shape:symbol,addresses:args};
      assert(!current.has(order(seen)));
      assert(sources.length>0);
      for(const a of sources){
        const t=earlier(a.ref);
        assert.equal(t.level,level);
        assert.equal(t.shape,symbol);
        assert.deepEqual(t.addresses,a.from);
        const swap=transposed(a.from,args);
        assert(a.support.length);
        const alternatives=new Set(['same','roles']);
        for(const [p,q]of a.support){
          const l=earlier(p),m=earlier(q);
          assert.notEqual(category(l),category(seen));
          assert.equal(l.j,m.j);
          assert.equal(l.shape,symbol);
          assert.equal(m.shape,symbol);
          const z=transposed(l.addresses,m.addresses);
          assert.deepEqual(l.addresses.map(k=>z.has(k)),a.from.map(k=>swap.has(k)));
          if(key(effect(l))!==key(effect(m)))alternatives.delete('same');
          if(key(transported(effect(l),z))!==key(effect(m)))alternatives.delete('roles');
        }
        assert.deepEqual([...alternatives].sort(),a.allowed.slice().sort());
        assert(a.allowed.length);
        assert.equal(forecast.acted,true);
        for(const rule of a.allowed)
          assert.deepEqual(forecast.changes,rule==='roles'?transported(effect(t),swap):effect(t));
      }
      drafts.push({proposal,novel:!all.has(order(seen)),anchor:earlier(sources[0].ref).j+1});
    }
    const a=intent.response?.analysis;
    if(!a){assert(!drafts.length);continue}
    const checks=a.order?.checked??[];
    const used=new Set();
    for(const {proposal,novel,anchor}of drafts){
      const witness=checks.find(t=>!used.has(t.at)&&digest(t.proposal)===digest(proposal));
      if(witness)used.add(witness.at);
      const actual=witness&&a.isolated.find(t=>t.at===witness.at);
      if(witness){
        assert(actual);
        assert.equal(actual.shape,proposal.symbol);
        assert.deepEqual(actual.addresses,proposal.args);
        assert.equal(witness.agrees,key(effect(actual))===key(proposal.forecast.changes));
      }
      const at=j+1;
      transposedOrders.push({at,level,novel,anchor,proposal,checked:!!witness,
        ok:witness?.agrees??null,actual:actual?effect(actual):null});
    }
    assert.equal(used.size,checks.length);
    for(const t of a.isolated){
      if(t.addresses.length<2)continue;
      const id=order(t);
      if(!all.has(id))first.push({at:j+1,level,addresses:t.addresses});
      all.add(id);current.add(id);
      history.set(key([a.turn,t.at]),{...t,level,j});
    }
  }
  return {code:r.code,won:r.won,gestures:r.steps.length,hash:r.hash,physical:r.physical,
    first,transposedOrders,checked:transposedOrders.filter(t=>t.checked).length,
    correct:transposedOrders.filter(t=>t.ok).length,novel:transposedOrders.filter(t=>t.novel).length};
}

export function evaluate({arms}){
  const [control,active]=arms,{manifest}=active;
  const codes=active.rows.map(r=>r.code);
  assert.equal(arms.length,2);
  assert.equal(control.manifest.policy,manifest.policy+'withoutroleexchange');
  assert.deepEqual(control.manifest,{...manifest,policy:control.manifest.policy});
  for(const arm of arms)verifyReplay(arm,[codes],manifest.view);
  const comparisons=active.rows.map((r,j)=>{
    const p=control.rows[j];
    for(const field of ['code','levels','seed','opening','memoryDigest'])assert.equal(r[field],p[field]);
    const old=chronology(p),current=chronology(r);
    assert.equal(old.transposedOrders.length,0);
    return {old,current,identical:p.hash===r.hash};
  });
  return {manifest,digest:digest(arms),comparisons,
    steps:sum(arms,a=>a.summary.gestures),cpuUs:sum(arms,a=>a.summary.cpuUs)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U190g-history.json',t=evaluate(read(evidence+'U190g-results.json.gz'));
  if(mode==='--write')save(f,t);
  else assert.equal(digest(read(f)),digest(t));
  for(const {current:r,identical}of t.comparisons)
    console.log(r.code,r.won,r.gestures,identical,r.checked,r.correct,r.novel);
  console.log(t.steps,t.cpuUs);
}
