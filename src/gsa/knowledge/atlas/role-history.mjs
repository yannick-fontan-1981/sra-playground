import {competition} from './history-selection.mjs';
import {reinterpret} from './history-revision.mjs';

// Construct a condition of action in the coordinates of an effect.
// 0 separates two measured transitions. 1 and 2 address the start
// and end of the proposed change. No word or length denotes a method.
const ORIGIN=1,END=2;
const depth=3; // fourteen nonempty probe words fit in the branch account
const suffix=(row,n)=>n?row.slice(-n):[];
const context=sequence=>suffix([0,0,0,...sequence],depth);
const code=t=>t.join('');
const copyRow=({past,effect})=>({past:past.slice(),effect});
const startsAfterBoundary=row=>row.every((v,i)=>v!==0||row.slice(0,i).every(u=>u===0));

function validate(prior){
  if(prior==null)return [];
  const rows=prior.evidence;
  if(prior.version!==1||Object.keys(prior).sort().join()!=='evidence,version'||
    !Array.isArray(rows)||!rows.length||rows.length>14||
    !rows.every(r=>r&&Object.keys(r).sort().join()==='effect,past'&&
      Array.isArray(r.past)&&r.past.length===depth&&r.past.at(-1)&&
      r.past.every(v=>v===0||v===ORIGIN||v===END)&&startsAfterBoundary(r.past)&&
      (r.effect===0||r.effect===1))||
    new Set(rows.map(t=>code(t.past))).size!==rows.length||!rows.some(r=>r.effect))
    throw Error('Invalid relational evidence');
  return rows.map(copyRow);
}

function order(rows,cost){
  if(!rows.length)return 0;
  if(!cost.test(rows.length*depth)||!cost.assess(1,rows.length*depth))return;
  const term='reasoning.induction.context';
  if(cost.q)return cost.q.ask(term,{
    [term+'#predecessors']:rows.map(r=>r.past),[term+'#outcomes']:rows.map(r=>r.effect)
  },'conditions-of-an-effect').value;
  for(let n=0;n<=depth;n++){
    if(rows.every((r,i)=>rows.slice(0,i).every(t=>t.effect===r.effect||
       !suffix(r.past,n).every((v,j)=>v===t.past[depth-n+j]))))return n;
  }
}

// Some experiments are valuable because of the next observation they
// make accessible. Compare how many still possible contexts the failure
// branch would test before the next opportunity to return to this prefix.
function coverage(queue,prefix,tables,cost){
  const score=new Map();
  if(!cost.assess(1,queue.length*depth*depth))return;
  for(const word of queue){
    if(!word.length||word.length>cost.budget.probes)continue;
    const newContexts=new Set(),s=prefix.slice(-depth);
    let quality=0;
    for(const [j,role]of word.entries()){
      s.push(role);
      for(let n=1;n<=depth&&n<=s.length;n++){
        const tail=suffix(s,n),k=code(tail);
        if(!tail.includes(END)||tables[n].has(k)||newContexts.has(k))continue;
        newContexts.add(k);
        quality+=depth-j;
      }
    }
    score.set(word[0],Math.max(score.get(word[0])??0,quality));
  }
  return score;
}

function candidates(prefix,rows,width,allowance,cost,options){
  // Every extension keeps the current public prefix. Before a possible
  // arrival at a particular site, that site must have been addressed.
  // Prefer a supported prediction over another test. In its absence,
  // distinguish the shortest still unexplained histories.
  const tables=Array.from({length:depth+1},(_,n)=>
    new Map(rows.map(t=>[code(suffix(t.past,n)),t.effect])));
  const hits=[],tests=[],queue=[[]];
  for(const part of queue){
    if(part.length>=Math.min(allowance,depth))continue;
    for(const v of [END,ORIGIN]){
      if(!cost.open()||!cost.test(depth))return {lack:'composition-budget'};
      const word=part.concat(v),seq=prefix.concat(word),past=context(seq);
      const named=(options.allowStale?seq:past).includes(END);
      const effect=tables[width].get(code(suffix(past,width)));
      if(named&&effect===1){
        hits.push({word,past,effect});continue;
      }
      if(named){
        for(let n=Math.max(1,width);n<=depth;n++){
          if(!tables[n].has(code(suffix(past,n)))){
            tests.push({word,past,effect,untried:n});break;
          }
        }
      }
      queue.push(word);
    }
    // With a predicted continuation, no longer one can beat it.
    if(hits.length)break;
    if(!rows.length&&tests.length)break;
  }
  const values=options.coverHistory&&!hits.length&&tests.length>1&&coverage(queue,prefix,tables,cost);
  const rank=t=>values?.get?.(t.word[0])??0;
  const best=hits[0]??tests.sort((a,b)=>rank(b)-rank(a)||a.untried-b.untried||a.word.length-b.word.length)[0];
  return best?{best,alternatives:hits.length+tests.length,
    ...values&&{coverage:[...values]}}:{lack:'no-new-context'};
}

