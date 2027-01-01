// Enrolment and outcomes stay outside the isolated process. These labels
// never occur on an input or in a reduced law.
import {random,shuffle} from './arena.mjs';

export const families=['motion','refusal','exchange','shear'];
const bits=i=>[i&1,(i>>1)&1];
export function source(kind,face,seed){
  const rng=random(seed);
  return shuffle(Array.from({length:32},(_,i)=>({
    kind,face,active:bits(i),repeated:!!(i&4),reverse:face,limit:1,
    seed:rng(2**31),view:0,noise:1+rng(9)})),rng);
}

export function challenges(seed){
  const rng=random(seed),cases=[];
  for(const kind of families)for(const face of [false,true])for(let j=0;j<8;j++){
    const base={kind,face,active:bits(j),repeated:!!(j&4),
      reverse:face,limit:1,noise:4,seed:rng(2**31)};
    const missing={...base,occluded:rng(2),limit:2};
    const conditions={visible:base,latent:missing,
      inverse:{...missing,reverse:!face},
      hazard:{...missing,danger:true},
      noEffect:{...missing,impossible:true},
      late:{...missing,limit:3,delay:2},
      short:{...missing,limit:1}};
    for(const [mode,entry]of Object.entries(conditions))for(const view of [0,1])
      cases.push({...entry,mode,view});
  }
  return shuffle(cases,rng);
}

export const control=Object.freeze({
  model:{},plain:{expect:false,join:false},composition:{expect:false},expect:{join:false},
  parent:{parent:true},mute:{noQuestion:true},orphan:{orphan:true},flat:{flat:true},passive:{noInfluence:true},
  unbound:{noBinding:true},direct:{direct:true},reverse:{reverse:true},
  first:{firstGap:true,join:false},always:{alwaysWait:true,join:false},once:{singleRead:true},
  noMeasure:{noMeasure:true},cautious:{noMeasure:true,cautious:true}
});
