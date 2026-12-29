// Infer an occurrence size only after an independently checked edit.
// All evidence is local to the current public register. The predicted
// length of the program is deliberately absent from the reading API.
import {pixel} from './geometry.mjs';

const same=(a,b)=>a.length===b.length&&a.every((c,i)=>c===b[i]);
const word=entries=>entries.map(t=>t.c);
function scan({scene,field}){
  const {point,limit}=field.register;
  const out=[];
  for(let k=limit-1;k>=0;k--){
    const p=point(k),c=pixel(scene,p);
    if(field.symbols.has(c))out.push({p,k,c});
  }
  return out;
}
export function calibrate(probes){
  const seen=new Map();
  for(const {before,after,entered,one}of probes){
    if(!one)return;
    const a=word(scan(before)),b=word(scan(after));
    if(b.length<=a.length||!same(b.slice(0,a.length),a)||b.slice(a.length).some(c=>c!==entered))return;
    const size=b.length-a.length;
    if(seen.has(entered)&&seen.get(entered)!==size)return;
    seen.set(entered,size);
  }
  if(seen.size)return seen;
}

export function decodedEntries(panel,units){
  if(!units?.size)return;
  const tokens=scan(panel),entries=[];
  for(let i=0;i<tokens.length;){
    const {c,k}=tokens[i],span=units.get(c);
    if(!Number.isSafeInteger(span)||span<1||i+span>tokens.length||
      tokens.slice(i,i+span).some((t,j)=>t.c!==c||t.k!==k-j))return;
    entries.push({c,p:tokens[i+Math.floor(span/2)].p});i+=span;
  }
  return entries;
}
export function restore(panel,units){
  const entries=decodedEntries(panel,units);
  return entries&&word(entries);
}

// A visible body can have an extra painted suffix from a neighbour.
// Its visible prefix can refute a reading, but simple agreement with
// an arbitrary suffix cannot establish how many copies were written.
export function compareReadings(runs,marks,calibrated,body){
  const fits=row=>body&&row&&row.length<=body.length&&row.every(({c},k)=>c===body[k]);
  const compact=word(runs),graduated=word(marks);
  const split=!same(compact,graduated);
  const supported=!!fits(marks),plain=!!fits(runs);
  let mode='runs',entries=runs;
  if(calibrated&&fits(calibrated)){
    mode='measured';entries=calibrated;
  }else if(split&&supported&&!plain){
    mode='marks';entries=marks;
  }
  const revised=!same(word(entries),graduated);
  const unresolved=split&&plain&&supported&&!calibrated;
  return {entries,proof:{mode,split,plain,supported,unresolved,revised,
    contradicted:!!(body&&calibrated&&!fits(calibrated))}};
}

export function unitCounts(){
  return {inspections:0,splits:0,unresolved:0,revised:0,marked:0,calibrated:0,refuted:0,
    proposals:0,selected:0,accepted:0,failed:0,compared:0,recovered:0,overturned:0,
    witnessed:0,acquired:0,contradicted:0,invalidated:0,credit:0};
}

export function noteRead(counts,record){
  if(!counts||!record)return;
  counts.inspections++;counts.splits+=Number(record.split);
  counts.unresolved+=Number(record.unresolved);counts.revised+=Number(record.revised);
  counts.marked+=Number(record.mode==='marks');counts.calibrated+=Number(record.mode==='measured');
  counts.refuted+=Number(record.contradicted);
}

export function learnUnit(units,probe,counts){
  if(!probe.one)return;
  const measurement=calibrate([probe]);
  if(!measurement)return;
  const {entered}=probe,size=measurement.get(entered),prior=units.get(entered);
  if(counts)counts.witnessed++;
  if(prior!=null&&prior!==size){
    units.delete(entered);
    if(counts){counts.contradicted++;counts.invalidated++}
    return {conflict:true};
  }
  units.set(entered,size);
  if(counts&&prior==null)counts.acquired++;
  return {confirmed:prior!=null,size};
}
