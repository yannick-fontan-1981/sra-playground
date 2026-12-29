// The external register is independent evidence for a stack obscured
// by another stack. Its first cell is the one nearest the controls.
// A row of small ticks bounds the number of entries when it is empty.
import {dot as project,pixel as sample} from './geometry.mjs';
import {at,by,key} from './scene.mjs';
import {compareReadings,decodedEntries} from './register-units.mjs';
import {wireBoards} from './lattice-chart.mjs';
import {compasses,footprints} from './lattice-controls.mjs';

const ranking=list=>[...by(list,x=>x)].sort((a,b)=>b[1].length-a[1].length);
function margin(s,w,u){
  const {out,along}=u;
  const height=out[0]?s.w:s.h,width=out[0]?s.h:s.w;
  const end=out[0]+out[1]>0?0:height-1;
  const point=(column,row)=>at([along[0]*column,along[1]*column],out,row+end*(out[0]+out[1]));
  const row=project(u.labels[0].p,out)+end;
  const limit=row-Math.floor((out[0]?u.w:u.h)/2);
  if(limit<1)return;
  const hits=[];
  for(let x=0;x<width;x++){
    let n=0;
    for(let y=0;y<limit;y++)if(sample(s,point(x,y))===w.ink)n++;
    if(n*2>limit)hits.push(x);
  }
  if(hits.length!==1)return;
  const [border]=hits;
  const start=border<width/2?0:width-1;
  if(Math.abs(start-border)<2)return;
  const column=Math.floor((border+start)/2);
  const ticks=[];
  for(let y=0;y<limit;y++)if(sample(s,point(start,y))===w.ink)ticks.push(y);
  const slots=ticks.length>=2&&ticks.every((t,i)=>t===ticks[0]+i*(ticks[1]-ticks[0]))?ticks.length:0;
  return {point:y=>point(column,y),slots,start,border,limit,ticks:slots?ticks:[]};
}
function segments(s,d,marked,units){
  const {register:r,symbols}=d;
  const entries=[];
  for(let i=r.limit-1;i>=0;){
    const c=sample(s,r.point(i));
    if(!symbols.has(c)){i--;continue}
    const last=i;
    while(i>=0&&sample(s,r.point(i))===c)i--;
    if(units?.has(c)){
      const width=units.get(c);
      if(!Number.isSafeInteger(width)||width<1||(last-i)%width)return;
      for(let k=last;k>i;k-=width)entries.push({c,p:r.point(k-Math.floor(width/2))});
      continue;
    }
    const markers=marked&&r.ticks?.filter(t=>t>i&&t<=last);
    if(markers?.length>1){
      for(const n of markers.reverse())entries.push({c,p:r.point(n)});
    }else entries.push({c,p:r.point(Math.floor((i+1+last)/2))});
  }
  return entries;
}
// Keep a measured occurrence length for its own sign only. On the
// remaining runs retain both hypotheses, then require the separate
// public body to support the combined reading. An unknown sign does
// not get a unit until a later independently verified insertion.
function withPartialUnits(s,d,runs,body){
  if(!d.partialUnits||!d.units?.size||!body||
    !runs.some(t=>d.units.has(t.c))||runs.every(t=>d.units.has(t.c)))return;
  const compact=segments(s,d,false,d.units),graduated=segments(s,d,true,d.units);
  if(!compact||!graduated)return;
  const t=compareReadings(compact,graduated,undefined,body);
  if(t.proof.plain||t.proof.supported)return t;
}
// Extract a second reading directly from the scene, without consulting
// the desired program, previous guess or proposed edit.
export function registerReading(s,d,body){
  const runs=segments(s,d,false),marks=segments(s,d,true);
  const calibrated=decodedEntries({scene:s,field:d},d.units);
  if(!body&&d.board&&d.source){
    const matches=footprints(s,d.board,d.source).filter(t=>t.ink===d.source.actor);
    if(matches.length===1)body=stack(s,d.source,matches[0].p,d.symbols);
  }
  const local=!calibrated&&withPartialUnits(s,d,runs,body);
  const selected=compareReadings(runs,marks,calibrated??local?.entries,body);
  if(local){
    selected.proof.partial=true;
    selected.proof.partialMarks=local.proof.mode==='marks';
    selected.proof.unresolved=local.proof.unresolved;
  }
  return selected;
}
export function cards(s,d){
  if(d.units&&d.tapeTests)return registerReading(s,d).entries;
  return segments(s,d,d.tapeTests);
}
function stack(s,u,p,known){
  const word=[];
  for(let n=1;n<Math.max(s.w,s.h);n++){
    const q=at(p,u.out,-n);
    const sides=[-1,1].map(i=>sample(s,at(q,u.along,i))).filter(c=>c!=null);
    const c=sides[0];
    if(!known.has(c)||sides.some(v=>v!==c)||sample(s,at(q,u.out))!==c)break;
    word.push(c);
  }
  return word;
}
function sites(s,board,source,initial,symbols){
  const {map,field}=board;
  const readings=field.map(({p})=>{
    const values=[-2,2].map(i=>sample(s,at(p,source.along,i))).filter(c=>c!=null);
    return values.length===2&&values[0]===values[1]?values[0]:undefined;
  });
  const common=ranking(readings.filter(c=>c!=null));
  if(!common.length||common[0][1].length*2<=field.length)return;
  const floor=common[0][0];
  const pad=readings[initial];
  if(pad==null||pad===floor||symbols.has(pad)||pad===board.ink)return;
  const pads=new Set(),risks=new Set();
  for(let i=0;i<field.length;i++){
    const c=readings[i];
    if(c===pad)pads.add(i);
    else if(c!=null&&c!==floor&&!symbols.has(c)&&c!==board.ink&&sample(s,field[i].p)===c)risks.add(i);
  }
  const positions=field.map(t=>map.locate(t.p));
  const index=new Map(positions.map((p,i)=>[key(p),i]));
  const site=p=>index.get(key(p))??-1;
  const radial=positions.map(p=>positions.map(q=>{
    const d=q.map((v,i)=>v-p[i]);
    return Math.max(...d.map(Math.abs))===1?site(at(q,d)):-2;
  }));
  return {pads,risks,positions,index,site,radial};
}
export function bodyRecord(field,state,scene,i=0){
  const p=field.board.field[state.p[i]]?.p;
  return p?stack(scene,field.source,p,field.symbols):[];
}
export function occupants(s,d){
  const {board,source,symbols}=d;
  const found=footprints(s,board,source);
  const ours=found.filter(t=>t.ink===source.actor);
  if(ours.length!==1)return;
  const others=found.filter(t=>t.ink!==source.actor);
  const actors=[ours[0],...others].map(t=>({...t,site:board.field.findIndex(v=>key(v.p)===key(t.p)),
    word:stack(s,source,t.p,symbols)}));
  const reading=d.units&&d.tapeTests?registerReading(s,d,actors[0].word):undefined;
  const record=reading?.entries??cards(s,d);
  // A stack above the active one can paint through its top. The
  // independent strip limits its length and must confirm the prefix.
  if(actors[0].word.length<record.length||record.some((t,i)=>t.c!==actors[0].word[i]))return;
  actors[0].word=record.map(t=>t.c);
  if(others.length&&actors.slice(1).some(t=>!t.word.length))return;
  const editable=source.labels.every(t=>sample(s,t.p)===t.c);
  return {actors,editable,record,...reading&&{unitProof:reading.proof}};
}
function interpret(s,board,source,memory,tapeTests,unitChecks,partialUnits){
  const register=margin(s,board,source);
  if(!register)return;
  const symbols=new Map(),vocabulary=new Map();
  const current=new Set(source.labels.map(t=>t.c));
  for(const t of source.labels){
    if(t.step){
      const d=board.map.difference(board.map.origin,at(board.map.origin,t.step));
      if(!d)return;
      symbols.set(t.c,{role:'step',d});
    }else{
      // Marks with the same radial support can act on different
      // properties. A perforation distinguishes two controls but
      // supplies no effect label.
      const form=[...t.r.map(v=>Number(v===source.actor)),t.extra].join();
      symbols.set(t.c,{form});
      vocabulary.set(t.c,form);
    }
  }
  // Only a previously witnessed radial sign can be absent from the
  // current controls. Its use is passive and remains falsifiable.
  for(const [c,entry]of memory)if(!current.has(c)&&c!==source.actor&&c!==board.ink)
    symbols.set(c,{...entry,passive:true});
  const d={board,source,register,symbols,vocabulary,...tapeTests&&{tapeTests},...tapeTests&&unitChecks&&{units:new Map(),...partialUnits&&{partialUnits:true}}};
  const initial=occupants(s,d);
  if(!initial?.editable||initial.actors.length<2)return;
  const world=sites(s,board,source,initial.actors[0].site,symbols);
  if(!world)return;
  const capacity=Math.max(initial.record.length,register.slots);
  if(!capacity)return;
  const alphabet=source.labels.slice().sort((a,b)=>
    Math.abs(project(a.p,source.along)-register.start)-Math.abs(project(b.p,source.along)-register.start)).map(t=>t.c);
  for(const t of symbols.values())if(t.role==='step')
    t.to=world.positions.map(p=>world.site(at(p,t.d)));
  const records=initial.actors.map(t=>t.word);
  return {...d,...world,initial,capacity,alphabet,records};
}
export function instructionFields(s,memory=new Map(),tapeTests=false,unitChecks=false,partialUnits=false){
  const results=[];
  const candidates=[...wireBoards(s)].sort((a,b)=>b.observed-a.observed);
  for(const board of candidates){
    if(results.length&&board.observed<results[0].board.observed)break;
    for(const source of compasses(s,board)){
      const field=interpret(s,board,source,memory,tapeTests,unitChecks,partialUnits)??(tapeTests&&!unitChecks&&interpret(s,board,source,memory));
      if(field)results.push(field);
    }
  }
  return results;
}
