// Chronological use of the same equations as spatial completion.
// A reset, undo or new observation domain interrupts a series. A
// candidate is evaluated before the command, not on its consequence.
import {forecasts} from './credence.mjs';
export function measures(rows){
  const props=new Map();
  for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
    const c=rows[y][x];
    if(!props.has(c))props.set(c,[0,x,y,x,y]);
    const r=props.get(c);
    r[0]++;r[1]=Math.min(r[1],x);r[2]=Math.min(r[2],y);
    r[3]=Math.max(r[3],x);r[4]=Math.max(r[4],y);
  }
  return props;
}
export function quantity(frame,c,j){
  const t=frame.get(c);
  if(!j)return t?.[0]??0;
  if(t)return t[j]+t[j+2];
}
const command=c=>c.d+'@'+String(c.p);
export function anticipate(history,rows,action,tree,options={}){
  const current={values:measures(rows),command:command(action)};
  history.push(current);
  if(history.length>7)history.shift();
  const estimates=[];
  if(history.length<3)return estimates;
  const repeated=history.every(x=>x.command===current.command);
  const domain={...options,numeric:true,repeated,spatial:false},gap=history.length;
  for(const [c]of history[0].values)for(const j of [0,1,2]){
    const xs=history.map(t=>quantity(t.values,c,j));
    if(xs.includes(undefined)||new Set(xs).size===1)continue;
    const cases=forecasts(xs.concat(null),gap,domain,tree);
    if(!cases.length)continue;
    // Evidence quality is the first criterion. An equal claim in
    // favour of an incompatible consequence suspends the prediction.
    const score=t=>t.confidence+t.checks-t.cost/(gap+1);
    cases.sort((a,b)=>score(b)-score(a));
    const best=cases[0];
    if(best.wanted<0||cases.some(q=>score(q)===score(best)&&q.wanted!==best.wanted))continue;
    estimates.push({c,j,wanted:best.wanted,last:xs.at(-1),rule:best.rule,checks:best.checks,
      repeated,confidence:best.confidence,mask:best.mask});
  }
  return estimates;
}
export function bindTime(ask,estimates){
  let values;
  for(const t of estimates){
    ask('seriesForecast',null,t.wanted,'the regularity fails on this command',n=>{
      values??=measures(n.rows);
      return quantity(values,t.c,t.j)??null;
    },undefined,t);
  }
}
