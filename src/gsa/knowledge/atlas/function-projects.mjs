// The subject is the model's unsatisfied goal. A provider, question,
// operation graph or sequence of tasks is not supplied by the caller.
import {closure,reasoning} from './function-relations.mjs';
import {binding,providers} from './function-holders.mjs';
import {held,accomplished} from './pledges.mjs';

const when=(...fields)=>new Set(fields);
const field=(g,a)=>Array.from({length:g.h},(_,y)=>a.slice(g.w*y,g.w*(y+1)));
const sameSite=(r,x)=>r.site===x;
function passages(m,agenda,brain,settings){
  const {g}=m;
  const records=[];
  for(const {role,start,destination}of agenda){
    // A single supporting body cannot occupy two successive foreign
    // places while it bears the moving actor. In the one-holder model,
    // a transit place therefore needs an approach and an exit on native
    // ground. The elided positions are still possible under another law.
    const permits=m.rules.supports?.[role]?.filter(t=>t.role!=='ground');
    const units=permits?.reduce((n,t)=>n+(t.role==='agent'?1:m.state.boxes[t.layer].length),0);
    const available=g.owners.map((owner,x)=>{
      if(owner<0)return 0;
      if(owner===role||x===start||!permits||!brain.has('capacity'))return 1;
      if(!permits.some(t=>t.layer===owner))return 0;
      if(units!==1||x===destination)return Number(units>0);
      return Number(g.step.slice(1).filter(row=>g.owners[row[x]]===role).length>=2);
    });
    function cuts(mask){
      return brain.infer('indispensable',when('source','target','possibleGround'),{
        surface:field(g,mask),source:g.cells[start].p,target:g.cells[destination].p
      },'what-cannot-be-bypassed')?.map(([x,y])=>y*g.w+x);
    }
    const first=cuts(available);
    if(!first)return;
    const reserved=first.filter(x=>g.owners[x]!==role);
    const bindings=new Set(reserved.map(x=>g.owners[x]));
    let limited=first;
    if(reserved.length&&!settings.noReservation&&brain.has('reservation')){
      // This is a candidate explanation, contingent on the resource
      // remaining necessary. A second possible occupant must remain live.
      const other=x=>m.rules.supports?.[role]?.some(t=>t.layer===g.owners[x]&&
        t.role==='cargo'&&m.state.boxes[t.layer].length);
      const permitted=available.map((yes,x)=>
        bindings.has(g.owners[x])&&!reserved.includes(x)&&!other(x)?0:yes);
      limited=cuts(permitted);
      if(!limited)return;
    }
    records.push({role,start,destination,first,reserved,limited,units});
  }
  return records;
}
function demands(m,records,brain){
  const list=[];
  function add(to,from,site,mode,via){
    const item=list.find(t=>sameSite(t,site)&&t.mode===mode&&t.to===to);
    if(item){if(!item.via.includes(via))item.via.push(via);return}
    list.push({to,from,site,mode,via:[via]});
  }
  for(const {role,reserved,limited}of records){
    if(brain.has('support'))for(const via of reserved)add(role,m.g.owners[via],via,'agent',via);
    if(brain.has('trigger'))for(const t of m.g.ties){
      const from=m.g.owners[t.site];
      for(const via of t.receivers)if(limited.includes(via)&&from!==role)
        add(role,from,t.site,'occupant',via);
    }
  }
  return list;
}
function guarantees(g,rules,r){
  return r.holder==='agent'?(!rules.cargoOnly&&g.destinations[r.from]===r.site):
    (!rules.agentOnly&&g.cargo[r.from].sites.includes(r.site));
}
function availableBy(task,need,g,rules){
  if(task.i!==need.i)return false;
  if(task.kind==='finish')return need.requirements.every(t=>guarantees(g,rules,t));
  return need.requirements.every(t=>task.requirements.some(a=>a.site===t.site&&a.holder===t.holder));
}

