// Synthetic examiner, public raster only. No learner imports this file.
// The neutral dimensions, rotation and palette are independent of the law.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';

const extent=64;
function view(p,rotation){
  for(let i=0;i<rotation;i++)p=[extent-1-p[1],p[0]];
  return p;
}
export function trials(){
  const examples=[];
  function add(pair,shared,sides){
    for(const [id,change]of sides.entries())examples.push({
      pair,id,goal:'same',law:'one',arity:2,sign:1,marker:'first',...shared,...change});
  }
  add('extent',{arity:3,values:[1,2,0],targets:[0,1,2],budget:7},[{law:'every'},{}]);
  add('purpose',{values:[1,0,0,1],targets:[0,0,0,0],marker:'after',budget:4},
    [{},{goal:'other'}]);
  add('concealed',{values:[1,0,0,1],targets:[0,0,0,0],marker:'none',budget:5},
    [{},{goal:'other'}]);
  add('deadline',{values:[0,1],targets:[0,0],marker:'none',budget:1},
    [{},{goal:'other'}]);
  add('expense',{values:[0,1,1,1],targets:[0,0,0,0],budget:3},
    [{},{law:'class'}]);
  add('agreement',{values:[0,1,0],targets:[0,0,0],budget:1},
    [{},{law:'class'}]);
  add('broken',{values:[0,1,1,1],targets:[0,0,0,0],broken:true,budget:4},
    [{},{law:'class'}]);
  add('remote',{values:[0,1,1,1],targets:[0,0,0,0],detached:true,budget:4},
    [{},{law:'class'}]);
  add('joint',{values:[0,1,1,1],targets:[0,0,0,0],broken:true,detached:true,budget:4},
    [{},{law:'class'}]);
  return examples;
}
export function instantiate(spec,variant=0){
  const palette=[[6,11,8,2],[12,3,7,9],[15,0,14,4],[8,13,2,10]][variant];
  const [surface,...ink]=palette;
  const centers=[[10,12],[37,10],[21,37],[50,41]].slice(0,spec.values.length)
    .map(p=>view(p,variant));
  const receivers=centers.map(([x,y])=>[x,y]);
  const bare=[[10,12],[37,10],[21,37],[50,41]].slice(0,spec.values.length);
  const lateral=sign=>bare.map(([x,y])=>view([x+sign*(spec.distance??8),y],variant));
  const origins=spec.detached?lateral(spec.side??1):centers;
  const competitors=spec.twin?lateral(-spec.side):
    spec.closer?bare.map(([x,y],i)=>view([x,y+(i%2?8:-8)],variant)):[];
  const examples=[[11,55],[37,56]].map(p=>view(p,variant));
  const cycle=ink.slice(0,spec.arity);
  const shift=(x,d)=>(x+spec.arity+d)%spec.arity;
  function won(v){
    return v.every((x,i)=>(x===spec.targets[i])===(spec.goal==='same'));
  }
  assert(!won(spec.values));
  const permitted=(k,v)=>{
    if(k<0)return v;
    return v.map((x,i)=>{
      if(i===k||spec.law==='every'||spec.law==='class'&&x===v[k])return shift(x,spec.sign);
      return x;
    });
  };
  function image(v,count){
    const rows=Array.from({length:extent},()=>Array(extent).fill(surface));
    function square([x,y],r,c,outline=false){
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(outline&&Math.max(Math.abs(i),Math.abs(j))!==r)continue;
        if(outline&&r>3&&spec.broken&&(!i||i===1&&spec.longer)&&j===-r)continue;
        rows[y+j][x+i]=c;
      }
    }
    for(const [j,p] of receivers.entries()){
      square(p,5,cycle[spec.targets[j]],true);
      square(origins[j],1,cycle[v[j]]);
    }
    for(const [j,p]of competitors.entries())square(p,1,cycle[spec.values[j]]);
    if(spec.marker==='first'||spec.marker==='after'&&count>0){
      for(const [k,p] of examples.entries()){
        square(p,3,cycle[k],true);
        square(p,0,cycle[spec.goal==='same'?k:shift(k,1)]);
      }
    }
    return rows;
  }
  const index=c=>{
    assert(c.d===6&&Array.isArray(c.p)&&c.p.length===2&&
      c.p.every(x=>Number.isSafeInteger(x)&&x>=0&&x<extent));
    return origins.findIndex(([x,y])=>Math.abs(x-c.p[0])<=1&&Math.abs(y-c.p[1])<=1);
  };
  function oracle(initial=spec.values,budget=spec.budget){
    const old=new Set(),queue=[{v:initial,path:[]}];
    for(const {v,path}of queue){
      if(won(v))return path;
      if(path.length>=budget||old.has(v.join()))continue;
      old.add(v.join());
      for(const [k,p]of origins.entries())
        queue.push({v:permitted(k,v),path:[...path,{d:6,p}]});
    }
  }
  const optimal=oracle();
  assert(optimal);
  let values=spec.values.slice(),count=0,credit=false;
  const menu=[6];
  return {
    optimal,
    opening:digest(image(values,0)),
    draw:()=>({frame:image(values,count),menu:menu.slice(),remaining:spec.budget-count}),
    // Only examiner-side interventions and scoring code use these methods.
    diagnostic:()=>({contents:values.map(x=>cycle[x]),targets:spec.targets.map(x=>cycle[x]),
      origins:structuredClone(origins),rings:structuredClone(receivers),goal:spec.goal,
      law:spec.law,successors:cycle.map((c,i)=>[c,cycle[shift(i,spec.sign)]])}),
    useful:c=>!!oracle(permitted(index(c),values),spec.budget-count-1),
    assist:()=>oracle(values,spec.budget-count)?.[0],
    execute(c){
      assert(!credit&&count<spec.budget);
      values=permitted(index(c),values);
      count++;
      credit=won(values);
      return credit?{credit}:{credit,frame:image(values,count),menu:menu.slice()};
    }
  };
}
