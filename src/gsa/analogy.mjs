// A portable hypothesis, never a donor command. Recover assignments of roles
// via witnessed relations, then measure differences of public properties.
import { fact } from '../sic/algebra/inference.ts';
import { relationalMemory } from '../sic/algebra/analogy.ts';
import { properties } from './experience.mjs';

const names=kind=>kind==='point'?['edit','contact','remote']:['edit'];
const keyOf=({kind,options,vector:v})=>[kind,options,...(kind==='point'
  ? [v[10]>0,v[8]>0,v[12]===4] : [v[1]>=2,v[2]>=2])];
const graph=(keys,prefix,receipt)=>{
  const input=prefix+'/input',site=prefix+'/site';
  const [kind,menu,...rest]=keys;
  const roles=kind==='point'?['edge','repeats','dominant']:['crowded','majority'];
  return {
    input,site,
    premises:[
      fact('affords/'+menu,{input},receipt),fact('test/'+kind,{input,site},receipt),
      ...rest.map((v,i)=>fact(roles[i]+'/'+v,{site},receipt)),
    ],
  };
};

export function difference(a,b) {
  if(a.kind!==b.kind)return {cost:Infinity,missing:['family']};
  let cost=a.options===b.options?0:2;
  const missing=cost?['menu']:[];
  for(let i=0;i<a.vector.length;i++) {
    if(a.vector[i]===b.vector[i])continue;
    cost+=1+Math.abs(a.vector[i]-b.vector[i])/4;
    missing.push(properties[i]);
  }
  return {cost,missing};
}
const votes=(rows,feature)=>rows.reduce((n,x)=>n+Number(x.outcome[feature]),0);
const rate=(ys,n)=>(ys+1)/(n+2);
const byEffect=(kind,f)=>Object.fromEntries(names(kind).map(k=>[k,f(k)]));

function validate(r) {
  if(Object.keys(r).sort().join()!=='outcome,signature')throw Error('Unscoped memory');
  const {signature:s,outcome:o}=r;
  if(Object.keys(s).sort().join()!=='kind,options,vector'||
    !['point','pulse','axis'].includes(s.kind)||!/^[01]{3}$/.test(s.options)||
    s.vector.length!==(s.kind==='point'?properties.length:6)||
    s.vector.some(k=>!Number.isInteger(k)||k<0||k>5)||
    Object.keys(o).sort().join()!==names(s.kind).sort().join()||
    Object.values(o).some(v=>typeof v!=='boolean'))
    throw Error('Non-portable token');
}

export class Analogy {
  constructor(baskets) {
    this.byKind=new Map();
    this.groups=new Map();
    this.cases=new Map();
    this.queries=new Map();
    for (const [n,basket] of baskets.entries()) {
      for(const r of basket)validate(r);
      const add=(index,key,rows)=>{
        if(!index.has(key))index.set(key,[]);
        index.get(key).push({group:String(n),rows});
      };
      for (const [kind,rows] of Object.entries(Object.groupBy(basket,x=>x.signature.kind))) {
        add(this.byKind,kind,rows);
        for(const [key,list] of Object.entries(Object.groupBy(rows,x=>keyOf(x.signature).join('/'))))
          add(this.groups,key,list);
      }
    }
  }

  // A tie within a source is inconclusive. Multiple observations of one
  // source cannot become independent votes just by being repeated.
  project(signature) {
    const keys=keyOf(signature), k=keys.join('/');
    if(this.cases.has(k))return this.cases.get(k);
    const nearby=this.groups.get(k)??[], episodes=[];
    for(const {group,rows} of nearby)for(const predicate of names(signature.kind)) {
      const yes=votes(rows,predicate);
      if(2*yes===rows.length)continue;
      const receipt=group+'/'+predicate;
      const {input,site,premises}=graph(keyOf(rows[0].signature),'origin/'+group,receipt);
      episodes.push({group,receipt,premises,basis:'observed',
        result:fact(predicate,{input,site},receipt,yes*2<rows.length)});
    }
    const recall=relationalMemory(episodes);
    const local=graph(keys,'here','public');
    const proof=byEffect(signature.kind,predicate=>{
      const result=recall(local.premises,predicate,8192);
      const match=result.status==='complete'?result.predictions.find(v=>
        v.values.site===local.site&&v.values.input===local.input):undefined;
      if(!match)return {for:0,against:0,state:'unknown'};
      return {for:match.supporting.length,against:match.opposing.length,state:match.status};
    });
    this.cases.set(k,proof);
    return proof;
  }

  predict(signature) {
    const key=JSON.stringify(signature);
    if(this.queries.has(key))return this.queries.get(key);
    const {kind}=signature;
    const cases=this.byKind.get(kind)??[];
    const analogy=this.project(signature);
    const neighbours=cases.map(({rows})=>{
      let best=Infinity,nearest=[],example;
      for(const row of rows) {
        const {cost,missing}=difference(signature,row.signature);
        if(cost<best){best=cost;nearest=[];example=missing;}
        if(cost===best)nearest.push(row);
      }
      return {distance:best,nearest,example};
    }).sort((a,b)=>a.distance-b.distance);
    // Keep every donor tied at the radius. Equal nearest trials within a
    // donor share one vote. No donor identity breaks a tie.
    const radius=neighbours[Math.ceil(Math.sqrt(cases.length))-1]?.distance;
    const near=neighbours.filter(q=>q.distance<=radius);
    const forecasts=byEffect(kind,predicate=>{
      const total=cases.reduce((t,x)=>t+votes(x.rows,predicate)/x.rows.length,0);
      const balance=near.reduce((t,x)=>t+votes(x.nearest,predicate)/x.nearest.length,0);
      const a=analogy[predicate];
      const pooled=rate(total,cases.length);
      const structural=rate(balance,near.length);
      const exact=a.for+a.against;
      const relational=rate(a.for,exact);
      // Two rival representations. When the motif has no independent
      // witnesses it does not contribute an extra neutral pseudo-vote.
      const weight=exact/(exact+4);
      return {pooled,structural,relational,transfer:weight*relational+(1-weight)*structural,...a};
    });
    const result={forecasts,sources:cases.length,near:near.length,radius:radius??null,
      closest:neighbours[0]?.distance??null,differences:neighbours[0]?.example??[]};
    if(this.queries.size>=512)this.queries.clear();
    this.queries.set(key,result);
    return result;
  }
}
