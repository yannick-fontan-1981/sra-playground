// Translational equivalence can have a non-unit drift in either
// coordinate. A candidate is the partition into equal residues of
// a*x+b*y modulo p. Relabelling the residues defines no new witness.
import {encoded,indices,modulo,sameSequence} from './collections.mjs';

function gcd(a,b){
  while(b)[a,b]=[b,a%b];
  return a;
}
function normalized(points){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  const dx=xs.reduce((a,x)=>gcd(a,x-left),0),dy=ys.reduce((a,y)=>gcd(a,y-top),0);
  if(!dx||!dy||dx>4096||dy>4096)return;
  const grid=points.map(([x,y])=>[(x-left)/dx,(y-top)/dy]);
  if(grid.some(([x,y])=>x>=256||y>=256))return;
  return {grid,step:[dx,dy]};
}

export function phasePartitions(points,{noPeriod=false,phaseLimit=16}={}){
  const n=points?.length;
  if(noPeriod||!n||n<12||n>192||!Number.isSafeInteger(phaseLimit)||phaseLimit<4)return [];
  if(points.some(p=>!Array.isArray(p)||p.length!==2||p.some(x=>!Number.isSafeInteger(x))))return [];
  if(new Set(points.map(encoded)).size!==n)return [];
  const shape=normalized(points);
  if(!shape)return [];
  const {grid,step}=shape;
  const plans=[],seen=new Set();
  // Reserve repeated examples for fitting and an independent region.
  const maximum=Math.min(Math.floor(n/3),phaseLimit,24);
  for(let period=4;period<=maximum;period++){
    const units=indices(period).filter(k=>gcd(k,period)===1);
    const named=new Set();
    for(let a=1;a<period;a++)for(let b=1;b<period;b++){
      if(a===b||a+b===period||gcd(gcd(a,b),period)!==1||named.has(a*period+b))continue;
      for(const k of units)named.add(a*k%period*period+b*k%period);
      const colors=new Map(),groups=[],labels=[];
      for(const [i,[x,y]] of grid.entries()){
        const residue=modulo(a*x+b*y,period);
        if(!colors.has(residue)){
          colors.set(residue,groups.length);
          groups.push([]);
        }
        const label=colors.get(residue);
        labels.push(label);
        groups[label].push(i);
      }
      if(groups.length!==period||groups.some(g=>g.length<2))continue;
      const key=labels.join(',');
      if(seen.has(key))continue;
      seen.add(key);
      plans.push({operation:{drift:[a,b],period,step},groups,labels});
    }
  }
  return plans;
}

// Infer a support from interventions, independently of which field
// values would be desirable. Both changed and unchanged sites count.
export function phaseScopes(points,samples,options={}){
  if(!samples.length||samples.some(t=>!t.changed.includes(t.variable)||t.changed.length<2))return [];
  const scopes=[];
  for(const {groups,labels,operation}of phasePartitions(points,options)){
    if(!samples.every(({variable,changed})=>{
      const group=groups[labels[variable]];
      return group&&sameSequence(group,changed.slice().sort((a,b)=>a-b));
    }))continue;
    const masks=labels.map(k=>groups[k]);
    const support=new Set(samples.map(t=>labels[t.variable]));
    scopes.push({masks,operation,distinct:support.size});
  }
  return scopes;
}

function partitionEvidence(values,program,hold){
  const targets=values.slice(),{groups,operation}=program;
  let disagreements=0,confirmed=0;
  for(const group of groups){
    const votes=new Map();
    let known=0;
    for(const i of group){
      if(hold.has(i)||values[i]==null)continue;
      known++;
      const v=values[i];votes.set(v,(votes.get(v)??0)+1);
    }
    const top=[...votes].find(([,n])=>n>=2&&n*2>known);
    if(!top)return;
    const [label,count]=top;
    confirmed+=count-1;disagreements+=known-count;
    for(const i of group)targets[i]=label;
  }
  // Fit on the visible training strip. Disallow fitting a mosaic by
  // making an exception nearly as often as a verified repetition.
  if(confirmed<4*disagreements||new Set(targets).size<2)return;
  return {targets,operation,confirmed,disagreements};
}

// The entire held-out strip is excluded from choosing the phase,
// its label at each point and which rival to test first.
export function proposeField(points,values,options={}){
  if(!Array.isArray(values)||values.length!==points?.length)return;
  const plans=phasePartitions(points,options);
  if(!plans.length)return;
  const edge=Math.max(...points.map(t=>t[0]));
  const hold=new Set(options.held??points.flatMap(([x],i)=>x===edge?[i]:[]));
  if(hold.size<2||[...hold].some(i=>!Number.isInteger(i)||i<0||i>=values.length))return;
  const rivals=new Map();
  for(const program of plans){
    const fit=partitionEvidence(values,program,hold);
    if(!fit)continue;
    const key=encoded(fit.targets);
    const prior=rivals.get(key);
    if(prior)prior.aliases++;
    else rivals.set(key,{...fit,aliases:1});
  }
  const models=[...rivals.values()].sort((a,b)=>a.disagreements-b.disagreements||b.confirmed-a.confirmed);
  const [best,other]=models;
  if(!best||other&&best.disagreements===other.disagreements&&best.confirmed===other.confirmed)return;
  return {best,other,models:models.length,attempted:plans.length,held:[...hold]};
}

export function checkField(candidate,values){
  if(!candidate||candidate.best.targets.length!==values?.length)return;
  const {best:{targets},held}=candidate;
  const matched=[],missed=[],unknown=[];
  for(const i of held)(values[i]==null?unknown:targets[i]===values[i]?matched:missed).push(i);
  const distinct=new Set(matched.map(i=>targets[i])).size;
  // Demand evidence for at least two predicted values, not just a
  // background match. Unknown samples are not counted as confirmations.
  return {matched,missed,unknown,distinct,
    supported:distinct>=2&&matched.length>=Math.max(3,4*missed.length)};
}
