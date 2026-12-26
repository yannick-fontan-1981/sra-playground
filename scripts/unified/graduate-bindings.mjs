// Retrospective HID. Public queries and native interventions are
// distinguished from a conditional enumeration over abstract replies.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {assignments,match,consistent,separate} from '../../src/gsa/factors/bindings.mjs';
import {Sequences} from '../../src/gsa/factors/sequences.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {reviewCase,archive} from './graduate-archive.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

// This decision tree is conditional on one feedback rule. It uses the
// public length, supply and observed reuse, not a hidden solution. Each
// branch is a set of possible responses, not a credited native level.
export function alternativesFor(domain,initial,choose=separate){
  const histogram=[],remains=[],sizes=[],record=[];
  const branch=(survivors,possible,guess,history)=>{
    const depth=history.length+1;
    if(depth>40)throw Error('non-separating question');
    const groups=new Map();
    for(const value of survivors){
      const answer=match(value,guess);
      if(answer.every(t=>t===2)){
        histogram[depth-1]=(histogram[depth-1]??0)+1;
        record.push([value,depth]);continue;
      }
      const symbol=answer.join();
      if(!groups.has(symbol))groups.set(symbol,{answer,values:[]});
      groups.get(symbol).values.push(value);
    }
    for(const {answer,values} of groups.values()){
      const reply={guess,evidence:answer,absent:0,locks:answer.map((m,j)=>m===2?guess[j]:null)};
      const left=possible.filter(v=>consistent(v,reply)&&String(v)!==String(guess));
      assert(left.length&&left.length<possible.length);
      const nextHistory=history.concat(reply);
      const trial=choose(left,nextHistory);
      const width=left.length;
      remains[depth-1]=Math.max(remains[depth-1]??0,width);
      sizes[depth-1]=(sizes[depth-1]??0)+values.length*width;
      branch(values,left,trial.query,nextHistory);
    }
  };
  branch(domain,domain,initial,[]);
  const attempts=histogram.reduce((s,n,j)=>s+n*(j+1),0);
  assert.equal(record.length,domain.length);
  return {histogram,attempts,remains,sizes,proof:digest(record)};
}