// Trials are temporary. The only exportable material is the projection
// of measured contrasts onto role histories, after independent reuse.
export function createHistory(options={}){
  let prior=validate(options.historyEvidence);
  if(prior.length&&options.historyBank)throw Error('Ambiguous source');
  const pool=options.historyBank&&competition(options,validate,order,depth);
  const revision=options.reinterpretHistory?reinterpret(options,depth):undefined;
  const local=[],visits=new Set();
  let from,to,prefix=[],prepared,actual,revoked,ambiguous;
  function plan(state,proposal,receipt,remaining,cost){
    prepared=actual=undefined;
    const rebuilding=revision?.active;
    if(ambiguous&&!rebuilding)return {lack:'inconsistent-context'};
    if(state.where!==from||receipt.target!==to){
      from=state.where;to=receipt.target;prefix=[];
    }
    const rows=prior.concat(local),width=rebuilding?depth:order(rows,cost);
    if(width==null)return {lack:'no-context-induction'};
    const available=remaining-proposal.plan.length+1;
    if(available<=0)return {lack:'no-time-to-compose'};
    const selected=rebuilding?revision.proposal(prefix,proposal.plan.length,remaining,cost):
      pool?.compare(prefix,proposal.plan.length,remaining,cost);
    if(selected?.lack)return selected;
    const result=selected?{best:{word:[selected.role]},alternatives:selected.alternatives.length}:
      candidates(prefix,rows,width,available,cost,options);
    if(!result.best)return result;
    const {best,alternatives}=result;
    const role=best.word[0],past=context(prefix.concat(role));
    const supports=rows.filter(t=>code(suffix(t.past,width))===code(suffix(past,width)));
    const expect=supports[0]?.effect;
    const possible=options.allowStale?role===END||prefix.includes(END):past.includes(END);
    const predicted=selected?(selected.uncertain?null:selected.forecast[0]):possible?expect:0;
    const needsMeasure=predicted==null||best.untried!=null||selected?.experiment;
    if(needsMeasure&&(!cost.budget.probes||!cost.budget.investigations&&!prefix.length))
      return {lack:'no-experiment-budget'};
    if(needsMeasure){
      cost.budget.probes--;
      if(!prefix.length)cost.budget.investigations--;
    }
    const request=role===END?to:from;
    prepared={from,to,role,request,past,word:best.word,width,alternatives,
      ...selected&&{selected},...result.coverage&&{coverage:result.coverage},
      source:prior.length,local:local.length,supports:supports.length,
      prediction:predicted??null,contrast:possible?['arrival','unchanged']:['unchanged','unexpected'],
      ...best.untried&&{test:best.untried},...revoked&&{revoked:true}};
    return structuredClone(prepared);
  }
  function commit(index){
    // Never train on a nomination that was not carried out.
    actual=prepared?.request===index?prepared:undefined;
    return !!actual;
  }
  function update(state,s,n,review,cost){
    if(!actual){revision?.interrupt();prefix=[];return}
    const p=actual;
    actual=undefined;
    if(!review.measured||review.lack){revision?.interrupt();return}
    const motion=!!review.displaced;
    if(!motion&&(!review.denied||s.w!==n.w||s.h!==n.h||
       !cost.assess(1,s.w*s.h)||!s.rows.every((row,y)=>row.every((v,x)=>n.rows[y][x]===v)))){
      revision?.interrupt();prefix=[];return {status:'unmeasured'};
    }
    if(!cost.test(local.length+prior.length+1))return {status:'insufficient'};
    const effect=Number(motion),past=p.past;
    const contrary=p.prediction!==null&&p.prediction!==effect;
    const verdict=pool?.receive(p.selected,effect,cost);
    const changed=revision?.measure(p.selected,p.role,effect,cost,verdict);
    const removed=!!(prior.length&&contrary&&!options.holdHistory);
    if(removed){prior=[];revoked=true}
    const old=local.find(t=>code(t.past)===code(past));
    if(old&&old.effect!==effect)ambiguous=true;
    if(!old)local.push({past:past.slice(),effect});
    if(motion){visits.add(p.from+','+p.to);prefix=[]}
    else prefix.push(p.role);
    // The next proposal re-reads the context length. While sources
    // remain live, billing the same inference twice serves no decision.
    const width=verdict?.after||revision?.active?undefined:order(prior.concat(local),cost);
    return {status:motion?'arrival':'unchanged',past:past.slice(),effect,contrary,removed,
      ...verdict&&{selection:verdict},
      ...changed&&{revision:changed,staticConflict:!!ambiguous},
      width,conflict:!!ambiguous&&!revision?.active,distinct:visits.size};
  }
  function exportAfterCredit(){
    if(revision?.active||ambiguous||visits.size<2||!local.length)return;
    return {version:1,evidence:local.map(copyRow).sort((a,b)=>code(a.past).localeCompare(code(b.past)))};
  }
  return {plan,commit,update,exportAfterCredit};
}
