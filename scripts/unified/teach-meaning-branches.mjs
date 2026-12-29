// Preserve semantic paths only. Neither endpoint positions, colours,
// commands nor identities are legal fields of the anonymous payload.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,digest,matchSet,save} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {MeaningTree,recognize,readings,measureBasis} from '../../src/gsa/factors/meaning-branches.mjs';
import {previousView} from '../../src/gsa/factors/meaning-choice.mjs';
const functions=process.argv.includes('--roles');
const results=evidence+(functions?'U354a':'U352c')+'-branches.json.gz';
const bank=read(evidence+'U28-bank.json.gz');
const n=(a,f)=>a.reduce((s,t)=>s+Number(f(t)),0);
export function record(counts,keys,measure,positive){
  const k=keys.join('/')+'|'+measure;
  if(!counts.has(k))counts.set(k,{keys,measure,yes:0,no:0});
  const t=counts.get(k);t[positive?'yes':'no']++;
}
export function samples({trace,source,audit}){
  inspect(source,trace);assert(successes.includes(source.code));
  const counts=new Map();
  let previous,s,bound=0,actions=0;
  for(const [i,t]of trace.events.entries()){
    if(typeof t.d==='string'){s=undefined;previous=undefined;continue}
    const {before,after,forks}=audit.rows[i];
    s??=scan(decode(t.frame,t.w));
    const graph=representation(s,i,i),v=recognize(s,graph,previous);
    const next=trace.events[i+1];
    const future=!t.credit&&next?scan(decode(next.frame,next.w)):undefined;
    const evaluate=(command,credit,n,over)=>{
      const claims=readings(v,command);actions++;
      bound+=Number(!!claims.length);
      // One public intervention is at most one witness per prefix,
      // even when two visual descriptions select the same argument.
      const votes=new Map();
      for(const claim of claims){
        for(const [measure,q]of Object.entries(measureBasis(claim,over?undefined:n,credit))){
          for(let j=5;j<=claim.path.length;j++){
            const keys=claim.path.slice(0,j),k=keys.join('/')+'|'+measure;
            if(votes.has(k)&&votes.get(k)?.q!==q)votes.set(k,null);
            else votes.set(k,{keys,measure,q});
          }
        }
      }
      for(const row of votes.values())if(row)record(counts,row.keys,row.measure,row.q);
      return claims;
    };
    for(const {command:{action:d,point},result,frame}of forks){
      const won=result.won>before.won;
      evaluate({d,...point&&{p:[point.x,point.y]}},won,won?undefined:
        {rows:decode(frame,t.w)},result.state==='GAME_OVER');
    }
    const command={d:t.d,...t.xy&&{p:t.xy}};
    const main=evaluate(command,t.credit,future,after.state==='GAME_OVER');
    previous=after.state==='GAME_OVER'&&functions?undefined:previousView(v,future,command,main,t.credit,functions);
    s=future;
  }
  return {code:source.code,proof:audit.proof,actions,bound,
    contributions:[...counts.values()].filter(t=>t.yes!==t.no).map(t=>[t.keys,t.measure,t.yes>t.no])};
}
export function fit(rows){
  const counts=new Map();
  for(const r of rows)for(const [keys,measure,yes]of r.contributions)
    record(counts,keys,measure,yes);
  const models=[...counts.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0)
    .filter(([,t])=>t.yes+t.no>=3)
    .map(([,t])=>[t.keys,t.measure,t.yes,t.no]);
  new MeaningTree(models);
  return models;
}
export function train(data){
  matchSet(data,successes);
  const folds=bank.cohorts.map(({test,train})=>{
    const source=data.filter(t=>train.includes(t.code));
    const donors=source.map(t=>t.code);
    assert(!donors.some(c=>test.includes(c)));
    const models=fit(source);
    return {donors,test,models,hash:digest(models)};
  });
  return {summary:{worlds:data.length,actions:n(data,t=>t.actions),bound:n(data,t=>t.bound),
    folds:folds.map(t=>({donors:t.donors.length,paths:t.models.length,
      positive:n(t.models,([,,y,z])=>y>z)}))},folds,inputs:digest(data)};
}
export function extract(){
  const group=loadRegister().filter(t=>outside.includes(t.code));
  matchSet(group,outside);
  return teacherEvidence().concat(allCases(group)).map(samples);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=train(extract());
  if(process.argv.includes('--save'))save(results,r);
  else assert.deepEqual(read(results),r);
  console.log(JSON.stringify(r.summary));
}
