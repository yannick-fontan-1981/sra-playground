// An action is first a measurement opportunity. The selection of a
// goal and the exercise of decision rights are separate experiments.
import {scan} from '../../factors/scene.mjs';
import {initialEffort} from './projects.mjs';
import {compileAtlas} from './catalogue.mjs';
import {account} from './consult.mjs';
import {bindEffect,checkEffect,inferLinks} from './effect-locations.mjs';

let atlas;
function binder(options,budget){
  const ledger=options.direct?undefined:account(atlas??=compileAtlas(),{limit:32,withdraw:options.withdraw??[]});
  const stats={branches:0,tests:0,edges:0,cuts:0,hypotheses:0,acquisitions:0};
  const pay=(n,edges=0,tests=1)=>{
    if(n+stats.branches>32||budget.edges<edges||budget.tests<tests){stats.cuts++;return false}
    stats.branches+=n;stats.edges+=edges;stats.tests+=tests;
    budget.edges-=edges;budget.tests-=tests;
    return true;
  };
  const cost={
    create(){if(!pay(1))return false;stats.created=(stats.created??0)+1;return true},
    acquire(){return pay(0)},
    test(){return pay(0)},
    project(area,body){
      // One named alternative plus a translation if required. Reserve
      // capacity to interpret the return once the action is executed.
      if(stats.branches+1+Number(body)>20){stats.cuts++;return false}
      if(!pay(1+Number(body),area*2))return false;
      stats.hypotheses++;
      return true;
    },
    learn(){
      if(!pay(4))return false;
      stats.acquisitions++;
      return true;
    }
  };
  const report=()=>{
    const calls=ledger?.records.map(({term,status,used})=>({term,status,used}))??[];
    if(stats.branches>32||stats.branches<(ledger?.cost.branches??0))throw Error('Unfunded inference');
    return {...stats,calls,left:{...budget}};
  };
  return {cost,stats,ledger,report};
}
const rank=(a,b)=>{
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return b[i]-a[i];
  return 0;
};
const correct=observed=>observed.pixels&&
  (observed.arrival===undefined||observed.arrival&&observed.released);
const describe=rule=>({type:rule.type,at:rule.learned,known:rule.observed,
  confirmed:rule.yes,rejected:rule.no});
const key=p=>JSON.stringify([p.changes,p.instance?.signature,p.destination]);
function compare(rule,h,options){
  const {yes,no}=rule;
  return [options.noRevision?0:(yes-no)/(yes+no+2),Number(h.same),
    Math.min(rule.observed,6),h.changes.length];
}
function holder(current,command,rules,meter,options){
  const claims=[];
  for(const rule of rules){
    const h=bindEffect(current,command,rule,meter.ledger,meter.cost,options);
    if(!h)continue;
    const support=compare(rule,h,options);
    claims.push({rule,h,support});
  }
  const predictions=new Map();
  for(const [i,c]of claims.entries()){
    if(c.support[0]<0)continue;
    const id=key(c.h),was=predictions.get(id);
    if(!was||rank(c.support,was.support)<0)predictions.set(id,{...c,i});
  }
  const [best,next]=[...predictions.values()].sort((a,b)=>rank(a.support,b.support));
  const reason=!best?claims.length?'contradicted':'unbound':
    next&&!rank(best.support,next.support)?'ambiguous':'forecast';
  const selected=reason==='forecast'?best.i:-1;
  return {claims,selected,reason};
}

export function createEffectReader(options={}){
  let rules,current,turn,meter,pending,budget,last;
  function sense(frame){
    if(last?.rows===frame)return last;
    const start=performance.now();
    const image=scan(frame);
    options.charge?.('sensors',performance.now()-start);
    return image;
  }
  function boundary(change){
    if(!change?.host||!budget)budget=initialEffort();
    current=pending=meter=last=undefined;
    turn=0;rules=[];
  }
  boundary();
  function consider({frame,menu,remaining}){
    if(current||pending)throw Error('Out of order');
    current=sense(frame);
    last=undefined;
    meter=binder(options,budget);
    turn++;
  }
  function commit({command}){
    if(!current||pending)throw Error('Missing consideration');
    const {claims,selected,reason}=holder(current,command,rules,meter,options);
    pending={command,claims,selected};
    const predictions=claims.map(({rule,h,support})=>({source:describe(rule),hypothesis:h,support}));
    return structuredClone({at:turn,reason,selected,predictions,cost:meter.report()});
  }
  function receive({credit,frame}){
    if(!pending)throw Error('Missing forecast');
    const {command,claims,selected}=pending;
    const next=credit?null:sense(frame);
    const outcomes=[],lessons=[];
    if(!credit&&current.w===next.w&&current.h===next.h){
      for(const {rule,h}of claims){
        const obs=checkEffect(h,current,next);
        const result=correct(obs);
        outcomes.push({...obs,result});
        if(!options.noRevision)rule[result?'yes':'no']++;
        if(result&&h.body)rule.last=h.destination;
      }
      const links=inferLinks(current,next,command,turn,meter.ledger,meter.cost,options);
      for(const law of links){
        const i=rules.findIndex(t=>t.id===law.id);
        const prev=i<0?null:rules.splice(i,1)[0];
        const learned={...law,yes:prev?.yes??0,no:prev?.no??0,observed:(prev?.observed??0)+1};
        rules.unshift(learned);
        lessons.push(describe(learned));
      }
      if(rules.length>24)rules.length=24;
    }
    const result={at:turn,outcomes,lessons,credit,cost:meter.report()};
    if(outcomes.length&&selected>=0)result.test=outcomes[selected];
    current=pending=meter=undefined;
    last=next;
    return result;
  }
  return {consider,commit,receive,boundary};
}
