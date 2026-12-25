import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,digest,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {suggest} from '../../src/gsa/factors/examples.mjs';
import {offer,reflect,remaining} from '../../src/gsa/factors/insets.mjs';
import {different} from '../../src/gsa/factors/interventions.mjs';
import {certified,verifyLabel,verifyProjection} from './teach-examples.mjs';

const normal=x=>JSON.parse(JSON.stringify(x));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const counts=()=>({classes:0,joins:0,passed:0,projections:0,transmitted:0,
  involved:0,partial:0,known:0,verified:0,missed:0,values:0,correct:0,
  entries:0,achieved:0,systems:0,closed:0,fromOpening:0,longest:0});
function follow(row,snapshot){
  // Binary actions commute under the model. Verify the *set* chosen
  // before the first action and all observable intermediate changes.
  // The order of the later choices may differ from that proposal.
  const {i,t,level}=snapshot;
  const pending=new Set(t.path);
  let state=t.values.slice();
  for(let j=i;j<i+t.path.length;j++){
    const step=row.steps[j],entry=snapshot.sequence.get(j);
    if(!step||!entry?.t||step.level!==level||!step.point)return false;
    const index=t.sites.findIndex(box=>contains(box,[step.point.x,step.point.y]));
    if(!pending.delete(index)||!equal(entry.t.sites,t.sites)||!equal(entry.t.values,state))return false;
    const changed=t.masks[index];
    if(!pending.size)return entry.credit;
    if(entry.credit||!equal(entry.actual,changed))return false;
    for(const k of changed)state[k]=t.domain.colors.find(u=>u!==state[k]);
  }
  return false;
}
export async function verify(row,decisions,options){
  const {hash,code,won}=row,total=counts(),proofs=[];
  const sequence=new Map();
  if(!decisions.some(d=>d.modeling?.question?.projection||d.modeling?.question?.classification)){
    return {hash,code,won,total,proofs};
  }
  const transmitted={};
  let e,last;
  const checked=await replay(row,(before,after,i,x)=>{
    const d=decisions[i],q=d.modeling?.question;
    if(!e||last!==x.level){
      last=x.level;
      const s=scan(before.frame);
      e={tried:new Map(),transmitted,origins:new Map([...s.kinds].map(([k,g])=>[k,g.map(t=>t.p)]))};
    }
    const w=q?.classification,t=q?.projection;
    if(!w&&!t)return;
    assert.notEqual(!!w,!!t);
    assert.equal(x.action,6);
    assert(options.interpret);
    const plans=[],s=scan(before.frame);
    (w?suggest:offer)(s,before.availableActionIds,options,e,plans);
    const point=[x.point.x,x.point.y];
    const plan=plans.find(p=>equal(p.command.p,point)&&
      equal(normal(w?p.classification:p.reconcile.proof),w??t));
    assert(plan,'claimed relation cannot be reconstructed before the gesture');
    const level=x.level,credit=before.levelsCompleted!==after.levelsCompleted;
    const opening=i===0||row.steps[i-1].level!==level;
    if(w){
      verifyLabel(w);
      total.classes++;total.joins+=Number(!!w.claim.program.join);
      total.passed+=+credit;
      proofs.push({i,level,opening,credit,examples:w.examples.length,
        claim:w.claim.program,query:w.query.fields,choice:w.identifier});
      return;
    }
    verifyProjection(t,transmitted.association);
    total.projections++;
    total.transmitted+=+t.transferred;
    total.involved+=+(t.scope.length>1);
    const n=credit?undefined:scan(after.frame);
    const realization=reflect(e,{plan,ref:d.source},n,credit,d.after);
    assert.deepEqual(realization&&normal(realization),d.modelReceipt.interpretation);
    if(credit)assert.deepEqual(transmitted.association,certified(t,d.source,d.after));
    const next=n&&remaining(n,t.sites);
    const actual=next?.every(a=>a!=null)?different(t.values,next):undefined;
    if(actual){
      total.known++;
      if(equal(t.scope,actual))total.verified++;
      else total.missed++;
    }
    const complete=t.prediction.every(k=>k!=null);
    if(actual&&complete){
      total.values++;
      total.correct+=+equal(t.prediction,next);
    }
    if(!complete)total.partial++;
    const done=complete&&t.allowed.every((a,j)=>!a||a.includes(t.prediction[j]));
    if(done){total.entries++;total.achieved+=+credit}
    const proof={i,level,opening,credit,claimed:t.scope,actual,
      transferred:t.transferred,law:t.model.program,requirements:t.goals.length,unmet:t.wrong.length,
      history:t.evidence.length,...t.basis&&{size:t.path.length,rank:t.basis.rank,minimal:t.basis.exhaustive}};
    sequence.set(i,{i,level,t,credit,opening,actual,proof});
    proofs.push(proof);
  });
  for(const entry of sequence.values()){
    if(!entry.t.basis)continue;
    total.systems++;
    const ok=follow(row,{...entry,sequence});
    entry.proof.executed=ok;
    if(!ok)continue;
    total.closed++;
    if(entry.opening)total.fromOpening++;
    total.longest=Math.max(total.longest,entry.t.path.length);
  }
  return {hash,code,won,total,proofs,checked};
}
export function aggregate(rows){
  const stats=Object.fromEntries(Object.keys(counts()).map(k=>[k,k==='longest'?
    Math.max(...rows.map(t=>t.total[k])):sum(rows,t=>t.total[k])]));
  return {...stats,replayed:sum(rows,t=>t.checked?.count??0),
    used:rows.filter(t=>t.proofs.length).map(t=>t.code)};
}
export async function inspect(folder){
  const {manifest,proof,rows:source}=collect(folder);
  const options=configuration(manifest.policy.replace(/^counted-/,'')),rows=[];
  for(const row of source){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,list,options));
  }
  return {manifest,proof,summary:aggregate(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[];
  if(!show)for(const name of folders)arms.push(await inspect(name));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(aggregate(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show)save(file,arms);
}
