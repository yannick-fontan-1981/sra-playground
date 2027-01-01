// Synthetic examiner only. No operator, distance, policy, knowledge
// or integration code imported from the proposer.
import assert from 'node:assert/strict';

const offsets=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
const has=(state,p)=>state.agent===p||state.cargo.includes(p);
function moveBody(state,p,q){
  if(state.agent===p)state.agent=q;
  else state.cargo[state.cargo.indexOf(p)]=q;
}

export function examiner(world){
  const {w,h,lamps}=world;
  const walls=new Set(world.blocked);
  const switchSites=Array.from(new Set(lamps.map(t=>t.control)));
  const edge=(p,[dx,dy])=>{
    const a=p%w+dx,b=Math.floor(p/w)+dy;
    return a<0||a>=w||b<0||b>=h?-1:a+w*b;
  };
  const pass=(state,p)=>p>=0&&!walls.has(p)&&!lamps.some(t=>t.at===p&&has(state,t.control)!==t.opens);
  return (s,d)=>{
    assert(Number.isInteger(d)&&d>0&&d<=4);
    const delta=offsets[d],landing=edge(s.agent,delta);
    if(!pass(s,landing)||has(s,landing))return;
    const next={agent:landing,cargo:s.cargo.slice()};
    const behind=edge(s.agent,[-delta[0],-delta[1]]);
    if(s.cargo.includes(behind))moveBody(next,behind,s.agent);
    const queue=[],known=new Set();
    function events(){
      for(const p of switchSites)if(has(s,p)!==has(next,p)&&!known.has(p)){
        known.add(p);
        queue.push(p);
      }
    }
    events();
    for(const mark of queue)for(const t of lamps){
      if(t.control!==mark||has(next,mark)===t.opens||!has(next,t.at))continue;
      const line=[t.at];
      const neighbor=edge(t.at,t.axis);
      const paired=lamps.some(v=>v.at===neighbor&&v.control===t.control&&v.opens!==t.opens&&
        has(next,mark)===v.opens);
      let head=t.at;
      do{
        head=edge(head,t.axis);
        if(!pass(paired?next:s,head))return;
        line.push(head);
      }while(has(next,head));
      for(let i=line.length-1;i>0;i--)moveBody(next,line[i-1],line[i]);
      events();
    }
    next.cargo.sort((a,b)=>a-b);
    return next;
  };
}

// Limited reference search. A timeout cannot certify impossibility.
export function breadth(world,limit,horizon){
  const step=examiner(world);
  const id=s=>[s.agent,...s.cargo].join('/');
  const seen=new Set([id(world.initial)]);
  let active=[world.initial],expanded=0,arcs=0;
  for(let i=1;i<=horizon;i++){
    const next=[];
    for(const s of active){
      if(expanded===limit)return {status:'open',expanded,arcs};
      expanded++;
      for(let op=1;op<=4;op++){
        const z=step(s,op);
        arcs++;
        if(!z)continue;
        if(z.agent===world.goal)return {status:'won',steps:i,expanded,arcs};
        const k=id(z);
        if(!seen.has(k)){seen.add(k);next.push(z)}
      }
    }
    if(!next.length)return {status:'impossible',expanded,arcs};
    active=next;
  }
  return {status:'insufficient-horizon',expanded,arcs};
}

export function validate(world,trace){
  const step=examiner(world);
  let state=world.initial;
  for(const command of trace){
    assert.notEqual(state.agent,world.goal);
    const z=step(state,command.d);
    assert(z);
    assert.equal(z.agent,command.agent);
    assert.deepEqual(z.cargo,command.cargo);
    state=z;
  }
  return state.agent===world.goal;
}