// Ground the capabilities of the existing path search as add/delete
// operators. Location is not identity. Arriving can provide a support,
// remove an earlier one, or fulfill an independent goal at the same time.
export function grounding(m,assignments,brain){
  const {g,state:s,rules}=m;
  const finish=s.agents.map((_,i)=>({kind:'finish',i}));
  const prepare=assignments.map(t=>({kind:'prepare',...t}));
  const goals=finish.map((_,i)=>i);
  const holds=prepare.map((_,i)=>i+goals.length);
  const initial=goals.filter(i=>accomplished(g,s,finish[i],rules));
  for(const [j,r]of prepare.entries())if(r.requirements.every(t=>held(s,r.i,t)))initial.push(holds[j]);
  const operators=[];
  for(const task of [...finish,...prepare]){
    const requires=[],gives=[],removes=[];
    if(task.kind==='finish')gives.push(task.i);
    else removes.push(task.i);
    for(const [j,need]of prepare.entries()){
      if(task.kind==='finish'&&task.i===need.for)requires.push(holds[j]);
      if(need.i!==task.i)continue;
      if(availableBy(task,need,g,rules))gives.push(holds[j]);
      else if(brain.has('sideEffects'))removes.push(holds[j]);
    }
    operators.push({task,requires,gives,removes});
  }
  return {initial,operators,goals};
}

function order(model,brain){
  const {initial,operators,goals}=model;
  if(operators.length>12)return;
  const preconditions=operators.map(t=>t.requires);
  const additions=operators.map(t=>t.gives),removals=operators.map(t=>t.removes);
  const schedule=brain.infer('realization',when('goals','effects','incompatible'),{
    initial,preconditions,additions,removals,goal:goals
  },'which-effects-establish-the-missing-goals');
  if(!schedule?.length)return;
  const map=sets=>schedule.map(i=>sets[i]);
  const threats=brain.infer('interference',when('products','uses','losses'),{
    produced:[initial,...map(additions)],consumed:[[],...map(preconditions)],destroyed:[[],...map(removals)]
  },'check-revocation-before-use');
  if(threats?.length)return;
  return {schedule:schedule.map(i=>operators[i].task),order:schedule,threats};
}

export function activeDestinations(m){
  const {g,state:s}=m;
  if(m.rules.cargoOnly)return [];
  return s.agents.flatMap((start,role)=>{
    const destination=g.destinations[role];
    return destination!=null&&destination!==start?[{role,start,destination}]:[];
  });
}

// The same model can be tested with only the old lists of needs
// available or with the functions recovered from the world itself.
export function discover(m,q,budget,settings={},prior){
  const brain=reasoning(q,settings);
  const entry={world:m};
  if(prior)entry.requirements=prior.requests.map(t=>({...t,via:t.opens??[t.site]}));
  const rules=[
    {output:'tasks',needs:['effects'],evaluate:model=>order(model,brain)},
    {output:'effects',needs:['world','assignment'],evaluate:(w,a)=>grounding(w,a,brain)},
    {output:'assignment',needs:['holders'],evaluate:h=>binding(h,brain)},
    {output:'holders',needs:['world','requirements'],evaluate:(w,d)=>providers(w,d,budget,brain,settings)},
    {output:'requirements',needs:['world','passages'],evaluate:(w,p)=>demands(w,p,brain)},
    {output:'passages',needs:['world','unmet'],evaluate:(w,r)=>passages(w,r,brain,settings)},
    {output:'unmet',needs:['world'],evaluate:activeDestinations}
  ];
  const query=closure(entry,rules.filter(r=>!Object.hasOwn(entry,r.output)&&
    !(prior&&['passages','unmet'].includes(r.output))));
  const {values,trace,unreached}=query;
  const tasks=values.get('tasks');
  const requests=values.get('requirements')??[];
  const report={trace,unreached,events:brain.events,unmet:values.get('unmet'),
    passages:values.get('passages'),claims:values.get('holders'),allocations:values.get('assignment'),
    model:values.get('effects'),order:tasks?.order,threats:tasks?.threats};
  return {requests,proof:report.passages??[],schedule:tasks?.schedule,report};
}
