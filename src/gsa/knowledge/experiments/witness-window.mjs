// A measurement that coincides with an independently visible reversal
// need not be reproducible across that boundary. No role, objective or
// command follows from the reversal alone.
const inBox=(box,x,y)=>box&&x>=box[0]&&y>=box[1]&&x<=box[2]&&y<=box[3];
const inside=(rows,u)=>rows[u.y]?.[u.x];

// Learn candidate background changes from successive successful local
// measurements, excluding the last and current local signal. Disjoint
// batches must persist together, then revert together on the absent read.
export function witnessWindow(memory,before,after,observed,meter){
  const w=before.w,h=before.h,old=memory?.batches??[];
  const size=old.reduce((n,b)=>n+b.length,0);
  const stop=reason=>({reason,renew:false,memory:null});
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||!w||!h||
     after.w!==w||after.h!==h||memory&&(memory.w!==w||memory.h!==h))return stop('changed-space');
  if(!meter.spend('comparisons',2*size+old.length+1))return stop('budget');
  const prefix=old.every(b=>b.every(u=>inside(before.rows,u)===u.mark));
  const held=prefix&&old.every(b=>b.every(u=>inside(after.rows,u)===u.mark));
  const reversed=prefix&&old.length>=2&&old.every(b=>b.every(u=>inside(after.rows,u)===u.base));
  if(!observed){
    if(!reversed)return stop(!prefix?'broken-history':held?'no-return':'partial-or-unknown');
    if(!meter.spend('links',size,1))return stop('budget');
    return {reason:'joint-return',renew:true,count:old.length,size,memory:null};
  }
  if(!meter.spend('inspected',w*h))return stop('budget');
  const batch=[];
  let from,to;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const base=before.rows[y][x],mark=after.rows[y][x];
    if(base===mark||inBox(memory?.box,x,y)||inBox(observed,x,y))continue;
    if(from===undefined){from=base;to=mark}
    if(base!==from||mark!==to)return {reason:'ambiguous-change',renew:false,
      memory:{w,h,box:observed,batches:[]}};
    batch.push({x,y,base,mark});
  }
  const compatible=held&&old.length&&batch.length===old[0].length&&
    from===old[0][0].base&&to===old[0][0].mark;
  if(!meter.spend('formed',batch.length+1))return stop('budget');
  const batches=batch.length?(compatible?old.concat([batch]):[batch]):[];
  return {memory:{w,h,box:observed,batches},reason:'observed',renew:false,
    count:batches.length,size:batch.length+(compatible?size:0)};
}

export function reviewWindow(model,before,after,frame,meter,options){
  const {memory,...result}=witnessWindow(model.window,before,after,frame?.box,meter);
  model.window=memory;
  const inferred=result.renew&&!options.noWindowAuthority;
  const unrestricted=options.alwaysReopen&&!frame;
  // One extra opportunity only. The caller still needs a candidate,
  // an application right, probes and the remaining physical command.
  const reopen=!frame&&(inferred||unrestricted)&&!model.awaitingWindow;
  model.awaitingWindow=reopen;
  return {...result,reopen};
}
