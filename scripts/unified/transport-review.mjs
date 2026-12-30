// HID-symbolic/1 on a source outside the historical evaluation cohort.
// The recorded alternatives belong to a separate, counted native instrument.
import assert from 'node:assert/strict';
import {read,save,digest,sum} from './harness.mjs';
import {symbolicStudy} from './symbolic-study.mjs';
import {instrument} from './transport-observations.mjs';
import {selectInstrument} from './transport-instrument.mjs';
import {schedule} from './transport-schedule.mjs';
import {target,budget} from './transport-teacher.mjs';

const sorted=a=>[...a].sort((x,y)=>x-y);
export function checkShortage({items,targets,choices}){
  assert.equal(items.length,choices.length);
  assert.equal(items.length,new Set(items).size);
  assert.deepEqual(sorted(new Set(choices.flat())),sorted(targets));
  assert(items.length>targets.length);
  return choices.every(row=>row.length>0);
}

export function resumption(events){
  const debts=[];
  for(const [i,{proposal:p,observation:o}] of events.entries()){
    const {amount,goals,items}=p.facts;
    if(o.detail.amount>=amount)continue;
    const left=goals.filter(q=>items.includes(q));
    const vacant=left.find(q=>!o.returns.find(t=>t.id==='etat/'+p.action[0]).actual[1].includes(q));
    assert(vacant!=null);
    let total,place;
    for(let j=i+1;j<events.length&&(!total||!place);j++){
      const {proposal:t,observation:u}=events[j];
      assert.equal(p.level,t.level);
      if(u.detail.amount>=amount)total??=j-i;
      if(u.returns.find(v=>v.id==='etat/'+t.action[0]).actual[1].includes(vacant))place??=j-i;
    }
    assert(total&&place&&p.step+Math.max(total,place)<=budget);
    debts.push({step:p.step,vacant,total,place});
  }
  return debts;
}

export function review(source,book){
  const sessions=schedule(source);
  assert.equal(book.schedule,digest(sessions.map(t=>t.roles)));
  assert.equal(book.goals.length,source.levels);
  const levels=sessions.map(({roles},i)=>({goal:book.goals[i],program:roles.join(' ')}));
  const reader=instrument(source);
  const study=symbolicStudy(reader.test,{...book,levels},selectInstrument(),reader);
  const {events,summary}=study;
  assert.equal(summary.forks,events.length*3);
  const counts={};
  let at=0;
  const cases=study.summary.ends.map((end,i)=>{
    const local=events.slice(at,end);
    at=end;
    const cuts=[];
    let pushes=0;
    for(const {proposal:p,observation:o,assessment:a} of local){
      assert.equal(a.status,'supported','unexpected return at '+p.index);
      counts[p.role]=(counts[p.role]??0)+1;
      assert.equal(o.alternate.length,3);
      for(const t of p.facts.options){
        if(t.d===p.action[0]){
          assert(!t.cut);
          if(t.push)pushes++;
        }else if(t.cut){
          const collective=checkShortage(t.cut);
          cuts.push({step:p.step,action:t.d,collective});
        }
      }
    }
    const costs=reader.costs[i],debts=resumption(local);
    assert.equal(costs.commands,costs.unchanged+costs.recovered);
    assert.equal(costs.recovered,costs.undo+costs.restarts);
    return {level:i+1,actions:local.length,pushes,costs,cuts,debts,proof:local.at(-1).assessment.proof};
  });
  const debts=cases.flatMap(t=>t.debts),cuts=cases.flatMap(t=>t.cuts);
  const costs=Object.fromEntries(Object.keys(reader.costs[0]).map(k=>[k,sum(reader.costs,t=>t[k])]));
  const report={...summary,countsByRole:counts,pushes:sum(cases,t=>t.pushes),costs,
    shortage:cuts.length,collective:cuts.filter(t=>t.collective).length,
    losses:debts.length,different:debts.filter(t=>t.total!==t.place).length,
    latestCount:Math.max(...debts.map(t=>t.total)),latestPlace:Math.max(...debts.map(t=>t.place))};
  return {study,report,cases};
}

if(import.meta.main){
  const [mode='--check']=process.argv.slice(2);
  assert(['--check','--write'].includes(mode));
  const result=review(read(target+'teacher.json.gz'),read(target+'questions.json'));
  const file=target+'decisions.json.gz';
  if(mode==='--write')save(file,result);
  else assert.equal(digest(read(file)),digest(result));
  console.log(result.report);
}
