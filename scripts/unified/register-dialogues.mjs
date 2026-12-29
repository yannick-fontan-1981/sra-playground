// Synthetic terminal controls. Only this renderer knows which public
// pixels belong to which entry. No native trace, score or hidden state.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {RegisterStudy} from '../../src/gsa/factors/register-study.mjs';
import {unitCounts} from '../../src/gsa/factors/register-units.mjs';
import {initialState} from '../../src/gsa/factors/instructions.mjs';
import {key} from '../../src/gsa/factors/scene.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const modes=['runs','marks','unit'];
const same=(a,b)=>a?.length===b?.length&&a.every((x,i)=>x===b[i]);
const limit=24;
export function terminal(width,spacing,mixed=false,extra=[]){
  // Second presentation exchanges axes, palette and slot widths.
  const point=(x,y)=>mixed?[y,x]:[x,y],palette=[...(mixed?[5,3]:[1,2]),...extra];
  const targets=[point(4,12),point(10,12)];
  const buttons=palette.map((c,i)=>({c,p:point(16+i,14)}));
  const board={ink:0,field:targets.map(p=>({p})),map:{locate:p=>p,basis:[point(1,0),point(0,1)]}};
  const lane=k=>point(0,k);
  function field(mode){
    const source={actor:7,out:point(0,1),along:point(1,0),labels:buttons};
    return {board,source,positions:targets,index:new Map(targets.map((p,i)=>[key(p),i])),
      symbols:new Map(palette.map(c=>[c,{}])),
      register:{point:lane,limit,ticks:range(limit).filter(k=>k%spacing===(mixed?spacing-1:0))},
      initial:{actors:[{site:0,ink:7},{site:1,ink:8}]},records:[[],[palette[1]]],
      pads:new Set([0]),risks:new Set(),capacity:6,tapeTests:mode!=='runs',
      ...(mode==='unit'||mode==='partial')&&{units:new Map()},...mode==='partial'&&{partialUnits:true}};
  }
  function image(symbols){
    const rows=range(limit).map(()=>Array(limit).fill(0));
    function paint(x,inks){
      for(const [n,c]of inks.entries()){
        for(const [dx,dy]of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){
          const [a,b]=point(x+dx,12-n+dy);
          rows[b][a]=c;
        }
      }
    }
    paint(4,[7,...symbols.map(i=>palette[i])]);paint(10,[8,palette[1]]);
    for(const {p:[x,y],c}of buttons)rows[y][x]=c;
    const hits=new Map();
    let end=limit;
    for(const [j,i]of symbols.entries()){
      const size=Array.isArray(width)?width[i]:mixed&&i?5-width:width;
      assert(Number.isSafeInteger(size)&&size>=1&&size<=4);
      for(let k=0;k<size;k++){
        const p=lane(--end);
        rows[p[1]][p[0]]=palette[i];hits.set(key(p),j);
      }
    }
    return {scene:{rows,w:limit,h:limit},hits};
  }
  return {palette,buttons,field,image};
}

// Supply only a fixed edit script. The actual commands, predicted state,
// acceptance of edits and acquisition of units go through the real study.
// After every write, erase from the middle until the starting state is back.
export function dialogue(machine,word,mode){
  assert((modes.includes(mode)||mode==='partial')&&word.length&&word.length<=6);
  const field=machine.field(mode),unit=!!field.units;
  const counts=unitCounts(),study=new RegisterStudy({tapeTests:field.tapeTests,unitChecks:unit,unitCounts:counts,
    partialUnits:field.partialUnits});
  const actions=word.map(i=>({add:machine.palette[i]}));
  for(let n=word.length;n>0;n--)actions.push({remove:Math.floor(n/2)});
  study.session={field,actions,best:{stages:[],orders:1}};
  study.current=initialState(field);
  const log={verified:0,writes:0,erased:0,reason:'complete'};
  let live=[],now=machine.image(live);
  for(const input of actions){
    const t=study.propose(now.scene,[5,6],actions.length-log.verified);
    const add=input.add!=null;
    if(t?.command.d!==6){log.reason='abstained';break}
    const p=t.command.p;
    if(add){
      const i=machine.buttons.findIndex(v=>same(v.p,p));
      if(i<0||machine.palette[i]!==input.add){log.reason='wrongButton';break}
      live=live.concat(i);
    }else{
      // Two identical neighbouring symbols can make an off-by-one
      // deletion invisible in the image. Check its address separately.
      const i=now.hits.get(key(p));
      if(i!==input.remove){log.reason='wrongAddress';break}
      live=live.toSpliced(i,1);
    }
    const next=machine.image(live);
    const effect=study.observe(now.scene,next.scene,t.command,false,t);
    if(!effect.ok){log.reason=add?'writeRefuted':'eraseRefuted';break}
    assert(same(study.current.word,live.map(i=>machine.palette[i])));
    log[add?'writes':'erased']++;
    log.verified++;
    now=next;
  }
  return {...log,acquired:counts.acquired,complete:log.verified===actions.length};
}
const record=()=>({attempts:0,complete:0,abstained:0,wrongButton:0,wrongAddress:0,writeRefuted:0,eraseRefuted:0,
  writes:0,erased:0,acquired:0});
export function batch(length=6,includePartial=false){
  const policy=includePartial?[...modes,'partial']:modes;
  assert(Number.isInteger(length)&&length>=1&&length<=6);
  const words=range(length).flatMap(k=>range(2**(k+1)).map(x=>range(k+1).map(i=>(x>>i)&1)));
  const group=()=>Object.fromEntries(policy.map(m=>[m,record()]));
  const groups={fixed:group(),mixed:group()};
  const challenge={total:0,unit:0,runs:0,marks:0,...includePartial&&{partial:0}};
  for(const mixed of [false,true])for(const width of [1,2,3,4])for(const spacing of [1,2,3,4]){
    const device=terminal(width,spacing,mixed);
    for(const word of words){
      const delayed=word[0]===word[1]&&word.some(c=>c!==word[0]);
      if(delayed)challenge.total++;
      for(const mode of policy){
        const result=dialogue(device,word,mode),sum=groups[mixed?'mixed':'fixed'][mode];
        sum.attempts++;sum[result.reason]++;
        for(const k of ['writes','erased','acquired'])sum[k]+=result[k];
        if(result.complete&&delayed)challenge[mode]++;
      }
    }
  }
  return {scope:'Synthetic prescribed edits, public command positions checked independently. No plan discovery or score.',
    length,words:words.length,groups,challenge};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert(['--save','--check'].includes(mode)&&/^U\d+a$/.test(tag));
  const path='docs/unified/evidence/'+tag+'-dialogues.json';
  const data=batch(6,process.argv.includes('--partial'));
  if(mode==='--save')writeFileSync(path,JSON.stringify(data,null,2)+'\n');
  else assert.deepEqual(data,JSON.parse(readFileSync(path,'utf8')));
  console.log(JSON.stringify(data));
}
