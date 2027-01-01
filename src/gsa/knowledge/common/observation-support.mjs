// Before a new experiment, the only observations here are controlled
// histories. Refuse additional fields rather than accept a packet with
// future responses, examiner verdicts or proposed operator identities.
import {commonSymbols} from './aligned-readings.mjs';

const int=Number.isSafeInteger;
const ordered=(vs,n)=>Array.isArray(vs)&&vs.length===n&&Array.from(vs).every(int);
const same=(a,b)=>a.every((x,i)=>x===b[i]);
const fields=new Set(['role','source','values','frame','channel','follow','times']);
export function priorSupport(past,g){
  if(!Array.isArray(past)||past.length<2||past.length>12)return;
  const a=past[0],n=past.length,w=a?.values?.length;
  if(!int(w)||w<1||w>12||!int(a.frame)||!int(a.channel)||
      !g.spend('inspected',n*(5*w+18)))return;
  const roles=new Set(),symbols=new Set(),rows=[];
  for(const p of past){
    if(!p||Object.keys(p).some(k=>!fields.has(k))||p.source!=='observation'||
       !int(p.role)||roles.has(p.role)||!ordered(p.values,w)||!ordered(p.times,w)||
       !ordered(p.follow,w-1)||p.times.some((x,i)=>x<0||i&&p.times[i-1]>=x)||
       !same(p.times,a.times)||!same(p.follow,a.follow)||
       p.frame!==a.frame||p.channel!==a.channel)return;
    roles.add(p.role);rows.push([...p.values]);
    for(const v of p.values)symbols.add(v);
  }
  if(!g.spend('comparisons',n*w))return;
  const fixed=commonSymbols(rows),known='established';
  return {n,w,raw:{histories:rows,interventions:[...roles]},
    scope:{frame:a.frame,channel:a.channel,roles:[...roles],times:[...a.times],follow:[...a.follow]},
    flags:{controlled:known,'one-per-role':known,measured:known,
      'fixed-signs':fixed.size===symbols.size?known:'unknown'},
    calibration:{total:symbols.size,fixed:[...fixed].sort((x,y)=>x-y)}};
}

// The number of different values and the number of runs are invariant
// under every bijective renaming. They need not identify its equivalence
// class. Only use them to rule out cross-block matches.
export function strata(rows,g){
  if(!g.spend('links',rows.length*(2*rows[0].length+2)))return;
  const by=new Map();
  for(const [i,row]of rows.entries()){
    const distinct=new Set(row).size;
    const runs=row.reduce((n,x,j)=>n+Number(j===0||x!==row[j-1]),0);
    const k=distinct+':'+runs;
    if(!by.has(k))by.set(k,[]);
    by.get(k).push(i);
  }
  return [...by.values()];
}

// A sufficient implication. A missing anchor establishes no inequality.
// The proof is reconstructed on these rows and cannot be supplied by
// a learned label, the consumer, or a different batch of observations.
export function certify(rows,g){
  const blocks=strata(rows,g);
  if(blocks)return verifyBlocks(rows,blocks,g);
}
function verifyBlocks(rows,blocks,g){
  const support=[];
  for(const block of blocks){
    if(block.length===1){
      support.push({block,reason:'unique-invariant'});continue;
    }
    if(!g.spend('comparisons',block.length*(rows[0].length*2+1)))return;
    const r=block.map(i=>rows[i]),v=new Set(r.flat()),fixed=commonSymbols(r);
    const proved=fixed.size===v.size;
    support.push({block,signs:v.size,anchors:[...fixed],proved});
    if(!proved)return {state:'unknown',support};
  }
  return {state:'established',support};
}

// Only facts preceding the test. Equal counts may lead to opposite
// outcomes. Moving the verification into this step would leak the label.
export function description({raw,calibration,n,w},g){
  const rows=raw.histories,blocks=strata(rows,g);
  if(!blocks||!g.spend('inspected',blocks.length+6))return;
  const fields={symbols:calibration.total,anchored:calibration.fixed.length,
    groups:blocks.length,largest:Math.max(...blocks.map(x=>x.length)),width:w,objects:n};
  let tested=false;
  return {fields,verify(){
    if(tested)throw Error('Repeated question without new information');
    tested=true;
    return verifyBlocks(rows,blocks,g);
  }};
}
