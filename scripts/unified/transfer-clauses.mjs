// Laboratory only. The recipient supplies its alphabet of propositions
// and the known half of a law. Neither native actions nor the actual
// objective are assumed available during an autonomous evaluation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {compileWorld,seek,simulate} from '../../src/gsa/possible-world.mjs';
import {possibilities,learnClause,complete,rank} from '../../src/gsa/factors/arguments.mjs';
import {mentors} from './distill-records.mjs';

const dir='docs/unified/distillation/';
const models=mentors.map(t=>t.code);
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const sides=['pre','post'];
const twins=x=>x==='pre'?'post':'pre';

export function examples(spec,side,goal){
  const w=compileWorld(spec);
  return w.rules.map((r,i)=>{
    const input=possibilities({op:r.op,known:r[twins(side)],atoms:w.atoms,types:w.entities,
      initial:w.start,objective:goal?w.goal:[]});
    return {i,input,truth:r[side]};
  });
}
function altered(spec,i,side,literals){
  return {...spec,laws:spec.laws.map((law,j)=>j!==i?law:
    law.map((x,k)=>k===(side==='pre'?1:2)?literals.join(' '):x))};
}
// Test the generated path against the original held-out transition
// system. A syntactically plausible effect can give a false solution.
export function verify(spec,i,side,guesses){
  const correct=compileWorld(spec),predicted=compileWorld(altered(spec,i,side,guesses));
  let plan;
  try{plan=seek([predicted])}
  catch(e){if(!/Simultaneous conflict/.test(e.message))throw e;return {status:'conflict',success:false}}
  if(plan.status!=='found')return {status:plan.status,success:false};
  const run=simulate(correct,plan.path);
  return {status:run.satisfied?'valid':'false',success:run.satisfied,length:plan.path.length,
    uses:run.trace.some(t=>t.used.includes(i)),path:plan.path};
}
function assess(spec,rule,side,program,omission){
  const {i,input,truth}=rule;
  const ranked=rank(program.tree,input);
  const {guesses,best,conflict}=complete(ranked,program.threshold);
  const first=ranked.filter(t=>t.p===best);
  const top=truth.length?first.filter(t=>truth.includes(t.literal)).length/first.length:null;
  const random=truth.length?truth.length/input.length:null;
  const checked=conflict?{status:'contradiction',success:false}:verify(spec,i,side,guesses);
  return {i,truth,guesses,exact:same(guesses,truth),first:top,chance:random,omission,checked};
}
const mean=(a,k)=>a.length?sum(a,t=>t[k])/a.length:null;
function counts(rows){
  const actual=rows.filter(t=>t.truth.length>0);
  const critical=rows.filter(t=>!t.omission.success);
  return {n:rows.length,nonempty:actual.length,exact:rows.filter(t=>t.exact).length,
    nonemptyExact:actual.filter(t=>t.exact).length,
    top:mean(actual,'first'),chance:mean(actual,'chance'),
    omittedSuccess:rows.filter(t=>t.omission.success).length,newSuccess:rows.filter(t=>t.checked.success).length,
    gain:critical.filter(t=>t.checked.success).length,
    lost:rows.filter(t=>t.omission.success&&!t.checked.success).length,
    falsePlan:rows.filter(t=>t.checked.status==='false').length,
    invalid:rows.filter(t=>['conflict','contradiction'].includes(t.checked.status)).length};
}
export function study(){
  const partition=read(evidence+'U28-bank.json.gz');
  const inputs=new Map(models.map(c=>[c,read(dir+'models/'+c+'.json')]));
  const tasks=Object.fromEntries(sides.map(side=>[side,{}]));
  for(const side of sides){
    const omission=new Map([...inputs].map(([c,s])=>[c,s.laws.map((_,i)=>verify(s,i,side,[]))]));
    for(const goal of [false,true]){
      const observations=new Map([...inputs].map(([c,s])=>[c,examples(s,side,goal)]));
      const bundles=[];
      for(const {train,test} of partition.cohorts){
        const donors=train.filter(c=>inputs.has(c)),recipients=test.filter(c=>inputs.has(c));
        if(!recipients.length)continue;
        assert(!recipients.some(c=>donors.includes(c)));
        const program=learnClause(donors.map(c=>observations.get(c)));
        const reports=recipients.map(code=>{
          const spec=inputs.get(code);
          const rows=observations.get(code).map(r=>assess(spec,r,side,program,omission.get(code)[r.i]));
          return {code,source:digest(spec),rows,counts:counts(rows)};
        });
        bundles.push({donors,program,reports});
      }
      const reports=bundles.flatMap(t=>t.reports);
      assert(same(reports.map(t=>t.code),models));
      const summary=counts(reports.flatMap(r=>r.rows));
      tasks[side][goal?'withObjective':'withoutObjective']={summary,bundles};
    }
  }
  return {partition:digest(partition.identities),tasks};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=study();
  for(const [name,variants] of Object.entries(data.tasks))for(const [mode,x] of Object.entries(variants))
    console.log(name,mode,x.summary);
  save(evidence+'U65-clauses.json.gz',data);
}
