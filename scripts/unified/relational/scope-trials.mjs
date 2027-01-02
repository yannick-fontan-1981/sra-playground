import assert from 'node:assert/strict';
import {curriculum,exercise} from './review-domain.mjs';
import {suite as oldRoom,designs as earlier,one,ordered} from './review-trials.mjs';
import {leased,room} from './sealed-room.mjs';

export function scopeRoom(){
  return room('scope-seat',['bounded-enquiry','finite-allocations','allocation-certificate',
    'evidence-footprint','role-conservation','scope-inspection','evidence-agenda']);
}
export function domains(seed,n=12){
  const sets=curriculum(seed,n);
  for(const group of ['transposed','splitFrame','silent']){
    for(let i=0;i<n;i++){
      const task=exercise(seed,group==='silent'?'redisplay':'mixed',i);
      task.group=group;
      for(const [j,x]of task.changes.entries()){
        if(group==='silent'){
          // Same surfaces, same requests, no cue before revealing the
          // functional role. A nontrivial rotation of actual capacity.
          x.displayed=x.now.stock;
          const shift=1+(i+j)%3;
          x.now.stock=x.displayed.slice(shift).concat(x.displayed.slice(0,shift));
        }else{
          x.alias=x.layout.map(v=>v===2?v:1-v);
          if(group==='splitFrame')x.hide=x.alias.indexOf((i+j)%3);
        }
      }
      sets.push(task);
    }
  }
  return sets;
}

export function designs(m){
  const reference=earlier(m);
  return {
    kept:[m.A,{}],opposite:[m.B,{}],blank:[m.cold,{}],discard:[m.A,{withdraw:true}],
    instructed:[m.cold,{equipped:true}],letter:[m.A,{sameNames:true}],firstValid:[m.A,{first:true}],
    shape:[m.A,{ignoreBalance:true}],noSource:[m.A,{ignoreSource:true}],
    coarse:[m.A,{coarse:true}],shared:[m.A,{poolUnits:true}],unbound:[m.A,{noIdentity:true}],
    presence:[m.A,{literalCount:true}],anyLaw:[m.A,{anyLaw:true}],
    anyDimension:[m.A,{anyDimension:true}],restart:[structuredClone(m.A),{}],
    reverse:[m.A,{},true],
    prior:[...reference.inherited,false,true],
    direct:[...reference.direct,false,true],repeat:[...reference.repeat,false,true]
  };
}
export async function administer(data,memory){
  const current=scopeRoom(),legacy=oldRoom(),tracks={};
  for(const [k,[snapshot,control,flip,old]]of Object.entries(designs(memory))){
    const {result,performance}=await leased(old?legacy:current,
      {memory:snapshot,control},async process=>{
        const completed=[];
        for(const e of data)completed.push(await one(process,ordered(e,flip)));
        return completed;
      });
    const {state,...time}=performance;
    assert.deepEqual(state,{});
    tracks[k]={result,time};
  }
  return {tracks,manifest:current.manifest,reference:legacy.manifest};
}
