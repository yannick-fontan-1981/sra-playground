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

function expression(x){
  record(x,['relation','places','forms','words','lines','axes','links','focus']);
  const n=x.words.length;
  valid(sites(x.places)&&x.places.length===n&&n>=4&&n<=160);
  valid(array(x.forms,f=>{
    record(f,['patch','colors']);
    const p=f.patch;
    record(p,['a','b','tokens']);
    return nat(p.a)&&nat(p.b)&&p.a*p.b>0&&p.a*p.b<=4096&&
      array(f.colors,nat)&&new Set(f.colors).size===f.colors.length&&
      table(p.tokens,p.a*p.b,t=>nat(t)&&t<=f.colors.length)&&p.tokens.some(Boolean);
  })&&x.forms.length>0);
  valid(array(x.words,(w)=>{
    record(w,['kind','box','symbols']);
    const [a,b,c,d]=w.box;
    return nat(w.kind)&&table(w.box,4,nat)&&a<=c&&b<=d&&w.symbols.length>0&&
      w.symbols.length<=128&&array(w.symbols,i=>i===null||nat(i)&&i<x.forms.length);
  }));
  valid(x.words.every(({box:[a,b,c,d]},i)=>x.places[i][0]===Math.floor((a+c)/2)&&
    x.places[i][1]===Math.floor((b+d)/2)));
  valid(table(x.axes,x.lines.length||1,t=>t===0||t===1)&&array(x.lines,l=>l.length>=4&&ids(l,n)));
  valid(array(x.links,l=>pair(l)&&ids(l,n))&&ids(x.links.flat(),n));
  if(x.lines.length){
    valid(x.focus===null&&!x.links.length&&x.words.every(t=>t.symbols.length===1));
  }else{
    record(x.focus,['word','affected']);
    valid(x.links.length>=2&&ids([x.focus.word],n)&&x.focus.affected.length&&
      ids(x.focus.affected,x.words[x.focus.word].symbols.length)&&
      x.words.every(t=>!t.symbols.includes(null)));
  }
}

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
// Membership constraints allow several answers at the same place. Every
// footprint is a simultaneous effect of a possible contact. No sequence,
// preferred operation, outcome label or donor identity may cross here.
function constraint(x){
  record(x,['relation','places','values','vocabulary','permitted','footprints','orders']);
  const n=x.places.length,d=x.vocabulary;
  valid(n<=128&&sites(x.places)&&array(d,nat)&&d.length>=2&&d.length<=16&&new Set(d).size===d.length);
  valid(table(x.values,n,v=>d.includes(v)));
  valid(table(x.permitted,n,t=>t===null||array(t,v=>d.includes(v))&&t.length>0));
  valid(table(x.footprints,n,t=>array(t,s=>ids(s,n))&&t.length>0&&t.length<=3));
  valid(array(x.orders,sign)&&x.orders.length>0&&x.orders.length<=2);
  x.orders=distinct(x.orders);
  x.permitted=x.permitted.map(t=>t&&distinct(t));
  x.footprints=x.footprints.map(masks=>distinct(masks.map(t=>t.toSorted((a,b)=>a-b))));
}
function match(x){
  record(x,['relation','places','values','alternatives','scopes'],['incidence']);
  const n=x.places.length;
  valid(sites(x.places)&&table(x.values,n,nat)&&array(x.alternatives,t=>table(t,n,nat)));
  valid(array(x.scopes,s=>['contact','same-reading','global','unchanged'].includes(s)));
  if(x.incidence){
    const t=x.incidence;
    record(t,['controls','guards','vacant','live','failures']);
    valid(n<=8&&ids(t.guards,n)&&t.guards.length>0&&t.guards.length<=2&&nat(t.vacant));
    valid(array(t.controls,a=>{
      record(a,['at','members']);
      return pair(a.at)&&ids(a.members,n)&&a.members.length>1;
    })&&sites(t.controls.map(a=>a.at))&&t.controls.length<=12);
    valid(array(t.live,r=>table(r,t.guards.length,v=>['point','continuous','personal'].includes(v))));
    valid(array(t.failures,z=>{
      record(z,['at','state']);
      return pair(z.at)&&table(z.state,n,nat);
    }));
    t.live=distinct(t.live);t.controls=distinct(t.controls);t.failures=distinct(t.failures);
  }
}
// An unordered set of correspondences and a local transition model.
// Occupants can coincide. The order of the axes and actor indices has
// semantic content. No task, ordering, winner or continuation is allowed.
// Shared supports and locally interchangeable recipients. Only measured
// state, geometry and live one-step hypotheses. No plan, score or ranking.
function pooled(x){
  record(x,['relation','places','marks','state','laws','pool'],['appearance','neighbours']);
  const {places,marks,state:s,laws,pool:g}=x,n=places.length;
  const site=k=>nat(k)&&k<n;
  record(g,['w','walls','water','gates','conditions','reflectors','simultaneous','disproved'],['encountered','interference','tested']);
  if(x.neighbours!==undefined){
    const visible=new Set([...s.agents,...s.crates,...s.mirrors,...s.threats]);
    valid(table(x.neighbours,s.agents.length,(row,i)=>ids(row,n)&&row.every(v=>
      visible.has(v)&&Math.abs(v%g.w-s.agents[i]%g.w)+
        Math.abs(Math.floor(v/g.w)-Math.floor(s.agents[i]/g.w))===1)));
  }
  if(x.appearance!==undefined){
    const a=x.appearance;
    record(a,['pairs','readings'],['derivations']);
    valid(array(a.pairs,t=>pair(t)&&t[0]<t[1]&&site(t[1]))&&a.pairs.length>0&&a.pairs.length<=56);
    valid(new Set(a.pairs.map(canonical)).size===a.pairs.length);
    const marked=new Set(a.pairs.flat());
    if(a.derivations!==undefined){
      valid(array(a.derivations,t=>{
        record(t,['source','target','instrument']);
        return s.agents.includes(t.source)&&!s.agents.includes(t.target)&&
          s.mirrors.includes(t.instrument)&&a.pairs.some(pair=>
            pair.includes(t.source)&&pair.includes(t.target));
      })&&a.derivations.length<=a.pairs.length&&
        new Set(a.derivations.map(canonical)).size===a.derivations.length);
    }
    valid(array(a.readings,t=>{
      record(t,['site','from','active']);
      return marked.has(t.site)&&site(t.from)&&t.site!==t.from&&[t.site,t.from].includes(t.active);
    })&&new Set(a.readings.map(t=>t.site)).size===a.readings.length);
  }
  if(g.interference!==undefined)valid(g.interference===true&&s.threats?.length>0);
  if(g.encountered!==undefined)valid(ids(g.encountered,n));
  record(s,['turn','agents','crates','threats','bridges','mirrors'],['covered']);
  valid(sites(places)&&nat(g.w)&&g.w>0&&n%g.w===0&&ids(g.walls,n)&&ids(g.water,n));
  valid([s.agents,s.crates,s.threats,s.bridges,s.mirrors,s.covered??[]].every(t=>ids(t,n)));
  valid(nat(s.turn)&&s.turn<s.agents.length&&s.agents.length<=8);
  valid(array(marks,t=>{
    record(t,['role','layer','site']);
    return t.layer===null&&site(t.site)&&['agent','cargo'].includes(t.role);
  }));
  valid(array(g.gates,t=>{
    record(t,['i','dir','open','reversed','submerged','layered']);
    return site(t.i)&&nat(t.dir)&&t.dir<=4&&[t.open,t.reversed,t.submerged,t.layered].every(yesNo);
  }));
  valid(array(g.conditions,t=>{
    record(t,['plates','gates','op']);
    return ids(t.plates,n)&&ids(t.gates,n)&&t.gates.every(i=>g.gates.some(u=>u.i===i))&&typeof t.op==='string';
  }));
  if(g.tested!==undefined)valid(ids(g.tested,n)&&g.tested.every(i=>g.gates.some(t=>t.i===i)));
  valid(yesNo(g.simultaneous)&&array(g.disproved,t=>typeof t==='string')&&table(g.reflectors,s.mirrors.length,t=>{
    record(t,['incline'],['directions']);
    return sign(t.incline)&&(t.directions==null||ids(t.directions,5));
  }));
  valid(table(laws,s.agents.length,list=>array(list,t=>{
    record(t,[],['from','to','translation','permute','axial','area','range','chain','diamond','ignore']);
    if(t.from==null)return Object.keys(t).length===0;
    return [t.from,t.to].every(a=>table(a,2,Number.isSafeInteger))&&
      [t.translation,t.permute,t.axial].every(yesNo)&&[t.range,t.area].every(v=>v==null||nat(v));
  })));
}
function mobility(x){
  if(x.pool)return pooled(x);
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
// No diagnosis or operation chosen by a reader is a valid site.
function watched(w,x,point){
  const [l,t,r,b]=w.frame;
  return nat(w.scale)&&(w.mode==='move')===(w.scale>0)&&point(x.location)&&
    l<=x.location[0]&&x.location[0]<=r&&r<x.width&&t<=x.location[1]&&
    x.location[1]<=b&&b<x.height&&x.sites.length===1&&x.sites[0].unique;
}
function response(x){
  record(x,['relation','width','height','sites','observed','previous','vector','location','extent','question','partial'],['witness']);
  valid(nat(x.width)&&nat(x.height)&&yesNo(x.partial)&&x.sites.length>0&&x.sites.length<=8);
  const point=p=>pair(p)&&p[0]<x.width&&p[1]<x.height;
  for(const a of x.sites){
    record(a,['at','center','box','extent','area','unique','equals','peers','prominence']);
    valid(point(a.at)&&point(a.center)&&table(a.box,4,nat)&&pair(a.extent)&&nat(a.area)&&
      yesNo(a.unique)&&nat(a.equals)&&nat(a.peers)&&nat(a.prominence));
    const [l,t,r,b]=a.box;
    valid(l<=a.at[0]&&a.at[0]<=r&&r<x.width&&t<=a.at[1]&&a.at[1]<=b&&b<x.height&&
      a.extent[0]===r-l+1&&a.extent[1]===b-t+1);
  }
  valid((x.previous===null||point(x.previous))&&(x.location===null||point(x.location))&&
    (x.extent===null||pair(x.extent))&&
    (x.vector===null||Array.isArray(x.vector)&&x.vector.length===2&&
      [0,1].includes(x.vector[0])&&sign(x.vector[1])));
  if(x.witness){
    const w=x.witness;
    if(w.mode==='operation'){
      record(w,['mode','addresses','inputs','readouts','states','observations','failures','history','rejected']);
      const binary=v=>v===0||v===1;
      valid(x.sites.length>=2&&x.location===null&&x.extent===null&&x.vector===null&&
        table(w.addresses,x.sites.length,point)&&table(w.inputs,x.sites.length,binary)&&
        array(w.readouts,point)&&w.readouts.length>=2&&w.readouts.length<=8&&
        table(w.states,w.readouts.length,binary)&&nat(w.observations)&&w.observations>=2&&
        nat(w.failures)&&w.failures<=w.observations&&x.question==='reuse-measured-change');
      valid(array(w.rejected,binary)&&w.rejected.length<=2&&table(w.history,w.observations,e=>{
        record(e,['index','input','output','changes','reply']);
        return nat(e.index)&&e.index<w.inputs.length&&table(e.input,w.inputs.length,binary)&&
          table(e.output,w.states.length,binary)&&table(e.reply,w.states.length,binary)&&
          array(e.changes,n=>nat(n)&&n<w.states.length)&&
          canonical(e.changes)===canonical(e.output.flatMap((v,j)=>e.reply[j]!==v?[j]:[]));
      }));
      valid(w.addresses.every(([x0,y0],i)=>{
        const [l,t,r,b]=x.sites[i].box;
        return x0>=l&&x0<=r&&y0>=t&&y0<=b;
      }));
      return;
    }
    record(w,['mode','frame','scale','material','parts','observations','failures','sites'],['continuity','other']);
    if(w.other)valid(w.mode==='move'&&point(w.other));
    if(w.continuity){
      const c=w.continuity;
      record(c,['examples','attempts','substitute']);
      valid(nat(c.examples)&&nat(c.attempts)&&c.examples<=c.attempts&&yesNo(c.substitute));
    }
    valid(['move','touch'].includes(w.mode)&&table(w.frame,4,nat)&&watched(w,x,point)&&
      (w.material===null||nat(w.material))&&nat(w.parts)&&w.parts>0&&
      nat(w.observations)&&w.observations>0&&nat(w.failures)&&array(w.sites,point)&&
      w.sites.length===w.observations+1&&x.question==='reuse-measured-change');
    return;
  }
  valid([null,'stationary','local-rewrite','shift','elsewhere'].includes(x.observed)&&
    ['find-response','check-axis','other-effect','compare-peer','compare-opposite','neutral'].includes(x.question));
}
function registration(x){
  record(x,['relation','readings','requirements','witnesses','maintain'],['variation','visibility']);
  if(x.visibility){
    record(x.visibility,['reveal','lose','common','visible','required','absent']);
    const v=x.visibility;
    valid(nat(v.reveal)&&nat(v.lose)&&nat(v.common)&&yesNo(v.visible)&&
      array(v.required,s=>typeof s==='string')&&array(v.absent,s=>v.required.includes(s)));
  }
  if(x.variation){
    record(x.variation,['observed','preserved','changed']);
    valid(nat(x.variation.observed)&&x.variation.observed>0&&
      nat(x.variation.preserved)&&ids(x.variation.changed,x.readings.length)&&x.variation.changed.length>0);
  }
  valid(array(x.readings,Number.isSafeInteger)&&x.readings.length>0);
  valid(table(x.requirements,x.readings.length,v=>v===null||Number.isSafeInteger(v)));
  valid(sites(x.witnesses)&&yesNo(x.maintain));
}
const checks=Object.freeze({registration,response,contact,exchange,match,reserve,commitment,mobility,constraint,expression});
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
      if(x.pool){
        x.laws=x.laws.map(distinct);
        if(x.appearance)x.appearance.pairs=distinct(x.appearance.pairs);
        continue;
      }
      x.supports=x.supports.map(distinct);
      x.ties=distinct(x.ties.map(t=>({...t,receivers:distinct(t.receivers)})));
    }
    if(x.access)for(const k of ['bans','closed','opened','controls','observed'])x.access[k]=distinct(x.access[k]);
    if(x.association)for(const k of ['members','touched'])x.association[k]=distinct(x.association[k]);
  }
  return immutable(distinct(rows));
}
