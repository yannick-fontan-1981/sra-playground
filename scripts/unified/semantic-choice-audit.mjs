// Closed experiment on paired interventions from already solved
// trajectories. Restore the history of the chosen action only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {MeaningTree,recognize,readings,measureBasis} from '../../src/gsa/factors/meaning-branches.mjs';
import {interpret,previousView} from '../../src/gsa/factors/meaning-choice.mjs';
import {interior,quality} from '../../src/gsa/factors/response-learning.mjs';
import {hypotheses} from '../../src/gsa/factors/functional-roles.mjs';

const output=evidence+'U354b-ranking.json';
const counters=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
export function measures(){
  return counters('comparisons exact ties uniquelyRanked top bestTerminal offeredTerminal loss touched predicted passed borrowed specific falseTransfers rightTransfers reviewed source');
}
export function compare(stats,scores,values){
  const hi=Math.max(...values),lo=Math.min(...values);
  if(hi===lo)return;
  const top=Math.max(...scores);
  const choices=scores.map((q,i)=>q===top?i:-1).filter(i=>i>=0);
  const share=1/choices.length;
  stats.comparisons++;
  stats.offeredTerminal+=Number(hi===2);
  stats.ties+=Number(choices.length>1);
  stats.uniquelyRanked+=Number(choices.length===1);
  stats.touched+=Number(choices.length<scores.length);
  stats.source+=Number(values[0]===hi);
  for(const i of choices){
    stats.top+=share*Number(values[i]===hi);
    stats.loss+=share*(hi-values[i]);
    stats.bestTerminal+=share*Number(values[i]===2);
  }
  stats.exact+=Number(choices.every(i=>values[i]===hi));
}
export function review(m,selection,next,credit){
  for(const {r,claim}of selection.leaders){
    const observation=measureBasis(claim,next,credit)[r.channel];
    if(observation==null||r.probability===.5)continue;
    const match=observation===(r.probability>.5);
    m.reviewed++;m.passed+=Number(match);
    m.predicted+=Number(r.probability>.5);
    if(r.inherited){
      m.borrowed++;m[match?'rightTransfers':'falseTransfers']++;
    }else m.specific++;
  }
}
export function stream({trace,source,audit},functions,consume,donorOutcomes=false){
  inspect(source,trace);
  assert(successes.includes(source.code));
  let s,previous;
  const seen=new Set();
  for(const [i,t]of trace.events.entries()){
    if(typeof t.d==='string'){s=undefined;previous=undefined;seen.clear();continue}
    const {before,after,forks}=audit.rows[i];
    s??=scan(decode(t.frame,t.w));seen.add(interior(s.rows));
    const v=recognize(s,representation(s,i,i),previous);
    const next=trace.events[i+1];
    const n=!t.credit&&next?scan(decode(next.frame,next.w)):undefined;
    const command={d:t.d,...t.xy&&{p:t.xy}};
    const evaluate=(c,r,rows)=>{
      const claims=readings(v,c),credit=r.won>before.won;
      const value=quality(seen,rows,credit,r.state==='GAME_OVER');
      assert(Number.isInteger(value));
      const observations=donorOutcomes&&!credit&&rows&&r.state!=='GAME_OVER'?{rows}:undefined;
      return {claims,value,c,...donorOutcomes&&{outcomes:claims.map(t=>measureBasis(t,observations,credit))}};
    };
    const main=evaluate(command,after,n?.rows);
    const options=[main,...forks.map(({command:{action:d,point},result,frame})=>
      evaluate({d,...point&&{p:[point.x,point.y]}},result,decode(frame,t.w)))];
    const observed=after.state==='GAME_OVER'?undefined:n;
    consume({v,options,command,n:observed,credit:t.credit,menu:t.menu});
    previous=previousView(v,observed,command,main.claims,t.credit,functions);
    s=n;
    if(t.credit)seen.clear();
  }
}
const arms=['uniform','fixed','live','both'];
export function run(inputs,version){
  const functions=version==='U354a';
  const bank=read(evidence+version+'-branches.json.gz');
  const scope=counters('episodes events actions recognized grounded functional withoutRole');
  const scores=Object.fromEntries(arms.map(k=>[k,measures()]));
  for(const item of inputs){
    const code=item.source.code;
    const eligible=bank.folds.filter(t=>t.test.includes(code));
    assert.equal(eligible.length,1);
    const [f]=eligible;
    assert(!f.donors.includes(code));assert.equal(digest(f.models),f.hash);
    const trees={fixed:new MeaningTree(f.models),live:new MeaningTree(),both:new MeaningTree(f.models)};
    stream(item,functions,({v,options,n,credit})=>{
      scope.episodes+=Number(!v.previous);scope.events++;
      for(const {claims}of options){
        scope.actions++;scope.recognized+=Number(!!claims.length);
        scope.grounded+=Number(claims.some(t=>t.path[2]!=='unassigned'));
        scope.functional+=Number(claims.some(t=>Object.hasOwn(hypotheses,t.path[2])));
        scope.withoutRole+=Number(!claims.length);
      }
      const values=options.map(t=>t.value);
      compare(scores.uniform,options.map(()=>0),values);
      for(const [name,tree]of Object.entries(trees)){
        const trials=options.map(t=>interpret(tree,t.claims));
        compare(scores[name],trials.map(t=>t.value),values);
        review(scores[name],trials[0],n,credit);
        if(name!=='fixed')for(const claim of trials[0].claims)
          tree.learn(claim.path,measureBasis(claim,n,credit));
      }
    });
  }
  return {source:bank.inputs,scope,scores};
}
export function approved(){
  const group=loadRegister().filter(t=>outside.includes(t.code));
  matchSet(group,outside);
  const inputs=teacherEvidence().concat(allCases(group));
  matchSet(inputs.map(t=>({code:t.source.code})),successes);
  return inputs;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const inputs=approved(),results={};
  for(const v of ['U352c','U354a']){
    results[v]=run(inputs,v);
    const {scope,scores}=results[v];
    console.log(v,JSON.stringify(scope));
    for(const k of arms){
      const m=scores[k];
      console.log(k,m.comparisons,m.offeredTerminal,m.touched,
        (100*m.top/m.comparisons).toFixed(2),(100*m.bestTerminal/m.offeredTerminal).toFixed(2));
    }
  }
  if(process.argv.includes('--save'))save(output,results);
  else assert.deepEqual(read(output),results);
}
