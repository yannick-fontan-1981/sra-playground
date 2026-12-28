// Public replay on the fixed winning cohort, with branching on the
// actual representatives of visible components. Only the coverage
// control uses the selected demonstration point. Ranking and sampling
// do not depend on the outcome or the demonstrated command.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,sum,digest,evidence,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {laboratory} from './branch-tests.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {priorFor} from './teach-relations.mjs';
import {supportFor} from './teach-action-evidence.mjs';
import {scan,locus,key} from '../../src/gsa/factors/scene.mjs';
import {describe,predict} from '../../src/gsa/factors/induction.mjs';
import {perspective,address,predicates} from '../../src/gsa/factors/action-evidence.mjs';
import {continuation,linkMask,links} from '../../src/gsa/factors/action-chains.mjs';

const file=evidence+'U216d-physical.json.gz';
const chains=read(evidence+'U216d-chains.json.gz');
export function models(code){
  const [fold,...more]=chains.folds.filter(f=>f.test.includes(code));
  assert(!more.length&&fold&&!fold.donors.includes(code));
  assert.equal(fold.hash,digest(fold.model));
  return {chain:fold.model,roles:priorFor(code),...supportFor(code)};
}
export function candidates(scene,previous,models,i){
  const sequence=previous&&continuation(previous.scene,previous.p,scene);
  const view=sequence?.view??perspective(scene);
  const points=new Map();
  const add=p=>points.set(key(p),p);
  if(sequence)add(previous.p);
  for(const t of scene.objects)add(t.point);
  const list=[];
  for(const p of points.values()){
    const t=locus(scene,p);
    const role=k=>t?predict(models.roles[k],describe(t)):.5;
    const prior=.64*role('addressed')+.14*role('responded')+.08*role('reached');
    const mask=address(view,p),link=sequence&&linkMask(sequence,p);
    list.push({p,mask,link,prior,change:predict(models.access,mask,undefined,predicates),
      choice:predict(models.choice,mask,undefined,predicates),
      ...sequence&&{chain:predict(models.chain,link,undefined,links)}});
  }
  const probes=new Map();
  function use(p,k){
    if(!p)return;
    const id=key(p);
    if(!probes.has(id))probes.set(id,{p,names:[]});
    probes.get(id).names.push(k);
  }
  if(list.length){
    const sample=values=>values[Math.floor(((i+1)*.6180339887498949%1)*values.length)];
    use(sample(list).p,'sample');
    for(const measure of ['prior','change','choice',...sequence?['chain']:[]]){
      const highest=Math.max(...list.map(t=>t[measure]));
      use(sample(list.filter(t=>t[measure]===highest)).p,measure);
    }
    if(sequence)use(previous.p,'return');
  }
  return {probes,use,size:list.length};
}
const selected=code=>successes.includes(code)&&chains.folds.some(t=>t.donors.includes(code));
export const cohort=successes.filter(selected);
export async function experiment(code,recordProgress,{bank=models,propose=candidates,coverage=true}={}){
  assert(selected(code));
  const {source:row,audit}=reference(code),trees=bank(code),native=dispatcher(row.seed);
  const b=bench(native,row),events=[];
  try{
    let state=await b.prefix(0),previous;
    for(const [i,step]of row.steps.entries()){
      if(!step.point){
        previous=undefined;state=await b.advance(i);continue;
      }
      const scene=scan(state.frame);
      if(previous?.level!==step.level)previous=undefined;
      const {probes,use,size}=propose(scene,previous,trees,i);
      const p=[step.point.x,step.point.y];
      const record=audit.rows[i];
      assert.equal(signature(state),record.before.hash);
      const original=record.after.hash;
      const branch=laboratory(b,row,i,state),controls=[];
      // Coverage controls are added only once the blind candidates
      // have been fixed. They cannot affect the ordinary ranking.
      if(coverage){
        const object=locus(scene,p);
        use(object?.point,'representative');
        use(object?.p,'centroid');
      }
      for(const {p:q,names}of probes.values()){
        const cmd={action:6,point:{x:q[0],y:q[1]}};
        let result;
        if(key(q)===key(p)){
          result={from:'demonstration',hash:original,won:record.after.won};
        }else{
          const witness=record.forks.find(t=>t.command.action===6&&t.command.point?.x===q[0]&&t.command.point.y===q[1]);
          if(witness){
            assert.equal(witness.restored,b.expected(i));
            result={from:'fork',hash:witness.result.hash,won:witness.result.won};
          }else{
            if(recordProgress)recordProgress(i,b.costs.paid,q);
            const {history,rollbacks,restored}=await branch([cmd],s=>s.levelsCompleted);
            assert.equal(history.length,1);
            assert.equal(restored,b.expected(i));
            assert.equal(history[0].before,b.expected(i));
            result={from:'trial',hash:history[0].after,won:history[0].effect,rollbacks,restored};
          }
        }
        controls.push({p:q,names,result});
      }
      events.push({i,prior:!!previous,size,base:b.expected(i),original,won:record.before.won,controls});
      previous={level:step.level,scene,p};
      state=await b.advance(i);
    }
    assert.equal(state.state,'WIN');
    return {code,source:row.hash,student:digest(trees),proof:digest(events),events,costs:b.costs};
  }finally{native.close()}
}
const fileFor=(dir,c)=>join(dir,c+'.json.gz');
const methods=['sample','prior','change','choice','chain','return','representative','centroid'];
export function verify(data=read(file),{bank=models,measures=methods}={}){
  matchSet(data,cohort);
  const rows=[];
  const costs={};
  for(const entry of data){
    const {code,source,student,events,proof}=entry;
    assert.equal(student,digest(bank(code)));assert.equal(proof,digest(events));
    const {source:r,audit}=reference(code);assert.equal(source,r.hash);
    for(const [k,n]of Object.entries(entry.costs))costs[k]=(costs[k]??0)+n;
    assert.equal(events.length,r.steps.filter(t=>t.point).length);
    assert.deepEqual(events.map(t=>t.i),r.steps.flatMap((t,i)=>t.point?[i]:[]));
    const paid=events.flatMap(t=>t.controls).filter(t=>t.result.from==='trial').length;
    assert.equal(entry.costs.paid,paid+r.steps.length+entry.costs.repeated+entry.costs.attempted);
    for(const t of events){
      assert.equal(new Set(t.controls.flatMap(u=>u.names)).size,t.controls.flatMap(u=>u.names).length);
      const step=r.steps[t.i],a=audit.rows[t.i];
      assert.equal(t.original,step.after);assert.equal(t.base,a.before.hash);
      assert.equal(t.won,a.before.won);
      for(const {names,p,result:x}of t.controls){
        assert.match(x.hash,/^[a-f0-9]{64}$/);
        const credit=x.won-t.won;
        assert(credit===0||credit===1);
        if(x.from==='trial'){assert.equal(x.restored,t.base);assert(x.rollbacks.length)}
        else if(x.from==='demonstration'){
          assert.deepEqual(p,[step.point.x,step.point.y]);assert.equal(x.hash,t.original);
        }else{
          const z=a.forks.find(t=>t.command.action===6&&t.command.point.x===p[0]&&t.command.point.y===p[1]);
          assert(z&&z.result.hash===x.hash&&z.restored===t.base);
        }
        rows.push({code,i:t.i,names,from:x.from,sequence:t.prior,
          active:x.hash!==t.base,match:x.hash===t.original||credit>0,credit});
      }
    }
  }
  const summarize=a=>{
    const games=Object.values(Object.groupBy(a,t=>t.code));
    const rate=k=>sum(games,b=>sum(b,t=>+t[k])/b.length)/games.length;
    return {games:games.length,n:a.length,active:rate('active'),match:rate('match'),credit:sum(a,t=>t.credit)};
  };
  const repeated=rows.filter(t=>t.sequence);
  const by=name=>summarize(repeated.filter(t=>t.names.includes(name)));
  return {cohort:cohort.length,costs,controls:rows.length,trials:rows.filter(t=>t.from==='trial').length,
    afterTap:Object.fromEntries(measures.map(k=>[k,by(k)]))};
}
if(import.meta.main){
  const [op,dir,offset='0',stride='1']=process.argv.slice(2);
  if(op==='--run'){
    for(const [i,c]of cohort.entries()){
      if(i%Number(stride)!==Number(offset))continue;
      const path=fileFor(dir,c);
      if(!existsSync(path))save(path,await experiment(c,process.argv.includes('--trace')?console.log:undefined));
      const t=read(path);
      assert.equal(t.student,digest(models(c)));
      console.log(c,t.events.length,t.costs.paid);
    }
  }else{
    const data=op==='--pack'?cohort.map(c=>read(fileFor(dir,c))):read(file);
    const report=verify(data);
    if(op==='--pack')save(file,data);
    console.log(report);
  }
}
