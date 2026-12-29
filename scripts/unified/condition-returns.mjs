// The outward move, the response and the way back are separate
// observations. Replaying them against an independent hidden rule keeps
// a return from becoming a free query or a presumed reset of time.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,evidence,digest} from './harness.mjs';
import {trace,empty,paths,functions,result,proposal} from './condition-questions.mjs';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {rehearse} from '../../src/gsa/factors/condition-rehearsal.mjs';
import {activationQuestion} from '../../src/gsa/factors/condition-question.mjs';

export function excursions(k,useBack){
  return paths(k,empty).map(q=>{
    const back=q.commands.slice().reverse().map(([who,n])=>[who,-n]);
    const full=trace(q.commands.concat(back));
    assert.deepEqual(full.input.at(-1),empty);
    return {commands:q.commands,input:useBack?full.input:q.input,full:full.input,
      cost:q.cost,restore:back.length};
  });
}
const initial=[empty,empty];
function starts(k){
  return ['active','material'].map(who=>{
    const start={...empty,any:1,[who]:1};
    return {prefix:[start,start],choices:paths(k,start)};
  });
}
const counters=()=>({trials:0,solvable:0,right:0,best:0,wrong:0,skipped:0,optimistic:0,spent:0,rounds:0,futureCost:0});
function* ordinary(){
  for(const subject of ['any','active','material'])for(const predicate of Object.keys(functions))for(const lag of [0,1])
    yield {subject,predicate,lag};
}
export function compareQuestions(k,design,cache,{cases=ordinary,judge=result,estimate=proposal,
  actions=excursions,generate=conditionFamily,encode=x=>x,prefer}={}){
  const {op,useBack,strategy,limit,selector}=design;
  const scope=generate(k,{op,subjects:['any','active','material']});
  assert(!scope.truncated);
  const pack=q=>({...q,input:q.input.map(encode)});
  const queries=actions(k,useBack).map(pack),goals=starts(k).map(t=>({prefix:t.prefix.map(encode),choices:t.choices.map(pack)}));
  const budget=2*(k+1);
  function decide(prefix,rows,available,cost){
    let best=queries.filter(q=>available.includes(q)&&q.cost+q.restore<=cost);
    if(prefer)best=prefer(best,rows);
    if(!best.length)return;
    if(strategy==='short')return best[0];
    if(strategy==='dispute'){
      const r=activationQuestion(scope,rows,prefix,best,{remaining:cost,reserve:0});
      return r.test?.choice;
    }
    const d=rehearse(scope,rows,prefix,best,goals,{remaining:cost});
    return d?.best?.probe;
  }
  const t=counters(),proof=[];
  for(const secret of cases(k)){
    const {subject,predicate,lag}=secret,history=[],rows=[],actual=[...initial];
    let available=queries.slice(),prefix=initial.map(encode),remaining=budget;
    for(let round=0;round<limit;round++){
      const key=JSON.stringify(['test',k,op,useBack,strategy,history]);
      if(!cache.has(key)){
        const q=decide(prefix,rows,available,remaining);
        cache.set(key,queries.indexOf(q));
      }
      const index=cache.get(key);
      if(index<0)break;
      const q=queries[index];
      assert(available.includes(q));
      available=available.filter(z=>z!==q);
      const answer=judge(secret,actual,{input:q.full},k);
      actual.push(...q.full);
      const shown=answer.slice(0,q.input.length);
      const seq=prefix.concat(q.full.map(encode));
      for(const [i,changed]of shown.entries())rows.push({history:seq.slice(i,i+3),changed});
      // Public occupancy has returned to zero. The preceding frame
      // can still matter to a delayed response on the next excursion.
      prefix=seq.slice(-2);
      remaining-=q.cost+q.restore;
      assert(remaining>=0);
      history.push([index,shown]);
    }
    for(const [i,g]of goals.entries()){
      const key=JSON.stringify(['plan',k,op,useBack,selector,history,i]);
      if(!cache.has(key)){
        if(selector==='rank'){
          const q=estimate(scope,rows,g.prefix,g.choices);
          cache.set(key,g.choices.indexOf(q));
        }else{
          const p=rehearse(scope,rows,initial,[],goals);
          cache.set(key,p?.base.calls[i][0]??-1);
        }
      }
      const picked=cache.get(key),offer=g.choices[picked];
      const succeeds=q=>judge(secret,g.prefix,q,k).some(Boolean);
      const optimum=g.choices.find(succeeds);
      t.trials++;t.solvable+=+!!optimum;
      t.spent+=budget-remaining;t.rounds+=history.length;t.futureCost+=offer?.cost??0;
      if(!offer)t.skipped++;
      else if(succeeds(offer)){t.right++;t.best+=+(offer.cost===optimum.cost)}
      else{t.wrong++;t.optimistic+=+!optimum}
      proof.push([subject,predicate,lag,history,i,picked,!!offer&&succeeds(offer)]);
    }
  }
  return {t,proof};
}
export function qualification(){
  const cache=new Map(),out={},proof=[];
  for(const k of [2,3,4,5,6])for(const op of ['constant','all'])for(const selector of ['rank','coverage'])
    for(const useBack of [false,true])for(const strategy of ['short','dispute','decision'])for(const limit of [1,k+1]){
      const design={op,selector,strategy,limit,useBack};
      const key=[op,selector,strategy,useBack?'both':'out',limit===1?'once':'repeat'].join('/');
      const row=out[key]??=counters();
      const {t,proof:r}=compareQuestions(k,design,cache);
      for(const x of Object.keys(t))row[x]+=t[x];
      proof.push(digest([key,r]));
    }
  return {scope:'Constructed counts and independent response implementation. Same capacity and cost ceilings per arm. Repeated behaviours. The selection policy imagines two possible openings before it sees a response. The return always costs its actual length.',data:out,digest:digest(proof)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=qualification(),f=evidence+'U387e-returns.json';
  if(process.argv.includes('--save'))save(f,r);else assert.deepEqual(read(f),r);
  for(const [k,t]of Object.entries(r.data))if(k.startsWith('all/')&&k.endsWith('/repeat'))
    console.log(k,t.right,t.best,t.wrong,t.skipped,t.spent);
}
