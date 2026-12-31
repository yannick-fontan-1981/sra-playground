// One cluster is the complete matched base, including all appearances,
// rebindings and both hidden laws. These intervals describe this design,
// without any extrapolation to the native panel.
import {pathToFileURL} from 'node:url';
import {digest,families} from './pulse-draw.mjs';
import {arms} from './pulse-subject.mjs';
import {restore} from './pulse-campaign.mjs';
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const quantile=(x,p)=>x.length?x[Math.max(0,Math.ceil(p*x.length)-1)]:null;
const levels=(x)=>Number(x.won);
const many=(a,k)=>sum(a.map(t=>Number(t[k]??0)));
const groupBy=(rows,fn)=>[...Map.groupBy(rows,fn)];
const rounded=x=>Number(x.toFixed(4));

function distribution(xs){
  const sorted=xs.slice().sort((a,b)=>a-b);
  return [0.5,0.95,1].map(p=>rounded(quantile(sorted,p)));
}

export function aggregate(rows,name){
  const runs=rows.map(x=>x.outputs[name]),times=runs.flatMap(r=>r.times);
  const totals=runs.map(r=>r.times.at(-1).used??{});
  return {n:runs.length,wins:many(runs,'won'),steps:many(runs,'commands'),
    lost:runs.filter(r=>r.firstLoss!=null).length,abstentions:runs.filter(r=>!['budget','credit'].includes(r.stop)).length,
    branches:Math.max(...times.map(t=>t.branches)),expansions:many(totals,'search'),
    transitions:many(totals,'edges'),tests:many(totals,'tests'),
    cpu:many(runs.map(r=>r.cost),'us'),ms:distribution(times.map(t=>t.total)),
    residual:distribution(times.map(t=>t.residual)),choose:distribution(times.map(t=>t.choose)),
    perception:distribution(times.map(t=>t.perception)),search:distribution(times.map(t=>t.search))};
}

export function pair(rows,name='cold',candidate='transfer'){
  let gains=0,losses=0,changed=0;
  for(const {outputs} of rows){
    const t=outputs[candidate],a=outputs[name];
    gains+=Number(t.won&&!a.won);losses+=Number(!t.won&&a.won);
    changed+=Number(a.trajectory!==t.trajectory);
  }
  return {gains,losses,delta:gains-losses,changed};
}

export function interval(rows,seed,other='cold',candidate='transfer'){
  const families=groupBy(rows,r=>r.family).map(([,rs])=>groupBy(rs,r=>r.label)
    .map(([,a])=>pair(a,other,candidate).delta));
  const sample=[];
  let r=parseInt(seed.slice(0,8),16);
  for(let j=0;j<4096;j++){
    let d=0;
    for(const xs of families)for(let i=0;i<xs.length;i++){
      r=(Math.imul(1664525,r)+1013904223)>>>0;
      d+=xs[Math.floor((r/2**32)*xs.length)];
    }
    sample.push(d/rows.length);
  }
  sample.sort((a,b)=>a-b);
  return [0.025,0.975].map(p=>rounded(quantile(sample,p)));
}

export function outcome(dir){
  const closed=restore(dir,'closed'),plan=restore(dir,'draw'),training=restore(dir,'sources');
  if(closed.completed.join()!==families.join()||closed.blueprint!==digest(plan)||
    closed.rotations!==digest(training.rotations))throw Error('Campaign incomplete');
  const rows=[],oracle=[],assisted=[];
  const admissions=training.rotations.map(r=>{
    const {fit,reason}=training.bank.read(r.admission).result;
    return {target:r.target,compact:r.compact,kind:r.kind,donors:r.donors,reason:reason??fit.reason,
      counts:fit.counts,memory:r.memory};
  });
  const counts={source:training.replayed,target:0};
  for(const family of families){
    const part=restore(dir,family);
    counts.target+=part.replayed;
    for(const item of part.oracles)oracle.push({family,...item});
    for(const {label,outputs,side,category,compact,image,force,directMatch,passiveMatch}of part.rows){
      const members=force==null?rows:assisted;
      members.push({family,label,side,category,compact,image,directMatch,passiveMatch,outputs});
    }
  }
  const summary=group=>({
    count:group.length,solved:Object.fromEntries(Object.keys(arms).map(n=>
      [n,sum(group.map(x=>levels(x.outputs[n])))])),...pair(group)
  });
  const costs=Object.fromEntries(Object.keys(arms).map(k=>[k,aggregate(rows,k)]));
  return {seed:closed.seed,counts,admissions,oracle,
    solvable:oracle.flatMap(o=>o.full).filter(v=>v.possible).length,
    publicPairs:oracle.filter(o=>o.joint.possible).length,
    incompatible:oracle.filter(o=>o.joint.incompatible).length,
    total:summary(rows),families:Object.fromEntries(groupBy(rows,r=>r.family).map(([k,t])=>[k,summary(t)])),
    categories:Object.fromEntries(groupBy(rows,r=>r.category).map(([k,t])=>[k,summary(t)])),
    costs,mismatches:{local:rows.filter(t=>!t.directMatch).length,observer:rows.filter(t=>!t.passiveMatch).length},
    difference:Object.fromEntries(Object.keys(arms).map(k=>[k,pair(rows,k)])),
    low:pair(rows,'lowCold','lowTransfer'),interval:interval(rows,closed.seed),
    forced:Object.fromEntries([0,1].map(k=>[k,Object.fromEntries(Object.keys(assisted[0].outputs)
      .map(n=>[n,aggregate(assisted.filter(x=>x.side===k),n)]))]))};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(outcome(process.argv[2])));
