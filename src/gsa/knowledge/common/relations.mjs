// The decision side receives a finite set of relations. A contact graph
// contains no selected path. A destination describes a *state*, without
// a source identity or an order in which to perform the substitutions.
import {record} from '../atlas/catalogue.mjs';
import {canonical,immutable,plain} from './knowledge.mjs';

const nat=v=>Number.isSafeInteger(v)&&v>=0;
const array=(v,test)=>Array.isArray(v)&&v.every(test);
const pair=v=>array(v,nat)&&v.length===2;
const ids=(v,n)=>array(v,x=>nat(x)&&x<n)&&new Set(v).size===v.length;
const table=(v,n,test)=>array(v,test)&&v.length===n;
const sites=t=>array(t,pair)&&t.length>0&&new Set(t.map(canonical)).size===t.length;
const yesNo=v=>typeof v==='boolean';
const valid=x=>{if(!x)throw Error('Invalid public relation')};
const sign=v=>v===1||v===-1;

function contact(x){
  record(x,['relation','places','at','links','open','outlets','visited','residue','association','effects','accepted'],['access','redirects','covered']);
  const n=x.places.length;
  valid(sites(x.places)&&ids([x.at],n)&&ids(x.visited,n)&&x.visited.includes(x.at));
  valid(table(x.links,n,a=>ids(a,n))&&ids(x.open,n)&&x.open.every(i=>x.links[x.at].includes(i)));
  valid(ids(x.outlets,n)&&['possible','trail','restored'].includes(x.residue));
  valid(nat(x.effects)&&nat(x.accepted));
  if(x.covered!=null)valid(x.covered===x.at&&x.redirects?.some(r=>r[0]===x.covered||r[1]===x.covered));
  if(x.redirects){
    const rules=x.redirects;
    valid(array(rules,t=>Array.isArray(t)&&t.length===3&&ids(t.slice(0,2),n)&&yesNo(t[2])));
    valid(ids(rules.map(t=>t[0]),n));
  }
  if(x.access){
    const a=x.access;
    record(a,['bans','closed','opened','controls','observed','confirmations','status'],['origin','local']);
    if(a.local)valid(ids(a.local,n)&&a.local.every(i=>x.visited.includes(i)&&a.observed.some(t=>t[1]===i)));
    if(a.origin){
      record(a.origin,['status','considered'],['reuse']);
      if(a.origin.reuse){
        record(a.origin.reuse,['hits','fresh','invalidated']);
        valid(Object.values(a.origin.reuse).every(nat));
      }
      valid(['limited','one','several','deferred'].includes(a.origin.status));
      for(const v of a.origin.considered){
        record(v,['rule','count','available']);
        const r=v.rule;record(r,['closed','opened','controls']);
        valid(ids([...r.closed,...r.opened,...r.controls],n)&&ids(v.available,n)&&
          v.available.every(j=>r.controls.includes(j))&&nat(v.count)&&v.count<=n);
      }
    }
    for(const p of [a.bans,a.observed])valid(array(p,t=>pair(t)&&ids(t,n)));
    valid(ids([...a.closed,...a.opened,...a.controls],n)&&nat(a.confirmations));
    valid(['supposed','corroborated','local','revised'].includes(a.status));
    valid(a.bans.every(([i,j])=>a.observed.some(([f,t])=>i===f&&j===t)));
    valid(!a.controls.length||a.closed.length&&a.opened.length);
    valid(!x.open.some(j=>a.closed.includes(j)||a.bans.some(t=>t[0]===x.at&&t[1]===j)));
  }
  if(x.association===null)return;
  const a=x.association;
  record(a,['receiver','members','touched','released','bounds','constant']);
  valid(x.outlets.includes(a.receiver)&&ids(a.members,n)&&ids(a.touched,n)&&
    a.touched.every(i=>a.members.includes(i))&&pair(a.bounds)&&yesNo(a.released)&&yesNo(a.constant));
}
function exchange(x){
  record(x,['relation','loose','empty','types','targets','bindings','held','changes','axis','response'],['syntax']);
  const n=x.loose.length;
  valid(sites(x.loose)&&sites(x.empty)&&x.empty.length===n&&sites([...x.loose,...x.empty]));
  valid(table(x.types,n,nat)&&[0,1].includes(x.axis));
  valid(array(x.targets,t=>{
    record(t,['sense','contents']);
    return sign(t.sense)&&table(t.contents,n,nat)&&sameBag(t.contents,x.types);
  }));
  valid(array(x.bindings,pair)&&[0,1].every(d=>ids(x.bindings.map(p=>p[d]),n)));
  valid(x.held===null||(pair(x.held)&&x.held[0]<2&&x.held[1]<n));
  valid(array(x.changes,g=>{record(g,['direction','length','changes']);return sign(g.direction)&&nat(g.length)&&nat(g.changes)}));
  valid([null,'retain','exchange','variable'].includes(x.response));
  if(x.syntax){
    const q=x.syntax;
    record(q,['references','groups','witness','asked','ends']);
    valid(ids(q.references,Math.max(...x.types)+1)&&q.references.every(t=>x.types.includes(t)));
    valid(Array.isArray(q.groups)&&q.groups.every(g=>g.length&&ids(g,n))&&
      ids(q.groups.flat(),n)&&q.groups.flat().length===n);
    valid(q.witness===0||sign(q.witness));
    valid(yesNo(q.asked)&&(!q.witness||q.asked));
    valid(q.ends===null||table(q.ends,2,pair));
  }
}
function reserve(x){
  record(x,['relation','places','vector','states','links','live','recall','rejected',
    'other','acquired','partial','verified','stalled']);
  const n=x.places.length;
  valid(sites(x.places)&&n<=8&&table(x.vector,3,nat)&&table(x.states,n,v=>nat(v)&&v<4));
  valid(table(x.links,n,t=>nat(t)&&t<=1)&&x.links.reduce((s,t)=>s+t,0)<=x.vector[1]);
  valid(x.other===null||nat(x.other)&&x.other>0&&![6,7].includes(x.other));
  valid(yesNo(x.partial)&&[x.live,x.rejected].every(a=>
    array(a,k=>['spent','dependent','any','unrelated','exclude-linked','requires-link'].includes(k))));
  for(const a of [x.verified,x.stalled])valid(array(a,k=>['plain','linked','sequence'].includes(k)));
  for(const a of x.acquired){
    record(a,['before','exposed','after']);
    valid([a.before,a.exposed,a.after].every(q=>table(q,3,nat)));
  }
  if(x.recall!==null){
    record(x.recall,['kind','paid','committed','capacity','requires','scope','until','evidence']);
    record(x.recall.evidence,['positive','negative']);
    valid(x.live.includes(x.recall.kind)&&nat(x.recall.evidence.positive)&&nat(x.recall.evidence.negative)&&
      x.recall.paid===1&&x.recall.committed===1&&x.recall.capacity===1&&
      x.recall.requires==='available-before'&&x.recall.scope==='one-link'&&x.recall.until==='first-disagreement');
  }
}
function commitment(x){
  record(x,['relation','jobs','quantity','staged','last','observed','open','durations','spent','blocked','canUndo']);
  const n=x.jobs.length;
  valid(n<=10&&sites(x.jobs.map(t=>t.p))&&nat(x.quantity)&&yesNo(x.canUndo));
  for(const t of x.jobs){
    record(t,['p','domain','facts','local','others']);
    valid(['convex','enclosed','recessed','distributed'].includes(t.domain));
    valid(pair(t.local)&&array(t.others,pair));
    record(t.facts,['aligned','parallel','echo','companion','mixed','compact','equal','along','same','center','wide']);
    valid(Object.values(t.facts).every(v=>v===null||yesNo(v)));
  }
  valid([x.open,x.spent,x.blocked].every(a=>ids(a,n))&&array(x.durations,v=>v===1||v===2));
  if(x.last!==null)valid(ids([x.last],n));
  if(x.staged){
    record(x.staged,['index','finish']);
    valid(x.open.includes(x.staged.index)&&nat(x.staged.finish)&&x.staged.finish>0);
  }else valid(x.staged===null);
  for(const t of x.observed){
    record(t,['index','signal'],['duration']);
    if(Object.hasOwn(t,'duration'))valid((t.duration===1||t.duration===2)&&x.durations.includes(t.duration));
    valid(ids([t.index],n)&&yesNo(t.signal));
  }
}
function match(x){
  record(x,['relation','places','values','alternatives','scopes']);
  const n=x.places.length;
  valid(sites(x.places)&&table(x.values,n,nat)&&array(x.alternatives,t=>table(t,n,nat)));
  valid(array(x.scopes,s=>['contact','same-reading','global','unchanged'].includes(s)));
}
// An unordered set of correspondences and a local transition model.
// Occupants can coincide. The order of the axes and actor indices has
// semantic content. No task, ordering, winner or continuation is allowed.
function mobility(x){
  record(x,['relation','places','owners','step','ties','marks','state','laws','supports']);
  const n=x.places.length;
  const site=k=>nat(k)&&k<n;
  const {agents,boxes,turn}=x.state;
  record(x.state,['turn','agents','boxes']);
  const count=agents.length,index=i=>nat(i)&&i<count;
  valid(sites(x.places)&&index(turn)&&array(agents,site)&&table(boxes,count,t=>ids(t,n)));
  valid(table(x.owners,n,k=>k===-1||index(k))&&table(x.step,5,a=>table(a,n,k=>k===-1||site(k))));
  valid(table(x.laws,count,sign)&&table(x.supports,count,r=>array(r,p=>{
    record(p,['role','layer']);
    return ['agent','cargo'].includes(p.role)&&index(p.layer);
  })));
  for(const t of x.ties){
    record(t,['site','receivers']);
    valid(site(t.site)&&ids(t.receivers,n));
  }
  valid(array(x.marks,t=>{
    record(t,['site','role','layer']);
    return site(t.site)&&index(t.layer)&&['agent','cargo'].includes(t.role);
  }));
}
function sameBag(a,b){
  const sorted=x=>x.toSorted((a,b)=>a-b);
  return canonical(sorted(a))===canonical(sorted(b));
}
const checks=Object.freeze({contact,exchange,match,reserve,commitment,mobility});
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function distinct(rows){
  const pairs=rows.map(t=>[canonical(t),t]);
  return [...new Map(pairs)].sort((a,b)=>cmp(a[0],b[0])).map(t=>t[1]);
}
export function packet(input){
  plain(input);
  valid(Array.isArray(input));
  const rows=structuredClone(input);
  for(const x of rows){
    valid(Object.hasOwn(checks,x.relation));
    checks[x.relation](x);
    // The order of the neighbours, the satisfying substitutions and
    // corroborating readings is never a priority. Spatial axes are data.
    for(const k of ['open','outlets','visited','redirects','bindings','targets','changes','alternatives','scopes'])
      if(x[k])x[k]=distinct(x[k]);
    if(x.relation==='contact')x.links=x.links.map(distinct);
    if(x.relation==='mobility'){
      x.marks=distinct(x.marks);
      x.supports=x.supports.map(distinct);
      x.ties=distinct(x.ties.map(t=>({...t,receivers:distinct(t.receivers)})));
    }
    if(x.access)for(const k of ['bans','closed','opened','controls','observed'])x.access[k]=distinct(x.access[k]);
    if(x.association)for(const k of ['members','touched'])x.association[k]=distinct(x.association[k]);
  }
  return immutable(distinct(rows));
}
