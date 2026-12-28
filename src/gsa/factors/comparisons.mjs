// Structural descriptions never name a material, a coordinate, a
// direction or a level. A feature must survive a permutation of labels.
// Several partitions of the same objects can be valid simultaneously.
import {by,grain} from './scene.mjs';
import {cavities} from './topology.mjs';
import {labels} from './symbols.mjs';
import {frames} from './lattice.mjs';
import {encode,predict,checkTree,features,describe} from './induction.mjs';

export const vocabulary=[
  'enclosed','enclosing','several','mixture','intermediate','solid','incomplete','rim',
  'menu','separate','emphasis','options','choice','pair',
  'row','regular','exception','variety','orthogonal','different',
  'local','frequent','opposite','multiple','lattice','rare','singleton',
  'unmatched','distinct','largest'
];
const put=(facts,g,name)=>{for(const t of g)facts[t.i][name]=true};
export function normalized(t,u){
  if(u===1)return t.facts??describe(t);
  return describe({...t,a:t.a/u,b:t.b/u,area:t.area/(u*u),scale:t.scale/u,margin:t.margin/u});
}
export function memberships(s,unit=1){
  const facts=s.all.map(()=>({}));
  for(const t of s.all){
    const groups=cavities(s,t);
    if(!groups.length)continue;
    const f=facts[t.i];
    f.enclosing=true;
    f.several=groups.length>1;
    f.mixture=groups.some(g=>g.length>1);
    for(const g of groups)put(facts,g,'enclosed');
  }
  for(const t of s.objects){
    const f=facts[t.i];
    f.intermediate=f.enclosing&&f.enclosed;
    f.solid=t.rectangular;
    f.incomplete=t.area*2<t.a*t.b;
    f.rim=t.margin===0;
    f.pair=t.copies===2;
    f.distinct=t.copies===1;
    f.singleton=t.count===1;
    f.unmatched=t.repeats===1;
    f.largest=t.largeNeighbors.every(q=>!q.bounded);
  }
  for(const table of labels(s)){
    put(facts,table.items,'menu');
    if(table.emphasis!=null){
      put(facts,table.items,'choice');
      facts[table.groups.get(table.emphasis)[0].i].emphasis=true;
    }
  }
  for(const group of s.shapes.values()){
    const colors=by(group,t=>t.color);
    if(colors.size>1){
      put(facts,group,'options');
      if(colors.size===group.length)put(facts,group,'separate');
    }
  }
  const reference=unit===1?s:{gridAudit:s.gridAudit,cells:new Map([...s.cells].filter(([,g])=>Math.min(g[0].a,g[0].b)>=2*unit))};
  for(const frame of frames(reference)){
    const {members}=frame;
    const groups=by(members,t=>t.color);
    put(facts,members,'lattice');
    for(const group of groups.values()){
      if(group.length*2>members.length)put(facts,group,'frequent');
      if(group.length===1)put(facts,group,'rare');
    }
  }
  for(const family of s.cells.values()){
    if(family.length<2)continue;
    for(let axis=0;axis<2;axis++){
      const lines=by(family,t=>t.p[1-axis]);
      for(const line of lines.values()){
        if(line.length<2)continue;
        const groups=by(line,t=>t.color);
        line.sort((a,b)=>a.p[axis]-b.p[axis]);
        const regular=new Set();
        for(let k=1;k<line.length;k++)regular.add(line[k].p[axis]-line[k-1].p[axis]);
        for(const [i,t]of line.entries()){
          const f=facts[t.i];
          if(f.row)f.orthogonal=true;
          f.row=true;
          if(regular.size===1&&line.length>=3)f.regular=true;
          if(groups.size>1){
            f.variety=true;
            if(groups.get(t.color).length===1&&groups.size<line.length)f.exception=true;
            if(groups.get(t.color).length*2<line.length)f.different=true;
          }
          const a=line[i-1],b=line[i+1],reflected=line.at(-i-1);
          if(a?.color===t.color||b?.color===t.color)f.local=true;
          if(a&&b&&a.color===b.color&&a.color!==t.color)f.multiple=true;
          if(reflected.color!==t.color)f.opposite=true;
        }
      }
    }
  }
  return facts;
}
export const signature=(s,terms=vocabulary,u=1)=>memberships(s,u).map(f=>encode(f,terms));
export function measure(s,absolute=false){
  const u=absolute?1:grain(s);
  const observations=signature(s,vocabulary,u);
  const parts=s.objects.map(t=>[normalized(t,u),observations[t.i]]);
  return {u,parts};
}
export function check(models){
  if(!models||Object.keys(models).sort().join()!=='base,structural')throw Error('unexpected perception components');
  checkTree(models.base,features);
  checkTree(models.structural,vocabulary);
  return models;
}
export function estimate(model,mask,terms=vocabulary){
  const proof=[],probability=predict(model,mask,proof,terms);
  return {mask,proof,probability};
}

