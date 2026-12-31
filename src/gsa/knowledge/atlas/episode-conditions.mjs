// Relations, not addresses. A shared attribute suggests a dependency.
// A change of the receiver and successful use of it are separate events.
const unique=a=>[...new Set(a)];
const canon=a=>unique(a).sort((x,y)=>x-y);
function discriminators(receiver,context,all){
  const ignore=new Set(context);
  return canon(receiver).filter(x=>!ignore.has(x)&&all.some(row=>row.includes(x)));
}

export function conditions({receiver,roles,context=[]},cost,options={}){
  const goal=roles[receiver];
  const out=[];
  const candidates=discriminators(goal,context,roles.filter((_,i)=>i!==receiver));
  for(const token of candidates){
    if(!cost.test(roles.length))break;
    const parts=roles.flatMap((v,i)=>i!==receiver&&v.includes(token)?[i]:[]);
    if(!parts.length||parts.length>12||!cost.open())continue;
    const choice={receiver,token,parts,observed:new Set(),released:false,
      low:1,high:parts.length,constant:true,samples:[[0,0]]};
    out.push(choice);
  }
  return out;
}

export function visibleClaim(c){
  const {receiver,token,parts,observed,released,low,high,constant,threshold,invalid}=c;
  return {receiver,token,parts,observed:canon([...observed]),released,low,high,constant,threshold,invalid};
}

// Each possible threshold names a different future, even when it cannot
// yet be distinguished from other thresholds on the present intervention.
export function anticipate(c,subject,cost){
  if(!c||c.invalid||subject===c.receiver)return;
  const advances=c.parts.includes(subject)&&!c.observed.has(subject);
  const count=c.observed.size+Number(advances);
  const models=[];
  for(let k=c.low;k<=c.high;k++)models.push({requires:k,change:count>=k});
  if(c.constant)models.push({requires:null,change:false});
  if(!cost.assess(models.length,models.length))return;
  const before=c.observed.size;
  return {subject,advances,before,count,models,ifRefused:c.released,
    receiver:c.receiver,token:c.token,distinguishes:models.some(t=>t.change)&&models.some(t=>!t.change)};
}

function interval(samples,cost){
  if(!cost.assess(1,samples.length))return;
  const values=samples.map(t=>t[0]),labels=samples.map(t=>t[1]);
  const term='reasoning.induction.threshold';
  if(cost.q)return cost.q.ask(term,{
    [term+'#values']:values,[term+'#labels']:labels
  },'change-of-receiver').value;
  if(!labels.includes(0)||!labels.includes(1))return;
  const lo=1+Math.max(...samples.flatMap(([n,y])=>y?[]:[n]));
  const hi=Math.min(...samples.flatMap(([n,y])=>y?[n]:[]));
  if(lo<=hi)return [lo,hi];
}

export function measureClaim(c,prior,{reached,changed},cost,options={}){
  if(!prior||c.invalid)return;
  if(prior.count!==c.observed.size+Number(prior.advances)||prior.receiver!==c.receiver||
    prior.token!==c.token||prior.before!==c.observed.size)throw Error('Stale condition');
  if(reached&&prior.advances)c.observed.add(prior.subject);
  const count=c.observed.size;
  if(typeof changed!=='boolean'||options.noSignal)return {count,unmeasured:true};
  const contradicted=prior.models.filter(t=>(reached?t.change:prior.ifRefused)!==changed).map(t=>t.requires);
  const same=c.samples.find(([x])=>x===count);
  if(!same)c.samples.push([count,Number(changed)]);
  const was=c.released;
  if(same&&same[1]!==Number(changed)||was&&!changed||!reached&&prior.ifRefused!==changed){
    c.invalid='unexplained-change';
  }else if(changed){
    c.constant=false;
    const result=interval(c.samples,cost);
    if(result){
      c.threshold=result;
      [c.low,c.high]=result;
    }
    c.released=true;
  }else{
    c.low=Math.max(c.low,count+1);
    if(c.low>c.high)c.invalid='no-change-after-completion';
  }
  return {count,changed,contradicted,released:c.released,threshold:c.threshold,
    altered:was!==c.released,invalid:c.invalid};
}
