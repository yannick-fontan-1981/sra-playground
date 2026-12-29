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
export function valueOfTests({hypotheses,targets,probes,observe,achieves,remaining=Infinity,reserve=0,joint}){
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
  const paid=q=>(q.cost??1)+(q.restore??0);
  function evaluate(i,j){
    const probe=candidates[i],next=candidates[j];
    const bins=new Map();
    let absent=0;
    for(const row of rows){
      const x=row.readings[i],y=row.readings[j];
      if(x===null||next&&y===null){absent++;continue}
      const k=next?encoded([x,y]):x;
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(row);
    }
    if(bins.size<2)return;
    let lower=0;
    for(const part of bins.values())lower+=ratings(part,targets).score;
    // A world with an unreadable answer can fall in any bin. It
    // contributes to the baseline and never to the guaranteed gain.
    const gain=lower-base.score;
    if(gain<=0)return;
    const cost=paid(probe)+(next?paid(next):0);
    const value=gain/(cost+(probe.risk??0)+(next?.risk??0));
    if(!best||value>best.value||value===best.value&&cost<best.cost)
      best={probe,gain,lower,cost,value,absent,outcomes:bins.size,...next&&{next}};
  }
  for(let i=0;i<candidates.length;i++)evaluate(i);
  // Two individually inconclusive tests can jointly identify the
  // deciding circumstance. Only consider explicitly repeatable pairs.
  // The continuation is an estimate, never a licence to execute it
  // without first checking the return and revising the predictions.
  if(!best&&joint){
    const {follow,limit=64}=joint;
    if(typeof follow!=='function'||!Number.isSafeInteger(limit)||limit<1)
      throw Error('Invalid joint test budget');
    let examined=0,truncated=false;
    pairs:for(const [i,a]of candidates.entries())for(const [j,b]of candidates.entries()){
      if(a===b||paid(a)+paid(b)+reserve>remaining)continue;
      if(examined===limit){truncated=true;break pairs}
      examined++;
      if(follow(a,b)!==true)continue;
      evaluate(i,j);
    }
    return {base,classes:rows.length,best,joint:{examined,truncated}};
  }
  return {base,classes:rows.length,best};
}
