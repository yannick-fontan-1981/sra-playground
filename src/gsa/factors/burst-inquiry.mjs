// A scheduled intervention is queried only once. The anonymous answer
// signature is learned after it has been paid for. The scheduler has no
// access to any unqueried result or to the subject of the investigation.
const powers=n=>(n&(n-1))===0;
export function scattered(size,random){
  let remaining=size;
  const table=new Map();
  return ()=>{
    if(!remaining)return;
    const i=random(remaining);
    if(!Number.isInteger(i)||i<0||i>=remaining)throw Error('Draw outside domain');
    const k=table.get(i)??i;
    remaining--;
    if(i<remaining)table.set(i,table.get(remaining)??remaining);
    table.delete(remaining);
    return k;
  };
}
export function enquiry({size,priority,random,read,budget,style='fixed'}){
  if(![size,budget].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('Invalid bounds');
  if(!['ordered','fixed','adaptive','uniform'].includes(style))throw Error('Unknown schedule');
  const draw=scattered(size,random),seen=new Set(),patterns=new Set();
  const ranked=priority[Symbol.iterator]();
  let guided=0,burst=true,previous,resumed=0;
  const next=guide=>{
    let x;
    do{
      x=guide?ranked.next().value:draw();
      if(!Number.isSafeInteger(x)||x<0||x>=size)throw Error('Incomplete or invalid priority');
    }while(seen.has(x));
    seen.add(x);return x;
  };
  for(let i=1;i<=Math.min(budget,size);i++){
    const guide=style==='ordered'||style!=='uniform'&&(powers(i)||(style==='fixed'?i<=4:burst));
    const at=next(guide),answer=read(at);
    guided+=Number(guide);
    if(answer?.distinct)return {count:i,first:i,guided,resumed};
    if(style!=='adaptive')continue;
    if(!answer?.active||answer.signature==null||previous===answer.signature)burst=false;
    else if(!patterns.has(answer.signature)){
      if(!burst)resumed++;
      burst=true;
    }
    if(answer?.signature!=null)patterns.add(answer.signature);
    previous=answer?.signature;
  }
  return {count:seen.size,guided,resumed};
}