// The two descriptions answer the same, deliberately local question.
// A remote action or spontaneous motion can change a region too.
// A changed support is neither a proof of control nor a proxy for winning.
export function changed(t,n){
  if(!n||n.w<=t.r||n.h<=t.s)return;
  return t.mask.some(([u,v])=>n.rows[t.y+v][t.x+u]!==t.color);
}
export class Contacts {
  constructor(models,options={}){
    this.models=check(models);
    this.options=options;
    this.tables=new WeakMap();
    if(options.onlyShape&&options.onlyStructure)throw Error('No descriptor selected');
  }
  table(s){
    if(this.tables.has(s))return this.tables.get(s);
    const {u,parts}=measure(s,this.options.absoluteScale);
    const entries=new Map();
    for(const [i,t]of s.objects.entries()){
      const [a,b]=parts[i];
      const raw=this.options.onlyStructure?null:estimate(this.models.base,a,features);
      const structural=this.options.onlyShape?null:estimate(this.models.structural,b);
      const probability=raw&&structural?(raw.probability+structural.probability)/2:(raw??structural).probability;
      entries.set(t,{u,raw,structural,probability});
    }
    this.tables.set(s,entries);
    return entries;
  }
  probe(s,t){
    if(this.options.observationOnly)return;
    return this.table(s).get(t)?.probability;
  }
  compare(s,plans){
    const incumbent=plans[0];
    if(this.options.observationOnly||this.options.allowConflict||!incumbent?.evaluated)return;
    const table=this.table(s);
    const baseline=table.get(incumbent.terms[0]);
    const keys=['raw','structural'].filter(k=>baseline[k]);
    // A mixed verdict cannot dislodge the existing proposal. To spend
    // budget on a different probe, all available accounts must agree
    // both on the false premise and on its proposed correction.
    if(!keys.every(k=>baseline[k].probability<.5))return;
    const source=incumbent.terms[0].i;
    const chosen=supportedAlternative(plans,(p,first)=>{
      if(!p.evaluated)return;
      const belief=table.get(p.terms[0]);
      if(!first&&!keys.every(k=>belief[k].probability>.5))return;
      return {values:keys.map(k=>belief[k].probability)};
    },.14);
    if(chosen){
      const {p,loss,gain,increase}=chosen;
      return {p,comparison:{source,baseline,loss,gain,increase}};
    }
  }
  bind(s,t,ask,probe=false,comparison){
    if(!t)return;
    const receipt=this.table(s).get(t);
    if(!receipt)return;
    const id=ask('contactEffect',t,receipt.probability>.5,
      'the original region gives the opposite response',n=>changed(t,n));
    return {...receipt,id,probe:probe&&!this.options.observationOnly,...comparison&&{comparison}};
  }
}

// Require a positive net advantage even under the least favourable
// description. All proposals share the incumbent's utility scale.
// A missing reading, tie or disagreement protects the incumbent.
export function supportedAlternative(ranked,describe,weight){
  const first=ranked[0];
  if(!first)return;
  const initial=describe(first,true);
  if(!initial?.values?.length)return;
  const {values}=initial;
  let best,bonus=0;
  for(const p of ranked.slice(1)){
    const loss=first.utility-p.utility;
    if(loss>=weight)continue;
    const target=describe(p,false);
    if(!target||target.values.length!==values.length)continue;
    const gain=Math.min(...values.map((v,i)=>target.values[i]-v));
    const increase=weight*gain;
    if(increase-loss>bonus){
      bonus=increase-loss;
      best={p,initial,target,loss,gain,increase};
    }
  }
  return best;
}

// Apply one comparative judgement to already ranked, exploratory plans.
// Scores represent log odds in bits, relative to the current first plan.
// Keep the same evidence and utility accounting for clicks and movements.
export function preferRanked(plans,source,read,field,weight=.64){
  let incumbent,compared=0;
  const result=supportedAlternative(plans,(p,first)=>{
    const item=read(p);
    if(!item||!Number.isFinite(item.score))return;
    if(first)incumbent=item;
    compared++;
    return {values:[1/(1+2**(incumbent.score-item.score))],item};
  },weight);
  if(compared<2)return;
  const selection={source,incumbent,compared,switch:!!result};
  if(!result)return {...plans[0],[field]:selection,margin:plans[0].utility-plans[1].utility};
  const {p,loss,gain,increase,target}=result;
  return {...p,[field]:{...selection,item:target.item,loss,gain,increase},
    utility:p.utility+increase,margin:increase-loss};
}
