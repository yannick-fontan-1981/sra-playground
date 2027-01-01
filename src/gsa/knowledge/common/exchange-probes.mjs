// Predict observable differences when replacing a source. Circuits,
// materials and specific drawings are outside this symbolic learner.
import {prepareContrast,contingentChoices} from './prepared-contrast.mjs';
import {account} from './bounded-enquiry.mjs';

// A supplied grammar of competing projections, NOT a learned ontology.
function projections(n){
  const sets=[];
  for(let i=0;i<n;i++){
    sets.push([i]);
    for(let j=i+1;j<n;j++)sets.push([i,j]);
  }
  return sets;
}
function reading(features,a,b,directed){
  if(!a)return 0;
  let n=0;
  for(const i of features)n+=Number(directed?a[i]<b[i]:a[i]!==b[i]);
  return n;
}
const shared=(features,x)=>x.offers.map(row=>features.every(i=>x.target[i]===row[i]));
const neutral=(rows)=>contingentChoices(rows,rows.map(()=>0));
function project(x,laws,rows,c,arm){
  const n=x.stations.length,m=laws.length;
  const budget=x.remaining;
  const base=neutral(rows).covered;
  const used=arm.includes('unguarded');
  const single=arm.includes('immediate');
  const order=Array.from(x.stations.keys());
  const starts=single?[null]:[null,...order];
  let first,any;
  const front=[];
  c.debit({walks:1,investigations:1,edges:n+m*x.offers.length});
  const query={
    starts,
    project(i){
      const count=i==null?1:2;
      if(!used&&count+x.latency+1>budget)return null;
      c.debit({search:1,edges:n+m*3});
      const a=i==null?x.anchor:x.stations[i];
      const prefix=i==null?null:laws.map(l=>reading(l,x.anchor,a,x.directed));
      return {i,a,count,prefix,continuations:order};
    },
    forecast({i,a,count,prefix},j){
      if(i===j)return null;
      c.debit({branches:1,tests:m,edges:m*(9+2*x.offers.length)});
      const cost=count+x.latency;
      const pulse=laws.map(l=>reading(l,a,x.stations[j],x.directed));
      const possibility=pulse.map((v,t)=>prefix?prefix[t]+'/'+v:String(v));
      const decisions=contingentChoices(rows,possibility);
      const advantage=decisions.covered-base;
      const row={first:i,second:j,possibility,common:decisions.covered,
        risk:0,switches:cost,...!arm.includes('information')&&{advantage}};
      if(i!=null)first??=row;
      if(cost+1<=budget)any??=row;
      front.push({first:i,second:j,advantage,distinct:new Set(possibility).size});
      return row;
    }
  };
  const found=prepareContrast(query);
  let chosen=found?.best;
  if(arm.includes('shadow'))chosen=undefined;
  if(arm==='ordinary')chosen=first&&first.switches+1<=budget?first:any;
  return {base,front,found,chosen};
}

// The experiment is bound to its prediction BEFORE the first action.
// The second action is prepaid and selected without looking at a future
// reading. Delay is paid on waiting for the batch, not once per sensor.
export function begin(x,arm='active'){
  if(x.target.length<2||x.target.length>4||x.stations.length>5||x.offers.length>6||
    x.observed.length>3||x.remaining<1||x.latency<0)throw Error('Outside declared scope');
  const c=account();
  c.start();
  const grammar=projections(x.target.length);
  c.debit({search:grammar.length,branches:grammar.length,edges:grammar.length*
    (6+3*x.observed.length+3*x.offers.length),tests:x.observed.length*grammar.length});
  const laws=grammar.filter(l=>x.observed.every(t=>reading(l,t.a,t.b,x.directed)===t.signal));
  if(!laws.length)throw Error('No live law');
  const rows=laws.map(l=>shared(l,x));
  const prior=neutral(rows),choice=prior.actions[0].choose;
  const can=prior.covered<rows.length&&laws.length>1&&arm!=='cold';
  let analysis;
  if(can){
    c.start();
    analysis=project(x,laws,rows,c,arm);
  }
  const t=analysis?.chosen;
  const pulse=t?[t.first,t.second].filter(k=>k!=null):[];
  return {laws,rows,choice,prior:prior.covered,analysis:analysis??null,
    pulse,remaining:x.remaining-(t?.switches??0),before:c.report(),c};
}
export function conclude(state,observed,arm='active'){
  const {c,rows,pulse,analysis}=state;
  const pay=pulse.length>0;
  c.start();
  c.debit({probes:pulse.length,tests:pay?rows.length:0,
    edges:rows.length*(4+2*rows[0].length)});
  if(state.remaining<1)return {choice:null,cost:c.report(),stop:'too-late'};
  if(pay!==!!observed||observed&&observed.length!==pulse.length)throw Error('Bad receipt');
  const key=observed?.join('/');
  const kept=rows.flatMap((row,i)=>
    !pay||analysis.chosen.possibility[i]===key?[i]:[]);
  if(!kept.length)return {choice:null,cost:c.report(),stop:'refuted'};
  const result=neutral(kept.map(i=>rows[i]));
  const choice=arm.includes('deaf')?state.choice:result.actions[0].choose;
  return {choice,kept,covered:result.covered,cost:c.report()};
}
