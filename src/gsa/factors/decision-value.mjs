// The observation matters when it can change which plan will work.
// Count distinct testable behaviours, not the number of names for a rule.
// The return value is a bound over this finite proposal set, never a
// probability calibrated on the environment.
import {encoded} from './collections.mjs';
import {verify} from './inquiry-methods.mjs';
const readable=x=>verify({predicted:x,observed:x})===true;
function ratings(rows,targets){
  let score=0;
  const calls=[];
  for(const [i,choices]of targets.entries()){
    let best=0,ids=[];
    for(let j=0;j<choices.length;j++){
      let count=0;
      for(const row of rows)count+=+(row.answers[i][j]===true);
      if(count>best){best=count;ids=[]}
      if(count===best&&best)ids.push(j);
    }
    score+=best;calls.push(ids);
  }
  return {score,calls};
}
const affordable=(q,remaining,reserve)=>{
  const {cost=1,restore=0,risk=0}=q;
  if(!Number.isSafeInteger(cost)||cost<1||!Number.isSafeInteger(restore)||restore<0||
    !Number.isFinite(risk)||risk<0)throw Error('Invalid decision cost');
  return q.available!==false&&cost+restore+reserve<=remaining;
};
export function valueOfTests({hypotheses,targets,probes,observe,achieves,remaining=Infinity,reserve=0}){
  if(!Number.isFinite(reserve)||reserve<0||!(remaining>=0))throw Error('Invalid decision reserve');
  const candidates=probes.filter(q=>affordable(q,remaining,reserve));
  const byPrediction=new Map();
  for(const h of hypotheses){
    const readings=candidates.map(q=>{
      const r=observe(h,q);
      return readable(r)?encoded(r):null;
    });
    const answers=targets.map((options,i)=>options.map(a=>{
      const r=achieves(h,a,i);
      if(r!=null&&typeof r!=='boolean')throw Error('Expected true, false or unknown');
      return r??null;
    }));
    const key=encoded([readings,answers]);
    if(!byPrediction.has(key))byPrediction.set(key,{readings,answers,members:[]});
    byPrediction.get(key).members.push(h);
  }
  const rows=[...byPrediction.values()];
  const base=ratings(rows,targets);
  let best;
  for(const [i,probe]of candidates.entries()){
    const bins=new Map();
    let absent=0;
    for(const row of rows){
      const k=row.readings[i];
      if(k===null){absent++;continue}
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(row);
    }
    if(bins.size<2)continue;
    let lower=0;
    for(const part of bins.values())lower+=ratings(part,targets).score;
    // A world with an unreadable answer can fall in any bin. It
    // contributes to the baseline and never to the guaranteed gain.
    const gain=lower-base.score;
    if(gain<=0)continue;
    const cost=(probe.cost??1)+(probe.restore??0);
    const value=gain/(cost+(probe.risk??0));
    if(!best||value>best.value||value===best.value&&cost<best.cost)
      best={probe,gain,lower,cost,value,absent,outcomes:bins.size};
  }
  return {base,classes:rows.length,best};
}
