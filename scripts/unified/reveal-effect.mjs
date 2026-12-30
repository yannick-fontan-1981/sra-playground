import assert from 'node:assert/strict';
import {main} from './reveal-mask.mjs';
import {sum,digest} from './harness.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {recentlyMoved} from '../../src/gsa/factors/credited-relations.mjs';
import {comparable} from '../../src/gsa/factors/expose-effects.mjs';
import {preparable,arrival} from '../../src/gsa/factors/operation-context.mjs';

export function propose(events){
  let prior,asked=false,level=1;
  const learned=new Set(),requests=[];
  for(const [i,t]of events.entries()){
    if(!asked){
      const s=scan(t.view);
      if(prior&&recentlyMoved(prior.s,prior.command,s))learned.add(prior.command.d);
      const q=prior&&preparable(prior,s,t.menu,learned);
      if(q){
        requests.push({i,level,q,key:digest(t.view),menu:t.menu});
        asked=true;
      }
      prior=move(t.action)?{s,command:{d:t.action}}:undefined;
    }
    if(t.credit){prior=undefined;asked=false;learned.clear();level++}
  }
  return requests;
}
export const reading=(frame,plan,ops)=>arrival(scan(frame),plan,ops);
export function inspect(q,branches,remaining){
  const pick=(k,i=0)=>branches[k].history[i]?.effect;
  const a=pick('a'),b=pick('ba'),c=pick('ca');
  const ba=pick('ba',1),ca=pick('ca',1),bb=pick('bb',1),ab=pick('ab',1);
  const match=comparable(q,b?.role,c?.role);
  const verified=!!(a?.matched&&match?.control&&match.projected);
  const paired=!!(verified&&ba&&ca);
  const difference=paired&&!ba.matched&&ca.matched;
  const opposite=paired&&ba.matched&&!ca.matched;
  const win=k=>!!branches[k].history.at(-1).credited;
  const paid=(k,n)=>!!branches[k].history[n]?.credited;
  const credit=paid('ba',1);
  const necessary=credit&&!win('a');
  const only=necessary&&!win('ab')&&!win('bb')&&!win('ca');
  return {verified,paired,difference,opposite,
    blocked:paired&&!ba.matched,other:paired&&!ca.matched,
    both:paired&&!ba.matched&&!ca.matched,continued:paired&&ba.matched&&ca.matched,
    repeated:!!(difference&&bb?.matched),order:!!(difference&&ab?.matched),
    strict:!!(difference&&bb?.matched&&ab?.matched),
    visible:!!(ba&&ca),eligible:!!match,achieved:!!match?.projected,
    seen:!!a?.matched,same:!!match?.control,credit,necessary,only,
    preparedCredit:verified&&credit,shorter:credit&&remaining>2,
    reversedCredit:paid('ab',1),controlCredit:paid('ca',1),
    earlier:win('a')||paid('ba',0)||paid('ca',0),
    missing:!a||!b||!c||!ba||!ca};
}
export function summarize(rows,list,costs){
  const data=list.flatMap((g,i)=>{
    assert.equal(rows[i].code,g.code);
    return g.cases.map(t=>{
      const {q,level}=g.requests.find(r=>r.i===t.i);
      const remaining=rows[i].steps.slice(t.i).filter(r=>r.level===level).length;
      return {code:g.code,level,q,seen:inspect(q,t.branches,remaining)};
    });
  });
  const group=a=>{
    const fields=Object.keys(data[0]?.seen??{});
    const distinct=f=>new Set(a.filter(f).map(t=>t.code)).size;
    return {attempts:a.length,games:distinct(()=>true),
      ...Object.fromEntries(fields.map(k=>[k,a.filter(t=>t.seen[k]).length])),
      effects:distinct(t=>t.seen.difference),wins:distinct(t=>t.seen.credit)};
  };
  const offered=sum(list,t=>t.requests.length);
  return {...costs,offered,unaffordable:offered-data.length,all:group(data),
    cold:group(data.filter(t=>!t.q.known)),known:group(data.filter(t=>t.q.known)),
    levelOne:group(data.filter(t=>t.level===1)),
    edge:group(data.filter(t=>t.q.change.add.includes('edge'))),
    interior:group(data.filter(t=>!t.q.change.add.includes('edge')))};
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await main(input,events,out,Number(i),Number(n),{tag:'U477',reading,propose,summarize});
}
