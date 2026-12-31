// Reason on the consequences of a distinction, not on the number of
// hypotheses. The caller binds a local scenario set. A condition has
// alternative sufficient proofs, one Boolean (or unknown) per scenario.
// A measurement is a vector of observable outcomes in that same order.
const index=(n)=>Array.from({length:n},(_,i)=>i);
const known=v=>v!==undefined&&v!==null;
const proofAt=(sources,i)=>sources.some(t=>t[i]===true)?true:
  sources.length&&sources.every(t=>t[i]===false)?false:null;

export function obligationsFor(n,requirements) {
  if(!Number.isInteger(n)||n<1||n>16||requirements.length>16)return;
  const needs=[],contradicted=[],unresolved=[],preserved=[];
  for(const {id,due,proofs}of requirements){
    if(!Number.isInteger(due)||due<=0||proofs.length>16||proofs.some(t=>t.length!==n))return;
    const outcomes=index(n).map(i=>proofAt(proofs,i));
    if(outcomes.every(x=>x===true)){preserved.push(id);continue}
    if(outcomes.every(x=>x===false)){contradicted.push(id);continue}
    if(outcomes.some(x=>x===null))unresolved.push(id);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      if(!known(outcomes[i])||!known(outcomes[j])||outcomes[i]===outcomes[j])continue;
      let need=needs.find(t=>t.i===i&&t.j===j);
      if(!need)needs.push(need={i,j,due,for:[]});
      need.for.push(id);
      need.due=Math.min(need.due,due);
    }
  }
  return {needs,contradicted,unresolved,preserved};
}

function separates(rows,i,j){
  const left=rows[i],right=rows[j];
  return left?.length>0&&right?.length>0&&left.every(known)&&right.every(known)&&
    !left.some(x=>right.includes(x));
}

// A projected action is a free sensor only if *all* its remaining
// predictions distinguish the relevant cases before the last occasion.
// An unmeasured outcome cannot serve as evidence in a later decision.
export function judgeProject(q,n,requirements,offers,options={}) {
  const facts=obligationsFor(n,requirements);
  if(!facts||offers.length>16||offers.some(s=>s.readings.length!==n))return {status:'unassessed'};
  const {needs,contradicted,unresolved}=facts;
  if(contradicted.length)return {...facts,status:'repair'};
  if(!needs.length)return {...facts,status:unresolved.length?'unassessed':'keep'};
  const available=offers.filter(s=>s.live!==false&&Number.isInteger(s.at)&&s.at>=1);
  const revealed=available.map(t=>index(needs.length).filter(k=>{
    const {i,j,due}=needs[k];
    return t.at<=due&&separates(t.readings,i,j);
  }));
  const installed=index(available.length).filter(k=>available[k].inPlan&&!options.ignoreInstalled);
  const wanted=index(needs.length);
  const covered=new Set(installed.flatMap(i=>revealed[i]));
  const outstanding=wanted.filter(i=>!covered.has(i));
  const data={...facts,offers:available,installed,revealed,outstanding};
  if(!outstanding.length)return {...data,status:'embedded'};
  if(!available.length)return {...data,status:'unavailable'};
  const preferred=q.ask('attention.preferred',{
    'attention.reveals':revealed,'attention.needed':wanted,'attention.installed':installed
  },'resolve-project-condition').value;
  const candidate=available[preferred];
  if(!candidate||!revealed[preferred].some(k=>outstanding.includes(k)))
    return {...data,status:'unavailable'};
  const deadline=Math.min(...outstanding.map(i=>needs[i].due));
  return {...data,status:'measure',deadline,method:candidate.id};
}

export function readMeasurement(table,observed){
  if(!known(observed)||!table.length||table.some(row=>!row?.length||!row.every(known)))return;
  const keep=index(table.length).filter(i=>table[i].includes(observed));
  return keep.length?keep:undefined;
}

// Interpret the domains constructed by the learner in terms of the
// project they might invalidate. No method name or goal comes from the
// host. A planned selection can be the very measurement being sought.
export function plannedTests(record,group) {
  const required=[],offers=[];
  for(const [k,x] of record.windows.entries()){
    if(!x.variable||x.first==null)continue;
    const member=group.options.map(mask=>!!(mask&(1<<k)));
    const expected=member.map(b=>x.owner>=0?b:!b);
    required.push({id:x.site,due:x.lastBefore,proofs:[expected]});
    if(x.embedded)offers.push({id:'selection',site:x.site,at:x.observation,inPlan:true,
      readings:member.map(b=>[b])});
  }
  return {required,offers};
}

export function transferQuestion(role){
  return {id:'dedicated',site:role.site,at:1,inPlan:false,readings:role.readings.map(t=>[t])};
}

// Only facts with a consequence for the current project can postpone
// that project. Unrelated ambiguities stay available to a later inquiry.
export function chooseQuestion(q,record,role,contrast,options={}) {
  const {required,offers}=plannedTests(record,role);
  if(contrast)offers.push(contrast);
  if(role.readings)offers.push(transferQuestion(role));
  const choice=judgeProject(q,role.options.length,required,offers,options);
  const incomplete=record.pastHorizon&&record.windows.some(x=>x.impact==='unassessed');
  return {basis:record,required,choice,
    preserve:!incomplete&&['keep','embedded'].includes(choice.status)};
}

// Bind a prospective reading to the actual command, irrespective of its
// proposer. Withholding a question does not withhold the sensor.
export function bindReading(group,state,op,contrast){
  if(!group)return;
  const from=state.agents[state.turn];
  if(contrast?.op===op&&contrast.source===from)
    return {id:contrast.id,from,op,readings:contrast.readings,fields:contrast.fields,group};
  if(!Number.isInteger(op)||op>=0)return;
  const subject=state.agents[-op-1];
  const k=group.members.findIndex(x=>x.site===subject);
  if(k<0||from===subject)return;
  const readings=group.options.map(mask=>[(mask&(1<<k))?subject:from]);
  return {id:'selection',from,op,subject,readings,group};
}

export function updateBinding(probe,position){
  if(!probe)return;
  const {group,readings}=probe;
  const keep=readMeasurement(readings,position);
  const prior=group.options.length;
  if(!keep)return {event:{id:probe.id,status:'unmeasured',prior,position}};
  const options=keep.map(i=>group.options[i]);
  const event={id:probe.id,position,options,prior,left:keep.length,
    status:keep.length<prior?'narrowed':'unchanged'};
  const remaining=options.length>1?{...group,options}:undefined;
  return {event,remaining};
}
