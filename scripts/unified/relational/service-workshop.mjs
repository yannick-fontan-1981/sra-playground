// Examiner in C, disjoint target tasks. The truth, existence of a
// reusable law and method names never appear in a request to the pupil.
import {rules,syllabus} from './prior-receipts.mjs';
import {plansFor} from './service-cases.mjs';

const full=(a,n)=>[...Array(n)].map((_,i)=>(a>>i)&1);
const sum=a=>a.reduce((u,v)=>u+v,0);
const range=n=>Array.from({length:n},(_,i)=>i);

// Evaluate every history consistent with the visible counts. Unlike the
// pupil this reference needs neither representation selection nor a
// dynamic program for partial histories.
function* completions(hold){
  const {frames,totals,people,original}=hold;
  const pattern=range(2**people).map(t=>full(t,people));
  const steps=totals?.length??frames.length;
  function* visit(prefix){
    const i=prefix.length;
    if(i===steps){yield prefix;return}
    for(const row of pattern){
      if(i===0&&!row[original]||totals&&sum(row)!==totals[i])continue;
      if(frames&&row.some((v,j)=>frames[i][j]>=0&&frames[i][j]!==v))continue;
      yield* visit([...prefix,row]);
    }
  }
  yield* visit([]);
}
function accepts(hold,t,frames){
  const {original,authority}=hold;
  const service=frames.map(row=>row.flatMap((v,i)=>v?[i]:[]));
  const good=service.map(list=>(t.identity!=='initial'||list.includes(original))&&
    list.length>=(t.strength==='single'?1:2));
  if(t.interval==='use')return good.at(-1);
  if(!good[0]||!good.at(-1)||t.interval==='continuous'&&good.includes(false))return false;
  if(good.some((v,i)=>!v&&!good[i+1]))return false;
  const present=service.filter((_,i)=>good[i]);
  if(t.handover==='open')return true;
  return present.slice(1).every((takers,i)=>takers.some(v=>present[i].includes(v)||
    t.handover==='delegated'&&authority.some(([u,w])=>w===v&&present[i].includes(u))));
}
const packing=p=>p.reduce((n,v)=>4*n+v,0);
export function expected(sample,origins,limits,law){
  const {hold,offers,need,budget}=sample;
  const states=new Set();
  if(!hold)states.add(true);
  else for(const v of completions(hold))states.add(accepts(hold,law,v));
  if(!states.size)throw Error('Contradictory world');
  const plans=[...states].map(b=>{
    const input=b?offers:offers.map((q,i)=>hold.affected.includes(i)?[]:q);
    return plansFor({offers:input,origins,need,budget,required:[]},limits).split('.').filter(Boolean).map(Number);
  });
  const common=plans[0].filter(n=>plans.every(p=>p.includes(n)));
  const possible=plans.some(t=>t.length);
  return {state:common.length?'yes':possible?'unknown':'no',valid:common,
    condition:states.size>1?'unknown':states.has(true)?'yes':'no'};
}
export function quality(answer,truth){
  if(answer.state==='unknown')return truth.state==='unknown'?'abstain':'unresolved';
  if(answer.state!==truth.state)return 'error';
  if(answer.state==='yes'&&(!Array.isArray(answer.plan)||answer.plan.length!==3||
    !answer.plan.every(v=>Number.isInteger(v)&&v>=0&&v<=3)||
    !truth.valid.includes(packing(answer.plan))))return 'error';
  return 'solved';
}
const stocks=[
  {offers:[[0],[0],[1]],need:[2,1],budget:3,origins:[0,1,2]},
  {offers:[[0,0],[1],[0,1]],need:[2,1],budget:2,origins:[0,1,0]},
  {offers:[[0],[1],[0,1]],need:[1,1],budget:2,origins:[1,0,2]},
  {offers:[[0],[1],[1]],need:[1,1],budget:2,origins:[0,0,1]}
];
function ties(origins){
  return origins.flatMap((v,i)=>origins.slice(i+1).map((w,j)=>[i,i+j+1,Number(v===w)]));
}
function example(a,b,{label,values,stock=0,people=3,affected=[1],authority=[[0,1],[1,2]],
    instruments='both',sources='all'}){
  const {origins,...rest}=stocks[stock];
  const series=values?.map(v=>full(v,people));
  const sample={...rest,
    ...sources!=='pairs'&&{stamps:origins},...sources!=='stamp'&&{pairs:ties(origins)},
    labels:[10,11,12],...values&&{hold:{people,original:0,affected,authority,
      ...instruments!=='count'&&{frames:series},...instruments!=='trace'&&{totals:series.map(sum)}}}};
  return {a,b,label,sample,origins};
}
export function tasks(){
  // A linear covering of specializations, not the product of their
  // libraries. Additional reversals are local counterfactuals.
  const lessons=rules('allocate'),permissions=rules('maintain');
  const out=[];
  for(const [b,t]of permissions.entries()){
    const a=(5*b)%lessons.length;
    const shift=[1,2,4],stay=[1,1,1];
    const joint=t.strength==='joint';
    const loaded=joint?[3,6,5]:shift;
    const other=joint?[3,3,3]:stay;
    const many=joint?[3,12,3]:[1,4,1];
    for(const spec of [
      {label:'stationary',values:other},
      {label:'mobile',values:loaded},
      {label:'opposite',values:loaded,authority:[[1,0],[2,1]]},
      {label:'unseen',values:other,instruments:'count',sources:'pairs'},
      {label:'named',values:loaded,instruments:'trace',sources:'pairs'},
      {label:'gap',values:[3,0,3],sources:'stamp'},
      {label:'two-gaps',values:[3,0,0,3,3],sources:'pairs'},
      {label:'wider',values:many,people:4,authority:[[0,2],[2,0]]},
      {label:'upper',values:loaded,stock:1,affected:[2]},
      {label:'unnecessary',values:other,instruments:'count',stock:2,affected:[2]},
      {label:'other-proof',values:loaded,stock:3,sources:'pairs',affected:[2]},
      {label:'independent',stock:1,sources:'pairs'}
    ])out.push(example(a,b,spec));
  }
  // Intervene on just the time profile while the quantitative law,
  // observations, available tools and account stay fixed.
  const fixed=lessons.findIndex(t=>t.count==='origins'&&t.quota==='minimum'&&
    t.distribution==='joint'&&t.sharing==='free');
  for(const [b,t]of permissions.entries()){
    if(t.strength!=='single'||t.interval!=='continuous')continue;
    for(const [label,instruments]of [['chain','both'],['hidden','count']])
      out.push(example(fixed,b,{label,values:[1,2,4],sources:'pairs',instruments}));
  }
  // Distinguish an oracle that knows the convention from a pupil
  // entitled only to past public receipts. Recover the entire fibre
  // independently, including assignments ambiguous beyond training.
  const {offer,time}=syllabus();
  const peers=(s,k)=>range(s.questions[0].values.length).filter(i=>
    s.questions.every(t=>t.values[i]===t.values[k]));
  return out.map(v=>{
    const origins=peers(offer,v.a),clocks=peers(time,v.b);
    if(origins.length!==1)throw Error('Unaccounted quantitative ambiguity');
    const alternatives=clocks.map(i=>expected(v.sample,v.origins,lessons[v.a],permissions[i]));
    const truth=alternatives[clocks.indexOf(v.b)];
    const valid=truth.valid.filter(p=>alternatives.every(t=>t.valid.includes(p)));
    const state=valid.length?'yes':alternatives.every(t=>t.state==='no')?'no':'unknown';
    const condition=alternatives.every(t=>t.condition===truth.condition)?truth.condition:'unknown';
    return {...v,privileged:truth,truth:{state,condition,valid},clocks};
  });
}
