// The examiner decides whether a public operation reveals the missing
// observation. No derived bound, question or truth value is sent.
import assert from 'node:assert/strict';
import {scene,random,shuffle} from './arena.mjs';

const same=(p,q)=>p&&q&&p[0]===q[0]&&p[1]===q[1];
export function task(entry){
  // Repeated signs can make one contrast redundant. The corresponding
  // family pair has the same display and an incompatible law.
  const {occluded,active,face,repeated,view,law}=entry;
  const reverse=(!!face!==!!(repeated&&active[1]))!==(law==='inverted');
  const base={...entry,reverse};
  const g=scene(base,view);
  const second=scene({...base,occluded:null},view);
  const point=g.markers[0];
  const sensed=occluded===0||occluded===1;
  const waste=sensed&&!!repeated&&occluded===0&&active[1]===1;
  const ideal=Number(((occluded===0)!==face)!==(law==='opposite'));
  let committed=false,turn=0;
  const submit=op=>{
    assert(!committed);
    if(!op){committed=true;return {end:true,credit:false,disposition:'silent'}}
    assert(g.input.menu.includes(op.d));
    if(turn&&op.d===5){committed=true;return {end:true,credit:false,disposition:'expired'}}
    const measure=turn===0&&(op.d===5||op.d===6&&sensed&&same(op.p,point));
    if(measure){
      assert(turn===0&&entry.limit>1);
      const method=Number(op.d===5);
      const effective=law==='free'||law!=='forbidden'&&!waste&&method===ideal;
      if(!effective){
        committed=true;
        return {end:true,credit:false,disposition:'expired',method};
      }
      turn++;
      return {end:false,next:{...g.input,remaining:entry.limit-1,frame:second.input.frame},
        disposition:'retrieved',method};
    }
    assert.equal(op.d,6);
    const index=g.boxes.findIndex(c=>c.some(t=>same(t,op.p)));
    const credit=index===g.target&&law!=='inert';
    committed=true;
    return {end:true,credit,disposition:'contact',address:index};
  };
  return {input:g.input,submit,target:g.target,ideal,waste,point,frame:second.input.frame};
}

const values=i=>[i&1,(i>>1)&1];
export function lessons(kind,face,seed,query=false){
  const r=random(seed),a=[];
  for(let i=0;i<(query?64:32);i++){
    const entry={kind,face,active:values(i),repeated:!!(i&4),limit:query?2:1,
      noise:1+r(9),seed:r(2**31),view:0,law:'familiar'};
    if(query)entry.occluded=(i>>3)&1;
    a.push(entry);
  }
  return shuffle(a,r);
}

export const laws=['familiar','opposite','forbidden','inverted','free','inert'];
export const domains=['motion','refusal','exchange','shear'];
export function evaluations(seed){
  const cases=[],r=random(seed),pairs=new Map();
  for(const kind of domains)for(const face of [false,true])for(let i=0;i<16;i++){
    const mask=(i>>3)&1;
    const group=[kind,face,i&~(1<<mask)].join('/');
    if(!pairs.has(group))pairs.set(group,{seed:r(2**31),noise:1+r(10)});
    const entry={kind,face,active:values(i),repeated:!!(i&4),limit:2,
      occluded:mask,...pairs.get(group)};
    for(const law of laws)for(const view of [0,1])cases.push({...entry,law,view});
  }
  return shuffle(cases,r);
}
export function sequences(seed){
  const X=lessons('motion',false,seed^0x4325fae);
  const Y=lessons('refusal',true,seed^0x2964538);
  const P=lessons('motion',false,seed^0x1fa3b7c,true);
  const Q=lessons('refusal',true,seed^0xa98aa73,true);
  return {X,Y,P,Q,train:[...X,...Y,...P,...Q],both:[...P,...Q],
    targets:evaluations(seed^0xcfe82f6)};
}
