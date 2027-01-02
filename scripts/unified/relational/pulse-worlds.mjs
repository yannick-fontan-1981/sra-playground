// Examiner ONLY. The experimental actuator accepts a publicly
// constructible pulse train. A distinct rack of jobs is released only
// for a final commitment. Pad identities never cross a scene boundary.
import assert from 'node:assert/strict';
import {random,permuted} from './continuity-domains.mjs';

const seq=n=>Array.from({length:n},(_,i)=>i);
const slot=(n,r)=>permuted(seq(n).map(i=>i+17+r(11)*29),r);
const stamp=w=>w.join('/');
function board(r,n){
  const alphabet=count=>{
    const keys=slot(count,r);
    return permuted(seq(n).map(i=>keys[i%count]),r);
  };
  const colors=alphabet(4),shapes=alphabet(3),links=alphabet(3),places=alphabet(n);
  return seq(n).map(i=>({face:shapes[i],pigment:colors[i],support:links[i],point:places[i]}));
}

// Different physical constructions, with no common numerical scale.
// A load counter and an initial mark feed one pair of wheels. A
// manifold reports how many outlets it opened and which received the
// last pulse. The other publicly visible field has its own dynamics.
function spin(pads,law,word){
  const press=word.map(i=>pads[i]);
  let motion=0,last,head,entry,transitions=0;
  const outlets=[];
  for(const key of press){
    if(entry!==undefined&&entry!==key.face)transitions++;
    head??=key.face;
    entry=key.face;
    last=key.support;
    motion=(motion*37+key.point*11+key.pigment)%65521;
    if(!outlets.includes(last))outlets.push(last);
  }
  const radix=1024;
  let spoke;
  if(law==='dial')spoke=press.length*radix+head;
  else if(law==='conduit')spoke=outlets.length*radix+last;
  else if(law==='counter')spoke=press.length;
  else if(law==='return')spoke=press.length*radix+entry;
  else if(law==='identity')spoke=press[0].point;
  else if(law==='changes')spoke=transitions;
  else throw Error('Invalid instrument');
  return {spoke,motion};
}
function receive({scene,program},word){
  return program.map(({law,home,salt},i)=>{
    const {spoke,motion}=spin(scene.pads,law,word);
    const offset=(spoke-home+65521)%65521;
    return {signal:(scene.goal[i].signal+salt*offset)%65521,motion};
  });
}
const lawful=(scene,word)=>word.length>0&&word.length<=8&&
  word.every(k=>Number.isInteger(k)&&k>=0&&k<scene.pads.length);
export const response=(task,word)=>{
  assert(lawful(task.scene,word));
  return receive(task,word);
};
export function answer(task,word){
  return response(task,word).map((t,i)=>t.signal===task.scene.goal[i].signal);
}
export function truth(task){
  return task.scene.rack.map(w=>answer(task,w));
}
export function probe(task,word){
  const {rack,example}=task.scene;
  assert(![example,...rack].some(v=>stamp(v)===stamp(word)));
  return response(task,word);
}
export function verifyChoice(task,key){
  const possible=truth(task).map(v=>v.every(Boolean));
  return key==null?!possible.includes(true):possible[key];
}

function randomWord(r,pads,n){
  return seq(n).map(()=>r(pads.length));
}
function roles(pads,example,r){
  // Match independent implications in both source families before
  // selecting which physical instruments will actually be present.
  const a=spin(pads,'dial',example),b=spin(pads,'conduit',example);
  const options=[[],[],[],[]],seen=new Set([stamp(example)]);
  for(let i=0;i<240;i++){
    const n=i%4===3?example.length+(r(2)?1:-1):example.length;
    const proposal=randomWord(r,pads,n);
    const s=stamp(proposal);
    if(seen.has(s))continue;
    seen.add(s);
    const u=spin(pads,'dial',proposal).spoke===a.spoke;
    const v=spin(pads,'conduit',proposal).spoke===b.spoke;
    options[Number(u)+2*Number(v)].push(proposal);
    if(options.every(t=>t.length>=2))break;
  }
  return options;
}
function build(seed,twin,n){
  const r=random(seed);
  for(let k=0;k<120;k++){
    const pads=board(r,n??(7+r(5)));
    const example=randomWord(r,pads,2+r(4));
    const alternatives=roles(pads,example,r);
    const groups=twin?alternatives.slice(0,3):alternatives;
    if(!groups.every(t=>t.length>=2))continue;
    const rack=groups.map(t=>t[r(t.length)]);
    const other=groups.flat().filter(t=>!rack.includes(t));
    rack.push(...permuted(other,r).slice(0,2));
    const used=new Set([example,...rack].map(stamp));
    const ordinary=[];
    for(let i=0;i<120&&ordinary.length<5;i++){
      const w=randomWord(r,pads,2+r(4)),id=stamp(w);
      if(!used.has(id)){used.add(id);ordinary.push(w)}
    }
    if(ordinary.length<5)continue;
    return {pads,example,rack:permuted(rack,r),ordinary};
  }
  throw Error('No sufficient diversity');
}
export function machine(seed,options={}){
  const {laws=['dial'],signals=[0],extra=3,passive=0,twin=false,n}=options;
  assert.equal(laws.length,signals.length);
  const {pads,example,rack,ordinary}=build([seed,'physical'],twin,n);
  const r=random([seed,'readout']);
  const outputs=signals.map(code=>({sockets:(code&1)?2+r(2):1,
    frames:(code&2)?2:1,width:(code&4)?2+r(4):1}));
  const program=laws.map(law=>({law,home:spin(pads,law,example).spoke,salt:1+r(65520)}));
  const goal=program.map(({law})=>({signal:r(65521),motion:spin(pads,law,example).motion}));
  const latency=Math.max(...outputs.map(t=>t.frames));
  const scene={pads,outputs,example,rack,goal,remaining:1+latency*extra,past:[]};
  const task={scene,program};
  for(const word of ordinary.slice(0,passive))scene.past.push({word,values:probe(task,word)});
  return {scene,program,ordinary};
}
