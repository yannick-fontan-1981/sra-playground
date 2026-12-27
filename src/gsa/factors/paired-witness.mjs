// A paid omission trial supplies the same opening, preparation only,
// trigger only, and preparation followed by trigger. Compare categorical
// outcomes without subtracting palette indices or counting a mere
// preservation of the preparation as an interaction.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function isolate(first,prepared,control,result){
  const scenes=[first,prepared,control,result];
  if(scenes.some(t=>!t||!t.rows?.length||t.h!==first.h||t.w!==first.w))return;
  const count={emergent:0,suppressed:0,restored:0,other:0,ambiguous:0,explained:0};
  const regions=[];
  for(let y=0;y<first.h;y++)for(let x=0;x<first.w;x++){
    const [u,a,b,c]=scenes.map(t=>t.rows[y]?.[x]);
    if([u,a,b,c].some(t=>t==null))return;
    if(u===a&&u===b&&u===c)continue;
    const label=u===a&&u===b?'emergent':
      u===a&&u===c?'suppressed':
      u===b&&u===c?'restored':
      u!==a&&u!==b&&a!==b?'ambiguous':
      (u===a?b:a)===c?'explained':'other';
    count[label]++;
    if(label==='explained'||label==='ambiguous')continue;
    let area=regions.find(t=>t.label===label);
    if(!area){area={label,box:[x,y,x,y]};regions.push(area)}
    const [l,t,r,bottom]=area.box;
    area.box=[Math.min(l,x),Math.min(t,y),Math.max(r,x),Math.max(bottom,y)];
  }
  return {count,regions};
}

// An observer can offer its own prediction before another process acts.
// The driver does not hand the observer the outcome or a teacher action.
export function observers(probes,s,command,test){
  if(!['alone','together'].includes(test?.stage)||command.d!==test.act.d||!same(command.p??null,test.act.p??null))return;
  const offers=[];
  for(const study of probes??[]){
    if(!study.anticipatePair)continue;
    const q=study.anticipatePair(s.raw??s,command);
    if(q)offers.push({study,trial:q,proof:structuredClone(q.proof)});
  }
  if(offers.length)return offers;
}
export function readControl(offers,n,credit){
  if(credit||!n||!offers)return;
  return offers.flatMap(({study,trial,proof})=>{
    const response=study.evaluatePair(trial,n.raw??n);
    return response?[{study,proof,response}]:[];
  });
}
export function learnTogether(control,offers,n,credit,source,ref){
  const live=readControl(offers,n,credit);
  return live?.map(({study,proof,response})=>{
    const before=control?.find(t=>t.study===study);
    const induced=before&&study.inducePair(before,{proof,response},{source,ref});
    return {law:proof.law,response,...induced&&{induced}};
  });
}
