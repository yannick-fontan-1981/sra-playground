// C only. No reader import. Dictionary, environments, action order and
// public marks have separate random streams. No filtering by solvability.
import assert from 'node:assert/strict';
import {make,primers,practice,probes,publicView,structural} from './continuity-structures.mjs';
import {checksum} from './continuity-seals.mjs';

export const menus=[
  ['steady','overlap','identity'],
  ['maintained-replacement','recharge','successor'],
  ['sole','dual','new-supply'],
  ['reestablish','escorted-replacement','present']
];
export const families=['X','Y','Z','W'];
export const sequences=[['X','Y','Z'],['Y','X','Z']];
const classes={X:[0],Y:[1],Z:[2,3]};
const curriculum=[[primers[0],primers[2],primers[3],primers[4]],
  practice,[primers[5],primers[6],'early','meet']];
export const range=n=>Array.from({length:n},(_,i)=>i);
export function random(...prefix){
  let index=0;
  const draw=n=>Math.floor(Number.parseInt(checksum([...prefix,index++]).slice(0,12),16)*n/2**48);
  function shuffle(items){
    const out=items.slice();
    for(let i=items.length-1;i>0;i--){
      const j=draw(i+1);
      [out[j],out[i]]=[out[i],out[j]];
    }
    return out;
  }
  return {draw,shuffle};
}
export function convention(seed,id){
  const r=random(seed,id,'dictionary');
  return {order:r.shuffle([0,1,2]),polarity:[!!r.draw(2),!!r.draw(2)],laws:r.shuffle(menus[id])};
}
export function marks(mapping,context,noise){
  const {order,polarity}=mapping;
  const bits=[];
  bits[order[0]]=!!(context&1)===polarity[0];
  bits[order[1]]=!!(context&2)===polarity[1];
  bits[order[2]]=!!noise;
  return bits;
}
export const answer=(mapping,context)=>mapping.laws[Math.min(context,2)];
export function draw(seed,id,acquisitionOnly=false){
  assert.match(seed,/^[a-f0-9]{64}$/);
  const mapping=convention(seed,id);
  const r=random(seed,id,'conditions');
  function create({address,family,mode,context,noise,novel,long}){
    const local=random(seed,id,'structure',address);
    const parameters={novel,cost:1+local.draw(3),reach:1+local.draw(3),delay:1+local.draw(3)};
    const horizon=!novel?24:long?24:8+parameters.cost+local.draw(3);
    const structure=make(family,mode,parameters);
    const bits=marks(mapping,context,noise);
    const views=range(novel?2:1).map(v=>publicView(structure,bits,horizon,
      random(seed,id,'layout',address,v)));
    const graph=structural(views[0]);
    return {address,family,mode,context,noise,parameters,horizon,graph,
      law:answer(mapping,context),views};
  }
  const train={};
  for(const family of families.slice(0,3)){
    train[family]=curriculum.map((modes,block)=>{
      const items=[];
      for(const mode of modes)for(const context of classes[family])for(const noise of [0,1]){
        items.push(create({address:[family,block,items.length].join('.'),family,mode,context,noise,novel:false}));
      }
      return r.shuffle(items);
    });
  }
  if(acquisitionOnly===true)return {id,mapping,train};
  const hold=[],twins=[];
  for(const family of families){
    const extra=r.shuffle(probes);
    for(const context of range(4)){
      const modes=[...practice,extra[context],extra[4+(context%2)]];
      const long=r.shuffle(range(modes.length)).slice(0,2);
      const twin=r.shuffle(range(practice.length)).slice(0,2);
      for(const [p,mode] of modes.entries()){
        const world=create({address:'h.'+hold.length,family,mode,context,
          noise:r.draw(2),novel:true,long:long.includes(p)});
        hold.push(world);
        if(twin.includes(p)){
          const wrong=r.shuffle(mapping.laws.filter(l=>l!==world.law))[0];
          twins.push({...world,law:wrong,reference:world.address,address:'t.'+twins.length});
        }
      }
    }
  }
  return {id,mapping,train,hold,twins};
}
export const presentations=worlds=>worlds.flatMap(t=>t.views.map((view,i)=>({
  address:t.address,side:i,view,law:t.law
})));
