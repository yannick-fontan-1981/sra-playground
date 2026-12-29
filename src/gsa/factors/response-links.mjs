// Transfer only comparisons with evidence for both alternatives. A
// hidden result cannot vote against an action. Weights stay fixed while
// asking questions, even if two witnesses have become indistinguishable.
export function witness(before,after,targets,evaluate,weight=1){
  if(!(weight>0&&Number.isFinite(weight)))throw Error('Expected a positive weight');
  const claims=[];
  for(const [i,[a,b]]of targets.entries()){
    const left=evaluate(after,a),right=evaluate(after,b);
    if(typeof left==='boolean'&&typeof right==='boolean'&&left!==right)
      claims.push([i,left?weight:-weight]);
  }
  return {before,claims};
}
const votes=(members,n)=>{
  const net=new Float64Array(n);
  for(const row of members)for(const [i,v]of row.claims)net[i]+=v;
  return net;
};
const epsilon=1e-10;
const sign=v=>Math.abs(v)<=epsilon?0:Math.sign(v);
const options=v=>v>0?[0]:v<0?[1]:[0,1];

// Gain in the margin of decisive forecasts. If an experiment is
// unreported, charge its entire possible counter-vote against a switch.
// Keep the old decision whenever no conditional witness is available.
export function comparison(members,n,probes,read){
  const net=votes(members,n);
  let best;
  for(const probe of probes){
    const {input,cost=1,restore=0,risk=0}=probe;
    if(!(cost>=1&&restore>=0&&risk>=0&&Number.isFinite(cost+restore+risk)))
      throw Error('Expected a finite cost and risk');
    const groups=new Map(),unknown=new Float64Array(n);
    for(const {before,claims}of members){
      const value=read(before,input);
      if(value==null){for(const [i,v]of claims)unknown[i]+=Math.abs(v);continue}
      if(!groups.has(value))groups.set(value,new Float64Array(n));
      const counts=groups.get(value);
      for(const [i,v]of claims)counts[i]+=v;
    }
    if(groups.size<2)continue;
    let gain=0,flips=0;
    for(let i=0;i<n;i++){
      let total=0;
      for(const partial of groups.values())total+=Math.abs(partial[i]);
      const g=total-Math.abs(net[i])-unknown[i];
      if(g>epsilon){gain+=g/2;flips++}
    }
    const value=gain/(cost+restore+risk);
    if(gain>epsilon&&(!best||value>best.value+epsilon))
      best={input,value,gain,flips,outcomes:groups.size};
  }
  return {net,best};
}

// Only compare observation tokens inside a single situation. A
// fingerprint is never a name for a phenomenon in another universe.
export function relative(row,input,anchor){
  const a=row[anchor],b=row[input];
  if(a==null||b==null||a.token==null||b.token==null)return;
  return !b.lost&&a.token!==b.token;
}
export function distinguish({members,targets,probes,inspect,evaluate,limit=2,
  strategy='active',direct=false,first,ask,restored=()=>true}){
  const record=[],observed=Object.create(null);
  const parents=members.filter(m=>m.claims.length);
  let compatible=parents,initial,paid=0,net,halted=false;
  for(;;){
    const open=halted||record.length>=limit||strategy==='prior'?[]:
      probes.filter(p=>p.available!==false&&!Object.hasOwn(observed,p.input));
    const read=(row,input)=>inspect(row,input,record);
    const next=comparison(compatible,targets.length,strategy==='active'?open:[],read);
    net=next.net;initial??=net;
    const pin=!record.length&&first!=null?open.find(p=>p.input===first):undefined;
    const q=pin??(strategy==='active'?next.best:open[0]);
    if(!q)break;
    const input=q.input;
    const probe=open.find(p=>p.input===input);
    const event=ask(input);
    observed[input]=event;
    const answer=read(observed,input);
    if(answer!=null)compatible=compatible.filter(({before})=>{
      const v=read(before,input);
      return v==null||v===answer;
    });
    record.push({input,observed:answer,flips:q.flips});
    paid+=(probe.cost??1)+(probe.restore??0);
    halted=!restored(input);
  }
  const authority={direct:0,child:0,base:0,tied:0},choices=[];
  for(const [i,[a,b]]of targets.entries()){
    let score;
    if(direct){
      const x=evaluate(observed,a),y=evaluate(observed,b);
      if(typeof x==='boolean'&&typeof y==='boolean')score=Number(x)-Number(y);
    }
    if(score)authority.direct++;
    else if(record.length&&sign(net[i])){score=sign(net[i]);authority.child++}
    else if(sign(initial[i])){score=sign(initial[i]);authority.base++}
    else authority.tied++;
    choices.push(options(score));
  }
  return {initial:parents.length,classes:compatible.length,queries:record.length,
    record,paid,choices,authority,targets};
}