const view=t=>scan(decode(t.frame,t.w));
const click=([x,y])=>({action:6,point:{x,y}});
const readout=(s,row)=>row.map(t=>s.frame[t.p[1]][t.p[0]]);
const prefix=(seq,k)=>Object.assign(new Sequences([]),{draft:{...seq.draft,k}});
async function complete(b,v,seq,expected){
  const actions=[];
  while(seq.draft.k<seq.draft.guess.length){
    const s=scan(v.frame);
    const offer=seq.propose(s,v.availableActionIds,Infinity);
    assert(offer?.command.p);
    actions.push(offer.command.p);
    v=await b.call(click(offer.command.p));
    const n=scan(v.frame);
    assert(seq.effect(n,offer));
    assert(seq.observe(s,n,offer.command,false,true).ok);
  }
  assert.equal(signature(v),expected);
  return {actions,restored:signature(v)};
}
async function erasures(b,i,seq,confirm){
  const t=seq.draft,tests=[];
  const row=t.reverse?t.target.row.toReversed():t.target.row;
  let before=await b.prefix(i);
  const expected=signature(before);
  for(const [k,cell] of row.entries()){
    const x=prefix(seq,t.k);
    const cleared=await b.call(click(cell.p));
    const copy=readout(cleared,row);
    assert.deepEqual(copy,t.guess.slice(0,k).concat(row.slice(k).map(z=>z.color)));
    const feedback=x.observe(scan(before.frame),scan(cleared.frame),{d:6,p:cell.p},false,false);
    assert.deepEqual(feedback?.correction,{kind:'erase',retained:k});
    const response=await b.call({action:confirm});
    assert.equal(signature(response),signature(cleared));
    const proof=await complete(b,response,x,expected);
    tests.push({k,copy,unchanged:signature(response),...proof});
  }
  return tests;
}
// A different contributor may enter a still-available symbol after
// feedback. Preserve previous constraints, test suffix repair and check
// the entire visible state including the palette and the ledger.
async function misentry(b,i,seq){
  const {guess,domain,source,history}=seq.draft;
  const k=Math.floor(guess.length/2),index=i-guess.length+k;
  const x=prefix(seq,k),before=await b.prefix(index);
  const s=scan(before.frame);
  const p=source.row.find(({p:[u,v]})=>{
    const ink=before.frame[v][u];
    return ink!==guess[k]&&x.draft.stock.includes(ink);
  })?.p;
  assert(p);
  const next=await b.call(click(p));
  const n=scan(next.frame);
  const correction=x.observe(s,n,{d:6,p},false,false);
  assert.deepEqual(correction?.correction,{kind:'substitution',retained:k});
  const offer=x.propose(n,next.availableActionIds,Infinity);
  assert.equal(offer?.erase,k);
  const restored=await b.call(click(offer.command.p));
  assert.equal(signature(restored),signature(before));
  const v=scan(restored.frame);
  assert(x.effect(v,offer));
  assert.equal(x.observe(n,v,offer.command,false,true).correction.retained,k);
  const proof=await complete(b,restored,x,b.expected(i));
  assert.equal(x.draft.domain,domain);
  assert.equal(x.draft.history,history);
  return {index,k,p,entered:before.frame[p[1]][p[0]],reverted:signature(restored),
    remaining:domain.length,priorReplies:history.length,...proof};
}
// Standardised repeated-label queries depend only on visible supply.
// Use the credited code afterwards to score the held-out predictions.
async function multiplicities(b,entry,seq,confirm,previous){
  const {source,stock,guess,reusable}=seq.draft;
  if(!reusable)return [];
  const trials=[];
  for(const [j,key] of stock.entries()){
    for(const n of [guess.length,guess.length-1]){
      const word=Array(n).fill(key);
      if(n!==guess.length)word.push(stock[(j+1)%stock.length]);
      const x=prefix(seq,0);
      x.draft={...x.draft,guess:word,domain:undefined,history:[]};
      let v=await b.prefix(entry.opening);
      for(const ink of word){
        const p=source.row.find(({p:[u,y]})=>v.frame[y][u]===ink).p;
        const next=await b.call(click(p));
        assert(x.observe(scan(v.frame),scan(next.frame),{d:6,p},false,true).ok);
        v=next;
      }
      const next=await b.call({action:confirm});
      const credit=next.levelsCompleted>v.levelsCompleted;
      const result=x.observe(scan(v.frame),credit?null:scan(next.frame),{d:confirm},credit,true);
      const target=entry.queries.at(-1).guess;
      const expected=match(target,word);
      const withoutConsumption=word.map((v,i)=>target[i]===v?2:target.includes(v)?1:0);
      const labels=new Map(previous);
      for(const [kind,signal] of entry.signals)labels.set(kind,signal);
      const marks=expected.map(k=>labels.get(k)??(k===0?seq.draft.history.at(-1).absent:null));
      const score=m=>m.reduce((s,k,i)=>s+Number(k!=null&&result.feedback?.evidence[i]===k),0);
      const naive=withoutConsumption.map(k=>labels.get(k)??(k===0?seq.draft.history.at(-1).absent:null));
      trials.push({word,expected,withoutConsumption,marks,naive,credit,response:result?.feedback,
        available:marks.filter(z=>z!=null).length,correct:score(marks),
        naiveAvailable:naive.filter(z=>z!=null).length,naiveCorrect:score(naive)});
    }
  }
  return trials;
}
export async function diagnose(){
  const r=sources.find(t=>t.code==='MIND');
  const c=read(archive).cases.find(t=>t.code===r.code);
  reviewCase(r,c.trace,c.audit);
  const {events}=c.trace;
  const x=new Sequences([]),levels=[];
  const h=dispatcher(r.seed),b=bench(h,r);
  let entry,domain;
  try{
    for(const [i,t] of events.entries()){
      if(!i||events[i-1].credit){
        x.boundary();
        entry={level:levels.length+1,opening:i,queries:[]};
        levels.push(entry);
      }
      const s=view(t),q=x.draft;
      const full=q&&q.k===q.guess.length;
      const next=t.credit?undefined:view(events[i+1]);
      let attempt;
      if(full){
        const {guess,stock,reusable,history}=q;
        assert.deepEqual(guess,r.intents[i].inference.guess);
        if(!history.length){
          domain=assignments(stock,guess.length,reusable);
          entry.structure={stock,length:guess.length,reusable,size:domain.length};
          entry.erasures=await erasures(b,i,x,t.d);
          entry.conditional={
            split:alternativesFor(domain,guess),
            first:alternativesFor(domain,guess,v=>({query:v[0]}))
          };
        }
        if(history.length===1)entry.repair=await misentry(b,i,x);
        const remaining=q.domain??domain;
        assert(remaining.some(z=>String(z)===String(guess)));
        attempt={i,guess,prior:remaining.length,credit:t.credit,
          partition:q.choices?.largest,compared:q.choices?.tried};
        entry.queries.push(attempt);
        if(t.credit){
          const model=q.history.map(t=>match(guess,t.guess));
          assert(history.every(t=>consistent(guess,t)));
          entry.compatibility=model;
          const lexicon=new Map(),reverse=new Map();
          for(const [j,row] of model.entries())for(const [k,v] of row.entries()){
            const signal=history[j].evidence[k];
            if(signal==null)continue;
            if(lexicon.has(v))assert.equal(lexicon.get(v),signal);
            if(reverse.has(signal))assert.equal(reverse.get(signal),v);
            lexicon.set(v,signal);reverse.set(signal,v);
          }
          entry.signals=[...lexicon.entries()];
          entry.extra=await multiplicities(b,entry,x,t.d,levels.slice(0,-1).flatMap(v=>v.signals));
        }
      }
      const response=x.observe(s,next,{d:t.d,p:t.xy},t.credit,!!r.intents[i].inference,i);
      assert(!x.rejected);
      if(full&&!t.credit){
        const {feedback,possible}=response;
        assert.deepEqual(feedback,r.intents[i].response.feedback);
        const last=domain.filter(z=>consistent(z,feedback)&&String(z)!==String(feedback.guess));
        Object.assign(attempt,{feedback,alone:last.length,combined:possible});
      }
    }
    return {code:r.code,source:r.hash,levels,costs:b.costs,proof:digest(levels)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const a=await diagnose();
  save(process.argv[2]??evidence+'U148l-bindings.json.gz',a);
  for(const v of a.levels)console.log(v.level,v.queries.map(t=>t.prior),v.conditional.split.attempts,v.conditional.first.attempts);
  console.log(a.costs);
}
