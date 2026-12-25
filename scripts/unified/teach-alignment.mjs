import {mentors,recordAt,decode} from './distill-records.mjs';
import {candidate,placebo} from './precedence-probes.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {outlook} from '../../src/gsa/factors/recurrence.mjs';
import {projections,signs,relevance} from '../../src/gsa/factors/alignment.mjs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {balanced,induce,predict} from '../../src/gsa/factors/induction.mjs';
import {scan,at} from '../../src/gsa/factors/scene.mjs';

export function recovered(t,events,index){
  if(!t.left)return 'at';
  let end;
  for(let i=0;i<t.left;i++){
    const j=i+index;
    if(!events[j]||!placebo(events[j],events[j-1]))return 'change';
    if(events[j].credit)return i===t.left-1?'credit':'premature';
    const z=events[j+1],body=t.motion.now;
    const p=at([body.x,body.y],t.motion.d,i+1);
    const occupied=z=>z&&body.mask.every(([a,b])=>{
      const x=p[0]+a,y=p[1]+b;
      return x>=0&&x<z.w&&y>=0&&y<z.h&&parseInt(z.frame[y*z.w+x],16)===body.color;
    });
    if(occupied(events[j]))return 'ambiguous';
    if(!occupied(z))return 'lost';
    end=j;
  }
  return placebo(events[end],events[end+1])?'passed':'stopped';
}
export function prepare(m,dir){
  const {events}=recordAt(dir,m),observations=[];
  let before,last,index;
  const see=t=>scan(decode(t.frame,t.w));
  let count=0,withMovement=0;
  for(let i=1;i<events.length;i++){
    if(candidate(events,i,'repeat')==null)continue;
    count++;
    const a=events[i-1],b=events[i],s=see(b);
    const h=outlook(index===i-1?before:see(a),s,{d:a.d,p:a.xy},b.menu,index===i-1?last:undefined);
    before=s;index=i;last=h;
    if(!h.tracks.length)continue;
    withMovement++;
    const qs=projections(s,h).filter(t=>t.left>0);
    if(!qs.length)continue;
    const already=i>1&&!events[i-2].credit&&placebo(events[i-2],a);
    let n=0;
    for(let j=i;j<events.length&&!events[j-1].credit&&placebo(events[j],a);j++)n++;
    const claims=qs.map(t=>({k:t.left,mask:t.mask,support:relevance(t),status:recovered(t,events,i)}));
    if(!already)observations.push({i,n,claims});
  }
  return {hash:m.hash,count,withMovement,observations};
}
// Only the first public effect of a run is available when ranking the
// candidate endpoints. A change of command elsewhere is an observation
// about this particular run. It is not a physical refutation of the site.
const hit=q=>['credit','stopped'].includes(q.status);
function examples(record){
  const {observations}=record;
  const cases=observations.map(t=>{
    const yes=[],no=[];
    for(const q of t.claims)(hit(q)?yes:no).push(q.mask);
    return {yes,no};
  });
  return balanced(cases);
}
export function evaluate(observations,tree){
  const counts={trials:observations.length,attempted:0,correct:0,terminal:0};
  const result={issues:observations.length,cessation:0,oneMore:0,available:0,terminal:0,
    nearest:{...counts},structural:{...counts},learned:{...counts}};
  for(const {claims,n} of observations){
    result.cessation+=+(n===0);
    result.oneMore+=+(n===1);
    result.available+=+claims.some(hit);
    result.terminal+=+claims.some(t=>t.status==='credit');
    const check=(k,candidates,rank)=>{
      if(!candidates.length)return;
      const scores=candidates.map(rank);
      const top=Math.max(...scores);
      const best=candidates.filter((t,i)=>scores[i]===top);
      // Preserve all ties. Array order cannot break visual symmetries.
      const v=result[k];
      v.attempted++;
      v.correct+=best.filter(hit).length/best.length;
      v.terminal+=best.filter(t=>t.status==='credit').length/best.length;
    };
    check('nearest',claims,t=>-t.k);
    check('structural',claims.filter(t=>t.support>.5),t=>t.support);
    check('learned',claims,t=>predict(tree,t.mask,undefined,signs));
  }
  return result;
}
export function build(records,cohorts){
  const examplesByCode=new Map(Object.entries(records).map(([c,r])=>[c,examples(r)]));
  const folds=cohorts.map(({train,test})=>{
    const donors=train.filter(c=>examplesByCode.get(c)?.length);
    assert(donors.every(c=>!test.includes(c)));
    const tree=induce(donors.map(c=>examplesByCode.get(c)),{vocabulary:signs});
    const checks=test.filter(c=>examplesByCode.has(c));
    const scores=Object.fromEntries(checks.map(c=>[c,evaluate(records[c].observations,tree)]));
    return {donors,test,tree,hash:digest(tree),scores};
  });
  const all=folds.flatMap(t=>Object.values(t.scores));
  assert.equal(all.length,Object.keys(records).length);
  const totals={};
  for(const k of ['issues','cessation','oneMore','available','terminal'])totals[k]=sum(all,r=>r[k]);
  for(const k of ['nearest','structural','learned']){
    const runs=all.filter(t=>t[k].attempted);
    const get=t=>t[k];
    totals[k]={worlds:runs.length,attempted:sum(runs,t=>get(t).attempted),
      correct:sum(runs,t=>get(t).correct),terminal:sum(runs,t=>get(t).terminal),
      mean:sum(runs,t=>get(t).correct/get(t).attempted)/runs.length};
  }
  return {folds,totals};
}
export function fit(dir){
  const records={};
  for(const m of mentors){
    const result=read(join(dir,'alignment-study',m.code+'.json.gz'));
    assert.equal(result.hash,m.hash);
    for(const t of result.observations)for(const p of t.claims){
      assert(Number.isInteger(p.k)&&p.k>0);
      if(hit(p))assert.equal(t.n,p.k);
    }
    records[m.code]=result;
  }
  const bank=read(evidence+'U28-bank.json.gz');
  return {records,partition:digest(bank.identities),...build(records,bank.cohorts)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='0',total='1',output=evidence+'U82-alignment.json.gz']=process.argv.slice(2);
  if(offset==='fit'){
    const result=fit(dir);
    console.log(result.totals);
    save(output,result);
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(offset))continue;
    const result=prepare(m,dir);
    save(join(dir,'alignment-study',m.code+'.json.gz'),result);
    console.log(m.code,result.count,result.withMovement,result.observations.length);
  }
}
