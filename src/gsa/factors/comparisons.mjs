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
  const reference=unit===1?s:{cells:new Map([...s.cells].filter(([,g])=>Math.min(g[0].a,g[0].b)>=2*unit))};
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
export function estimate(model,mask){
  const proof=[],probability=predict(model,mask,proof,vocabulary);
  return {mask,proof,probability};
}
