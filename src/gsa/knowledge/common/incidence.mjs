// Optional extension of match. Repeated enclosures share a set of
// contents. A sparser drawing suggests a sample. Transverse strokes
// at the same ordinate suggest an operation on the linked columns.
// These are visual conventions supplied as hypotheses, not learned facts.
import {record} from '../atlas/catalogue.mjs';
import {assembleInquiry} from './inquiry.mjs';
import {canonical} from './knowledge.mjs';
import {contracts} from './service.mjs';
import {exclude} from './service-claims.mjs';
import {projectChange,rearrange} from './redistribution.mjs';

const same=(a,b)=>canonical(a)===canonical(b);
const label=v=>v.join('/');
const cartesian=(domain,n)=>n>0?cartesian(domain,n-1).flatMap(a=>domain.map(t=>[...a,t])):[[]];
const ordered=a=>a.slice().sort((u,v)=>u-v);

function readRows(scene,frames,axis,vacant){
  const cross=1-axis;
  const rows=Map.groupBy(frames,t=>t.p[cross]);
  if(rows.size!==2)return;
  const lines=Array.from(rows,([level,band])=>{
    const cells=band.slice().sort((a,b)=>a.p[axis]-b.p[axis]);
    const places=cells.map(t=>t.p),columns=places.map(p=>p[axis]);
    const values=places.map(([x,y])=>scene.rows[y][x]);
    const mass=places.reduce((s,p,i)=>s+(values[i]===vacant?0:scene.label(p)?.area??0),0);
    return {places,columns,values,level,mass};
  }).sort((a,b)=>a.mass-b.mass);
  const [sample,current]=lines,{columns,places,values}=current;
  if(sample.mass===current.mass||!same(sample.columns,columns)||
    !same(ordered(values),ordered(sample.values))||values.includes(frames[0].color)||
    new Set(values).size!==values.length)return;
  const index=new Map(columns.map((x,i)=>[x,i]));
  const pencil=frames[0].color;
  const bars=scene.objects.filter(t=>t.color===pencil&&t.rectangular&&
    (axis?t.b>t.a:t.a>t.b)&&index.has(t.p[axis]));
  const guards=[],controls=[];
  for(const [level,marks]of Map.groupBy(bars,t=>t.p[cross])){
    const members=ordered(marks.map(t=>index.get(t.p[axis])));
    if((level-current.level)*(level-sample.level)<0)guards.push(...members);
    else if(members.length>1)controls.push({
      at:marks.find(t=>t.p[axis]===columns[members[0]]).p,members
    });
  }
  if(!controls.length||controls.length>12||!guards.length||guards.length>2||
    new Set(guards).size!==guards.length||guards.some(i=>values[i]===vacant&&sample.values[i]===vacant))return;
  return {relation:'match',places,values,alternatives:[sample.values],scopes:['global'],
    incidence:{controls,guards:ordered(guards),vacant}};
}

export function observeMatrix(scene,cost){
  if(!cost.assess(0,scene.all.length*3))return;
  const vacant=scene.all.reduce((a,b)=>a.area>b.area?a:b).color;
  const readings=[];
  for(const box of scene.kinds.values()){
    const {a,b,area,rectangular,color}=box[0];
    if(rectangular||a!==b||a<5||a%2===0||area!==4*(a-1)||color===vacant||
      box.length<6||box.length>16||box.length%2||
      box[0].mask.some(([x,y])=>x&&y&&x<a-1&&y<a-1))continue;
    for(const axis of [0,1]){
      if(!cost.assess(0,box.length+scene.objects.length))return;
      const r=readRows(scene,box,axis,vacant);
      if(r)readings.push(r);
    }
  }
  if(readings.length===1)return readings[0];
}

