// A closed, constructed test of the question chooser. The experiment
// always starts from an empty set. The decision starts from a different
// composition. Neither the truth nor its name is passed to the chooser.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,evidence,digest} from './harness.mjs';
import {conditionFamily,consequence} from '../../src/gsa/factors/condition-branches.mjs';
import {activationQuestion} from '../../src/gsa/factors/condition-question.mjs';
import {preference} from '../../src/gsa/factors/condition-preference.mjs';

export const empty={any:0,active:0,material:0},sort=(a,b)=>a.cost-b.cost;
export function trace(commands,initial=empty){
  let current=initial;
  const input=[];
  for(const token of commands){
    const [who,delta]=token;
    current={...current,any:current.any+delta,[who]:current[who]+delta};
    assert(current.active>=0&&current.material>=0);
    input.push(current);
  }
  return {commands,input,cost:commands.length,restore:commands.length};
}
export function paths(k,start){
  const out=[];
  for(const who of ['active','material']){
    const left=k-start.any;
    for(const d of [-1,1]){
      const run=[];
      for(let i=1;i<=(d<0?start[who]:left);i++){
        run.push([who,d]);
        out.push(trace([...run],start),trace([...run,[who,0]],start));
      }
    }
  }
  return out.sort(sort);
}
// Reference implementation kept separate from the inferred grammar.
export const functions={
  all:(a,k)=>a===k,any:a=>a>0,one:a=>a===1,odd:a=>a%2===1,
  many:(a,k)=>a>=Math.ceil(k/2),half:(a,k)=>a===Math.floor(k/2)
};
export function result(secret,prefix,q,k){
  const sequence=prefix.concat(q.input),judge=functions[secret.predicate];
  return q.input.map((_,i)=>{
    const j=prefix.length+i-secret.lag;
    return judge(sequence[j-1][secret.subject],k)!==judge(sequence[j][secret.subject],k);
  });
}
export function proposal(scope,data,prefix,paths){
  const {preferred}=preference(scope,data);
  if(!preferred.length)return;
  return paths.find(q=>preferred.every(c=>consequence(c,scope.k,prefix,q.input).some(Boolean)));
}
const keys=['trials','solvable','right','impossible','missed','abstain','error','optimally','spent','planned','outlay','changed'];
const init=()=>Object.fromEntries(keys.map(k=>[k,0]));
export function study(){
  const data={};
  for(const name of ['noPrior','inherited'])for(const action of ['none','short','follow','dispute'])
    data[name+'-'+action]=init();
  const identities=[],moves=[];
  for(let k=2;k<=6;k++){
    const available=paths(k,empty);
    const prefix=[empty,empty];
    for(const [name,op]of [['noPrior','constant'],['inherited','all']]){
      const scope=conditionFamily(k,{op,subjects:['any','active','material']});
      assert(!scope.truncated);
      const {test}=activationQuestion(scope,[],prefix,available,{remaining:2*(k+1),reserve:0});
      const follow=proposal(scope,[],prefix,available);
      const chosen={none:undefined,short:available[0],follow,dispute:test?.choice};
      moves.push({k,name,follow:follow?.cost??0,dispute:test?.cost??0,separated:test?.separated??0,total:test?.total??0});
      const memo=new Map();
      for(const subject of ['any','active','material'])for(const predicate of Object.keys(functions))for(const lag of [0,1]){
        const secret={subject,predicate,lag};
        for(const [action,q]of Object.entries(chosen)){
          const t=data[name+'-'+action];
          const response=q?result(secret,prefix,q,k):[];
          const rows=response.map((changed,i)=>({history:prefix.concat(q.input.slice(0,i+1)),changed}));
          for(const head of ['active','material']){
            const start={...empty,any:1,[head]:1},opening=[start,start],legal=paths(k,start);
            const pick=(a,r)=>{
              const key=JSON.stringify([a,head]);
              if(!memo.has(key))memo.set(key,proposal(scope,r,opening,legal));
              return memo.get(key);
            };
            const offer=pick([action,response],rows),original=pick(['none',[]],[]);
            const succeeds=p=>result(secret,opening,p,k).some(Boolean);
            const optimum=legal.find(succeeds);
            t.trials++;
            if(optimum)t.solvable++;else t.impossible++;
            const charge=q?q.cost+q.restore:0;
            t.spent+=charge;t.planned+=offer?.cost??0;t.outlay+=charge+(offer?.cost??0);
            t.changed+=+(JSON.stringify(offer)!==JSON.stringify(original));
            if(!offer){t.abstain++;t.missed+=+!!optimum}
            else if(succeeds(offer)){
              t.right++;t.optimally+=+(offer.cost===optimum.cost);
            }else{t.error++;t.missed+=+!!optimum}
            identities.push([k,subject,predicate,lag,head,name,action,!!optimum,offer?.commands,charge]);
          }
        }
      }
    }
  }
  return {scope:'Constructed traces with repetitions of the same behaviour. An empty calibration scene, one optional paid probe, then a different initial composition. Both roles and reversal of the occupancy change. Wrong attempts include impossible cases. No ARC scores.',data,moves,digest:digest(identities)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=study(),f=evidence+'U387d-questions.json';
  if(process.argv.includes('--save'))save(f,r);else assert.deepEqual(read(f),r);
  for(const [k,v]of Object.entries(r.data))console.log(k,v.trials,v.solvable,v.right,v.optimally,v.error,v.abstain,v.spent);
}
