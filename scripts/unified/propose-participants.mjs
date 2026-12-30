// This pass issues every proposed participant, including those without
// a history. Qualification by the other directions is a later step.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {inspect} from './changed-responses.mjs';
import {control,replies} from './directional-contrast.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PotentialParticipants,terms} from '../../src/gsa/factors/potential-participants.mjs';

const command=step=>({d:step.action,...step.point&&{p:[step.point.x,step.point.y]}});
const id=(i,o,d)=>[i,o,d].join('/');
const select=(votes,r)=>{
  if(!r)return;
  const others=votes.filter(t=>t.d!==r.d);
  if(!others.length)return;
  const changed=r.before.some((v,i)=>v!==r.after[i]);
  return changed&&control(r,others).different;
};
export function bind(world,earlier,encode){
  const history=new PotentialParticipants(),questions=[],verified=new Set();
  const remote=new Set(earlier.entries.filter(t=>t.different).map(t=>id(t.i,t.id,t.d)));
  let before=scan(world.entries[0].step.view);
  for(const {step,i,menu,result,view}of world.entries){
    const next=world.entries[i+1]?.step,after=next&&scan(next.view);
    history.observe(before,command(step),step.credit?undefined:after);
    if(menu){
      const candidates=history.propose(menu);
      const observed=menu.filter(d=>result(i,d)==='ordinary'&&result(i+1,d)==='ordinary')
        .map(d=>({d,first:view(i,d),second:view(i+1,d)}));
      const actors=new Map(),claims=[];
      for(const c of candidates){
        if(!actors.has(c.id))actors.set(c.id,replies(before.all[c.id],observed));
        const values=actors.get(c.id);
        const outcome=select(values,values.find(t=>t.d===c.d));
        const k=id(i,c.id,c.d),hidden=remote.has(k);
        if(hidden){assert.equal(outcome,true);verified.add(k)}
        claims.push({d:c.d,id:c.id,terms:encode(terms(c,'SRH')),seen:c.history.includes('moved'),
          near:c.proximity,outcome,hidden});
      }
      questions.push({i,a:step.action,menu,claims});
    }
    before=after;
  }
  assert.deepEqual(verified,remote);
  return {code:world.code,questions};
}
export function main(root,phase){
  assert(['U553','U554'].includes(phase));
  const baseline=read(evidence+'U556b-direction.json.gz');
  assert.equal(digest(baseline.records),baseline.summary.proof);
  const rows=[],names=[],indices=new Map();
  const encode=facts=>facts.map(k=>{
    if(!indices.has(k)){indices.set(k,names.length);names.push(k)}
    return indices.get(k);
  });
  for(const t of inspect(root,phase))rows.push(bind(t,baseline.records[phase].find(v=>v.code===t.code),encode));
  const all=rows.flatMap(w=>w.questions),records=all.flatMap(q=>q.claims);
  const summary={parent:baseline.summary.proof,protocol:digest(read(evidence+'U557a-protocol.json')),
    phase,proof:digest({rows,names}),worlds:rows.length,questions:all.length,
    options:sum(all,q=>q.menu.length),claims:records.length,known:records.filter(c=>c.outcome!=null).length,
    positive:records.filter(c=>c.outcome).length,hidden:records.filter(c=>c.hidden).length};
  if(process.argv.includes('--save'))save(evidence+'U557'+(phase==='U553'?'b':'c')+'-participants.json.gz',
    {summary,names,rows});
  console.log(summary);
}
if(import.meta.main)main(process.argv[2],process.argv[3]);