function activate(state,menu,cost,{domain,tied}){
  if(!menu.includes(6)||state.available.has('match'))return;
  const report=observeMatrix(state.scene,cost);
  if(!report)return;
  const x=report.incidence;
  const combinations=tied?domain.map(k=>x.guards.map(()=>k)):cartesian(domain,x.guards.length);
  if(!cost.assess(1,combinations.length*x.guards.length))return;
  x.live=combinations.filter(t=>x.guards.every((i,j)=>
    report.values[i]!==x.vacant||t[j]==='point'));
  x.failures=[];
  if(!x.live.length)return;
  state.available.set('match',{report});
  delete state.missing.match;
}
function anticipate(x,scene,command,cost,ordinary){
  if(!x.report?.incidence)return ordinary(x,scene,command,cost);
  if(command.d!==6)return;
  const v=x.report,at=command.p;
  if(!cost.assess(0,v.incidence.live.length*v.values.length))return;
  const possibilities=projectChange(v,command,!cost.q);
  if(!possibilities)return;
  const test=new Set(possibilities.map(t=>label(t.values))).size>1;
  return {test,view:{change:'redistribution',at,from:v.values,possibilities,
    guards:v.incidence.guards,vacant:v.incidence.vacant}};
}
const staticPart=r=>[r.places,r.alternatives,r.incidence.guards,r.incidence.vacant,r.incidence.controls];

function reconcile(x,before,after,receipt,cost,ordinary,menu,{fixed}){
  if(!x.report?.incidence)return ordinary(x,before,after,receipt,cost);
  const current=x.report,t=current.incidence;
  const next=observeMatrix(after,cost);
  if(!menu.includes(6)||!next||!same(staticPart(current),staticPart(next)))
    return {status:'unmeasured',stop:'changed-or-unreadable-reference'};
  const {from,at,possibilities}=receipt.view;
  const reading=next.values;
  const refused=same(reading,from);
  const opposed=possibilities.filter(r=>!same(reading,r.values)).map(r=>label(r.terms));
  const live=t.live.map(label);
  const bad=opposed.length===live.length;
  const result={status:bad?'contradicted':'confirmed',reading,refused,opposed,prior:live};
  if(!refused&&bad)return {...result,stop:'unmodelled-permutation'};
  if(refused)t.failures.push({state:from,at});
  current.values=reading;
  // The local blocking fact survives withdrawal of the induction.
  const proof=exclude(live,opposed,cost,'intermediate-service');
  const eliminated=fixed?[]:proof?.excluded??[];
  if(eliminated.length)t.live=t.live.filter(row=>!eliminated.includes(label(row)));
  if(!t.live.length)return {...result,eliminated,stop:'all-terms-refuted'};
  return {...result,eliminated,survive:t.live.map(label),
    ...(eliminated.length||refused)&&{revision:eliminated.length?'service-scope':'local-refusal'}};
}

export function createInquiry({terms={},...settings}={}){
  record(terms,[],['domain','recompute','fixed','independent','tied','endpoints']);
  const {domain=contracts,recompute=false,fixed=false,independent=false,tied=false,endpoints=false}=terms;
  const {joint=false,project=true,showOnly=false,reserve=true}=settings.variation??{};
  if(!Array.isArray(domain)||!domain.length||new Set(domain).size!==domain.length||
    domain.some(k=>!contracts.includes(k))||independent&&joint||[fixed,recompute,independent,tied,joint,project,showOnly,endpoints,reserve].some(x=>typeof x!=='boolean'))
    throw Error('Invalid comparison');
  const options={domain:domain.slice(),fixed,recompute,independent,tied,joint,project,showOnly,endpoints,reserve,direct:!!settings.direct};
  return assembleInquiry(settings,undefined,undefined,undefined,{
    activate:(...args)=>activate(...args,options),
    measurements:{match:[anticipate,(...args)=>reconcile(...args,options)]},
    effects:{conform:(rs,context,ordinary)=>rs[0].relation.incidence?
      rearrange(rs,context,options):ordinary(rs,context)}
  });
}
