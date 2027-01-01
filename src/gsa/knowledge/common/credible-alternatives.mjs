// Compare possible first uses with the single course the policy could
// actually choose after an observed refusal. No branch receives the
// identity of the correct hypothesis or the expected answer.
import {createRecourseGraph} from './recovery-graph.mjs';
import {reopen} from './reopen-condition.mjs';
import {compareRoutes} from './continuation-options.mjs';
import {testTerms} from './contrast-terms.mjs';

function compareSteps(a,b){
  const x=a.ops,y=b.ops;
  if(x.length!==y.length)return x.length-y.length;
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];
  return 0;
}
const better=(a,b)=>a.some((n,i)=>n>b[i]&&a.slice(0,i).every((v,j)=>v===b[j]));
function predictions(terms,classes,meter){
  const answers=[];
  for(const {properties}of classes.values()){
    meter.used.tests+=terms.length;
    answers.push(testTerms(terms,properties)===true);
  }
  return answers;
}

function columns(classes,primary,others,meter){
  const distinct=new Map();
  for(const terms of [primary,...others]){
    const column=predictions(terms,classes,meter);
    const code=column.map(Number).join('');
    if(!distinct.has(code))distinct.set(code,column);
  }
  const rows=new Map();
  for(const [j,k]of [...classes.keys()].entries())rows.set(k,[...distinct.values()].map(t=>t[j]));
  return {rows,count:distinct.size};
}

function grade(first,second){
  const together=first.map((v,i)=>v||!!second?.[i]);
  const count=x=>x.filter(Boolean).length;
  const main=+first[0],secure=+together[0];
  const short=count(first),extended=count(together);
  return {main,secure,short,extended,ranks:{
    original:[main],
    agree:[main,short],
    insured:[main,extended],
    shared:[main,extended,short],
    defer:[secure,extended,main,short],
    neutral:[extended,short],
    cheapest:[1]
  }};
}
// A first route endorsed by every possible reading attains the upper
// bound of the protected, two-attempt objective. No rejected branch has
// to be computed unless that common prediction is later contradicted.
function shortcut(mode,candidate,measured,count){
  return {ready:true,shortcut:mode,measured,count,options:{defer:{candidate}}};
}
export function evaluate({scan,meter,limit,reset,primary,siblings,encode,economy=false}){
  const frontier=createRecourseGraph();
  const classes=new Map(),offers=[];
  const rules=[primary,...siblings];
  let unanimous;
  const measured=scan((candidate,node)=>{
    const k=encode(candidate.properties);
    if(!classes.has(k)){
      classes.set(k,candidate);
      if(economy&&rules.every(t=>{
        meter.used.tests+=t.length;
        return testTerms(t,candidate.properties)===true;
      })){
        unanimous=candidate;
        return true;
      }
    }
    frontier.add(node,k,candidate.ops.at(-1));
    offers.push({candidate,node,k});
  },frontier.edge);
  if(unanimous&&!measured.cut)return shortcut('unanimous',unanimous,measured,null);
  if(measured.cut||measured.reason||!offers.length)return {measured,ready:false};
  const matrix=columns(classes,primary,siblings,meter);
  if(!meter.book(classes.size)||!meter.book(matrix.count))return {measured,ready:false};
  if(economy){
    const possible=Array.from({length:matrix.count},(_,i)=>[...matrix.rows.values()].some(row=>row[i]));
    meter.used.comparisons+=possible.length*classes.size;
    for(const [id,candidate]of classes){
      const row=matrix.rows.get(id);
      meter.used.comparisons+=possible.length;
      if(possible.every((v,i)=>!v||row[i]))return shortcut('attainable',candidate,measured,matrix.count);
    }
  }
  const {complete,table,expanded,arcs}=frontier.distances(meter);
  if(!complete)return {measured,ready:false};
  const options={},alternatives=new Map();
  let inspected=0,recoverable=0,work=0;
  for(const {candidate,node,k}of offers){
    inspected++;
    const spare=limit-candidate.ops.length;
    const family=matrix.rows.get(k);
    let follow;
    if(spare>=2){
      const tails=[],near=[];
      for(const [id,event]of classes){
        if(k===id)continue;
        if(reset&&event.ops.length+1<=spare)tails.push({restart:true,...event});
        if(table.get(node)?.get(id)<=spare){
          const ops=frontier.path(table,node,id,meter);
          near.push({restart:false,ops,properties:event.properties});
        }
      }
      if(near.length)tails.push(...near.sort(compareSteps));
      if(!meter.book(tails.length))return {measured,ready:false};
      const sample=[{facts:candidate.properties,observed:false}];
      if(!alternatives.has(k)){
        const forecast=reopen(primary,sample,{siblings,compare:true});
        meter.used.tests+=forecast.work.terms;
        if(!meter.book(forecast.work.examined)||forecast.cut)return {measured,ready:false};
        alternatives.set(k,forecast);
      }
      const revision=alternatives.get(k);
      const selected=compareRoutes(tails,primary,sample,revision);
      const plan=selected.options[selected.result.both.explore];
      meter.used.tests+=tails.length*(primary.length+revision.siblings.reduce((s,t)=>s+t.length,0));
      work+=tails.length;
      if(plan){
        recoverable++;
        follow={ops:plan.route.ops,restart:plan.route.restart,signal:encode(plan.route.properties)};
      }
    }
    const {ranks,...facts}=grade(family,follow&&matrix.rows.get(follow.signal));
    for(const [mode,rank]of Object.entries(ranks)){
      const old=options[mode];
      meter.used.comparisons++;
      if(!old||better(rank,old.rank))options[mode]={candidate,rank,facts,follow};
    }
  }
  return {ready:true,options,count:matrix.count,profiles:classes.size,measured,inspected,recoverable,
    alternatives:work,expanded,arcs};
}
