// Examiner-only population. All identifiers are local. Rules and
// observations are independent inputs. Neither contains an answer.
const range=n=>Array.from({length:n},(_,i)=>i);
const binary=[0,1],ternary=range(3);
const lists=[[],[0],[1],[0,1],[0,0,1],[0,1,1]];
const origins=[[0,1,2],[0,0,1],[0,1,0],[0,1,1],[0,0,0]];
export function* allocations(){
  for(const budget of [3,2])for(const required of budget===3?[[],[0,1]]:[[]]){
    for(const names of origins){
      const bucket=required.length?'committed':budget===2?'short':names===origins[0]?'core':'aliases';
      for(const a of lists)for(const b of lists)for(const c of lists){
        const offers=[a,b,c];
        for(const i of range(4))for(const j of range(4)){
          yield {bucket,sample:{offers,origins:names,need:[i,j],budget,required}};
        }
      }
    }
  }
}
export function* windows(){
  const all=range(8).map(k=>ternary.map(i=>Math.floor(k/2**i)%2));
  const orders=[[],[[0,1],[1,2]],[[1,0],[2,1]]];
  for(const base of [all[1],all[3]])for(const a of all)for(const b of all)for(const c of all)
    for(const authority of orders){
      const frames=[base,a,b,c];
      yield {bucket:'visible',sample:{frames,authority,original:0}};
      for(let step=1;step<=3;step++)for(const i of ternary){
        // Each pair of compatible worlds has a common public prefix.
        // Emit the masked observation exactly once.
        if(frames[step][i])continue;
        const masked=frames.map(t=>t.slice());masked[step][i]=-1;
        yield {bucket:step===3?'hiddenAtUse':'hiddenInside',sample:{frames:masked,authority,original:0}};
      }
    }
}

// A completely independent construction. Fix the purchased subset, then
// assign destinations without a residual-capacity search. Keep every
// plan distinguished by its offer identities and delivered components.
export function plansFor({offers,origins,need,budget,required},r){
  const solutions=new Set();
  const oriented=r.distribution==='directed';
  for(let set=0;set<8;set++){
    const selected=ternary.filter(i=>Math.floor(set/2**i)%2);
    if(selected.length>budget||required.some(i=>!selected.includes(i))||
       selected.some(i=>offers[i].length===0))continue;
    for(let orientation=0;orientation<(oriented?2**selected.length:1);orientation++){
      const deliveries=selected.map((i,j)=>{
        const k=Math.floor(orientation/2**j)%2;
        return oriented?offers[i].filter(target=>target===k):offers[i];
      });
      if(deliveries.some(x=>!x.length))continue;
      const senders=binary.map(k=>selected.flatMap((id,j)=>deliveries[j].filter(v=>v===k).map(()=>id)));
      const families=senders.map(q=>q.map(i=>origins[i]));
      if(r.sharing==='single'&&families[0].some(v=>families[1].includes(v)))continue;
      const credited=binary.map(j=>r.count==='occurrences'?senders[j].length:
        new Set(r.count==='offers'?senders[j]:families[j]).size);
      if(!credited.every((n,i)=>r.quota==='exact'?n===need[i]:n>=need[i]))continue;
      const address=ternary.reduce((code,i)=>code*4+Number(senders[0].includes(i))+2*Number(senders[1].includes(i)),0);
      solutions.add(address);
    }
  }
  return [...solutions].sort((a,b)=>a-b).join('.');
}
function fullHistory(frames,r,original,authority){
  const bearers=frames.map(row=>ternary.filter(i=>row[i]===1));
  const valid=bearers.map(q=>q.length>=(r.strength==='single'?1:2)&&
    (r.identity==='any'||q.includes(original)));
  if(r.interval==='use')return valid.at(-1);
  if(!valid[0]||!valid.at(-1))return false;
  if(r.interval==='continuous'&&valid.includes(false))return false;
  if(r.interval==='bounded'&&!valid[1]&&!valid[2])return false;
  const links=bearers.filter((_,i)=>valid[i]);
  return links.slice(1).every((q,i)=>r.handover==='open'||links[i].some(left=>
    q.some(right=>left===right||r.handover==='delegated'&&authority.some(([x,y])=>x===left&&y===right))));
}
export function answerFor({frames,original,authority},r,fill){
  const answers=(fill==null?binary:[fill]).map(v=>fullHistory(
    frames.map(row=>row.map(x=>x===-1?v:x)),r,original,authority));
  return answers.every(Boolean)?'yes':answers.some(Boolean)?'unknown':'no';
}
