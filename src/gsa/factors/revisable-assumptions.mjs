// Only modelling assumptions may be reconsidered. A contradiction of
// an observation, an illegal action, or an unreadable hard condition is
// never repairable by dropping it. Keep all inclusion-minimal revisions.
const subset=(xs,ys)=>xs.every(x=>ys.includes(x));
export function revisionsOf({candidates,required,expected,limit=256}){
  const frontier=[];
  let examined=0,contradicted=0,unknown=0;
  for(const value of candidates){
    if(examined>=limit)return {cut:true,examined,contradicted,unknown,frontier:[]};
    examined++;
    if(!required.every(test=>test(value)===true)){contradicted++;continue}
    const rejected=[],missing=[];
    for(const [name,test]of Object.entries(expected)){
      const verdict=test(value);
      if(verdict==null)missing.push(name);
      else if(verdict===false)rejected.push(name);
      else if(verdict!==true)throw Error('Unreadable assumption');
    }
    const costs=[...rejected,...missing];
    if(missing.length)unknown++;
    if(frontier.some(t=>t.costs.length<costs.length&&subset(t.costs,costs)))continue;
    for(let j=frontier.length-1;j>=0;j--)
      if(costs.length<frontier[j].costs.length&&subset(costs,frontier[j].costs))frontier.splice(j,1);
    frontier.push({value,costs,rejected,missing});
  }
  return {cut:false,examined,contradicted,unknown,frontier};
}

export function commonDecision(frontier,read){
  if(!frontier.length)return;
  const a=read(frontier[0].value);
  if(a!=null&&frontier.every(t=>read(t.value)===a))return a;
}
