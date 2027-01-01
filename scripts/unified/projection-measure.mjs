// Pure receipt check usable without importing any native campaign.
import assert from 'node:assert/strict';
import {digest} from './redistribution-trial.mjs';

const same=(x,y)=>digest(x)===digest(y);
export function assess({proof:p,applied,review:r}){
  const q=p.project;
  if(!r||q?.constraint!=='joint-membership')return;
  const f=p.forecasts.find(t=>t.change==='conditional-repair');
  const b=q.basis[0],o=r.reads.find(t=>t.relation==='constraint');
  assert.deepEqual(f,applied.forecasts.find(t=>t.change===f.change));
  assert.deepEqual(p.command,applied.actual);
  assert.deepEqual(p.command,r.actual);
  assert.deepEqual(p.command,q.steps[0]);
  const selected=f.possible.filter(u=>u.order===b.direction&&same(u.sites,b.affected[0]));
  assert.equal(selected.length,1);
  const [claim]=selected;
  assert.equal(claim.left,b.disagreements[0]);
  const fits=t=>same(t.sites,o.changed)&&o.order?.includes(t.order)&&o.pending===t.left;
  let verdict;
  if(r.credit){
    assert(o.terminal&&o.status==='unmeasured');
    verdict=claim.left===0?'credit':'unexpected-credit';
  }else if(o.status==='unmeasured'){
    verdict='unknown';
  }else if(!o.order){
    assert(o.status==='contradicted'&&o.stop==='unexplained-change');
    verdict='unexplained';
  }else{
    const survivors=f.possible.filter(fits);
    assert(survivors.length);
    assert.equal(o.status,fits(f.possible[0])?'confirmed':'contradicted');
    verdict=fits(claim)?'matched':'alternative';
  }
  return {verdict,selected:claim,offered:f.possible,read:o,remaining:b.remaining.length,
    command:p.command,through:q.steps.length,reused:!!q.revalidated,carry:!!r.continued};
}
