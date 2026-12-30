// A visible mark can play several roles. Describe each by its relations,
// then specialize it with the current circumstances. Coordinates and ink
// identities are used to bind a role but never enter the inherited path.
import {applyRoles,hypotheses,anticipate} from './functional-roles.mjs';
import {KnowledgeBranches} from './knowledge-branches.mjs';
import {coherenceLinks} from './coherence-links.mjs';
import {locus,move,at,unit,contains} from './scene.mjs';

const roleOf={
  twin:['pair','C01'],
  enclosure:['container','C19'],
  contrast:['pair','C20'],
  equalCount:['pair','C02'],
  translation:['pair','C01'],
  stationTarget:['condition','C14'],
  stationDisplay:['cause','C11'],
  collectiveContact:['assembly','C07'],
  marginalQuota:['need','C14'],
  jointProgress:['assembly','C07'],
  responseTo:['cause','C11'],
  materialTransfer:['conversion','C04'],
  enablesResponse:['condition','C21']
};
for(const [family,cue] of Object.values(roleOf)){
  if(!coherenceLinks[family].includes(cue))throw Error('Unlicensed semantic cue');
}
const countClass=n=>n<=1?'one':n===2?'pair':'several';
const place=(s,t)=>t.margin===0?'edge':t.container?.bounded?'inside':t.encloses?.length?'around':'open';
const texture=t=>t.rectangular?'solid':t.area*2<=t.a*t.b?'outline':'marked';
const ident=t=>'o'+t.i;
const population=t=>'p'+t.color;
const choose=(xs,t)=>xs.find(x=>x.i!==t.i&&x.bounded&&x.kind===t.kind)??
  xs.find(x=>x.i!==t.i&&x.bounded);
function linked(s,graph,id,source){
  const q=graph.nodes.get(id);
  if(!q)return;
  if(q.type==='component'){
    const t=s.all[Number(id.slice(1))];return t&&t!==source?[t]:[];
  }
  if(q.type==='population')return (s.inks.get(Number(id.slice(1)))??[]).filter(t=>t!==source);
  const b=q.properties?.bounds??q.properties?.box;
  return b?s.objects.filter(t=>t!==source&&contains(b,t.p)):[];
}
function pairs(s,g){
  // A filled population and an equal-sized population with holes may
  // suggest a role correspondence. Equality alone does not assign it.
  const groups=[];
  for(const a of s.inks.values()){
    if(a.length<2||a.length>12||a.some(t=>!t.bounded))continue;
    const closed=a.every(t=>t.rectangular||t.area*4>=t.a*t.b*3&&!t.encloses.length);
    const open=a.every(t=>t.encloses.length||!t.rectangular&&t.area*4<t.a*t.b*3);
    if(closed===open)continue;
    groups.push({a,open});
  }
  for(const source of groups)if(!source.open)for(const target of groups){
    if(!target.open||source.a.length!==target.a.length)continue;
    const a=population(source.a[0]),b=population(target.a[0]);
    if(!g.index.get(a)?.some(t=>t.relation==='equalCount'&&t.object===b))
      g.echo(g.link(a,'equalCount',b),[{size:source.a.length,reading:'filled-and-open'}]);
  }
}
export function recognize(s,graph,previous){
  pairs(s,graph);
  const index=new Map(),marked=new Set();
  for(const m of graph.models){
    if(!Object.hasOwn(roleOf,m.schema))continue;
    for(const [role,id]of Object.entries(m.bindings)){
      const q=graph.nodes.get(id);
      if(!q)continue;
      const box=q.properties?.bounds;
      const keys=box?s.objects.filter(t=>contains(box,t.p)).map(ident):[id];
      for(const k of keys){
        if(!index.has(k))index.set(k,[]);
        index.get(k).push({role,id,m});
        if(k[0]==='o')marked.add(k);
      }
    }
  }
  const body=previous?.actor;
  const active=body&&s.objects.find(t=>t.signature===body.signature);
  return {scene:s,graph,index,marked,active,previous};
}
function contextOf(previous,t){
  if(!previous)return 'initial';
  if(!previous.focus)return previous.positive?'response':'quiet';
  if(previous.focus.signature===t.signature)return previous.positive?'retryChanged':'retryQuiet';
  if(previous.focus.kind===t.kind)return 'peer';
  return previous.focus.shape===t.shape?'similar':'other';
}
function ground(view,t,operation){
  const {scene:s,graph:g,index,previous}=view;
  const roles=[...index.get(ident(t))??[],...index.get(population(t))??[]];
  const matches=[];
  const add=(family,cue,role,relation,expects,rival,peers,missing)=>{
    const other=peers.filter(v=>v?.bounded&&v.i!==t.i);
    const trigger=[family,cue,relation,role,operation];
    const child=[place(s,t),texture(t),countClass(t.copies??1),
      countClass(other.length+1),contextOf(previous,t)];
    // Bind all co-referent roles. The decision may inherit one while
    // another remains unsupported. Sibling evidence never becomes a
    // local observation merely because their appearances were alike.
    const path=trigger.concat(child);
    if(!matches.some(a=>a.path.join('/')===path.join('/')))
      matches.push({path,subject:t,other,expects,rival,missing,frame:g.frame});
  };
  for(const {role,id,m}of roles){
    const [family,cue]=roleOf[m.schema];
    const peers=Object.values(m.bindings).filter(q=>q!==id).flatMap(q=>linked(s,g,q,t));
    // Enclosure by the image background is geometric containment,
    // insufficient evidence for a functional container.
    if(m.schema==='enclosure'&&role==='marker'&&!t.container?.bounded)continue;
    if(m.schema==='twin'&&role!=='member')continue;
    if(m.schema==='contrast'&&role!=='exception')continue;
    add(family,cue,role,m.schema,m.expects,m.alternative,peers,m.missing);
  }
  if(t.copies>2){
    const group=s.kinds.get(t.kind)??[];
    add('assembly','C07','member','cohort','activation','isolated response',group,'another participant');
  }
  if(t.repeats>t.copies){
    const peers=(s.shapes.get(t.shape)??[]).filter(o=>o.color!==t.color);
    add('pair','C20','counterpart','similarity','activation','shape is incidental',peers,'effect comparison');
  }
  if(previous?.functions)applyRoles(previous.functions,t,add);
  if(!matches.length){
    const peer=choose(s.inks.get(t.color)??[],t);
    add('actor','C09','candidate','unassigned','transformation',
      'decorative or not yet accessible',peer?[peer]:[],'response');
  }
  return matches;
}
export function readings(view,command,plan={}){
  const s=view.scene;
  if(command.p){
    const focus=locus(s,command.p);
    return focus?ground(view,focus,'address'):[];
  }
  if(move(command.d)){
    const first=plan.bodies?.[0],t=view.active??first?.t;
    if(!t||!t.bounded)return [];
    const speed=view.previous?.rate||first?.rate||t.scale;
    const window=view.previous?.functions;
    const q=at(t.p,unit[command.d],speed);
    const other=window?.actor?anticipate(s,window,command.d)?.target:locus(s,q);
    const own=ground(view,t,'movement');
    if(other&&other.i!==t.i){
      own.push(...ground(view,other,'contact'));
      if(window?.actor){
        const [family,cue,role,expects,rival]=hypotheses.approached;
        own.push({path:[family,cue,'approached',role,'contact',place(s,other),texture(other),
          countClass(other.copies),countClass(t.copies),contextOf(view.previous,other)],
          subject:other,other:[t],expects,rival,missing:'a verified arrival',frame:view.graph.frame});
      }
    }
    return own;
  }
  if(command.d===5){
    const t=view.active??view.previous?.focus;
    const focus=t&&s.objects.find(v=>v.signature===t.signature);
    return focus?ground(view,focus,'activation'):[];
  }
  return [];
}
export function changed(t,next){
  if(!next||!t)return;
  for(const [u,v]of t.mask){
    const ink=next.rows[t.y+v]?.[t.x+u];
    if(ink==null)return;
    if(ink!==t.color)return true;
  }
  return false;
}
export function measureBasis(claim,n,credit){
  const result={finish:!!credit};
  if(!n||credit)return result;
  const main=changed(claim.subject,n),others=claim.other.map(t=>changed(t,n));
  if(main!=null)result.local=main;
  if(others.length&&others.every(x=>x!=null))result.related=others.some(Boolean);
  return result;
}

// The first five tokens preserve the type of the operation, relationship
// and role. Back-off may change circumstances, never an argument's role.
const length=10;
const allowed=new Set(['local','related','finish','preferred','ending']);
const classes=['initial','response','quiet','retryChanged','retryQuiet','peer','similar','other'];
const types=['address','movement','contact','activation'];
function valid(path){
  if(!Array.isArray(path)||path.length<5||path.length>length)return false;
  const [family,cue,schema,role,action,position,material,size,others,history]=path;
  if(!Object.hasOwn(coherenceLinks,family)||!coherenceLinks[family].includes(cue))return false;
  if(Object.hasOwn(hypotheses,schema)){
    const row=hypotheses[schema];
    if(row[0]!==family||row[1]!==cue||row[2]!==role)return false;
  }else if(!Object.hasOwn(roleOf,schema)&&!['cohort','similarity','unassigned'].includes(schema))return false;
  if(!['member','exception','marker','container','candidate','counterpart','participant',
    'destination','instrument','indicator','traveller','product'].includes(role)||!types.includes(action))return false;
  if(position&&!['edge','inside','open','around'].includes(position))return false;
  if(material&&!['solid','outline','marked'].includes(material))return false;
  for(const k of [size,others])if(k&&!['one','pair','several'].includes(k))return false;
  return (!history||classes.includes(history))&&path.every(t=>typeof t==='string'&&!!t);
}
const empty=()=>({yes:0,no:0});
const total=r=>r.yes+r.no;
export class MeaningTree extends KnowledgeBranches{
  constructor(lessons=[]){
    super();
    if(!Array.isArray(lessons))throw Error('Invalid semantic evidence');
    for(const row of lessons){
      if(!Array.isArray(row)||row.length!==4)throw Error('Unexpected relation payload');
      const [keys,measure,yes,no]=row;
      if(!valid(keys)||!allowed.has(measure)||![yes,no].every(n=>Number.isInteger(n)&&n>=0&&n<=1000)||
        yes+no<2)throw Error('Invalid relation evidence');
      const tip=this.trace(keys,true).at(-1);
      const counts=tip.prior??=new Map();
      if(counts.has(measure))throw Error('Duplicated prior');
      counts.set(measure,{yes,no});
    }
  }
  learn(path,observed){
    if(!valid(path)||path.length!==length)throw Error('Unbound semantic path');
    for(const n of this.trace(path,true).slice(4)){
      const ledger=n.local??=new Map();
      for(const [k,v]of Object.entries(observed)){
        if(!allowed.has(k)||typeof v!=='boolean')continue;
        if(!ledger.has(k))ledger.set(k,empty());
        ledger.get(k)[v?'yes':'no']++;
      }
    }
  }
  expect(path,channel){
    if(!allowed.has(channel))throw Error('Invalid prediction channel');
    const nodes=this.trace(path);
    let fixed,acquired,ancestor;
    for(let j=4;j<nodes.length;j++){
      const n=nodes[j],prior=n.prior?.get(channel),local=n.local?.get(channel);
      if(prior)fixed={...prior,depth:j+1};
      if(local){
        if(acquired&&total(acquired)>total(local))ancestor=acquired;
        acquired={...local,depth:j+1};
      }
    }
    if(!fixed&&!acquired)return;
    // Do not count a child again in its own parent. A contradictory
    // local case at the exact leaf suspends borrowed support there,
    // leaving the evidence available to a different child.
    const base=ancestor&&{yes:ancestor.yes-acquired.yes,no:ancestor.no-acquired.no};
    const borrowed=base&&total(base)?base:undefined;
    const local=acquired??empty(),prior=fixed??empty();
    const depth=Math.max(fixed?.depth??0,acquired?.depth??0);
    const conflict=!!(fixed&&acquired&&acquired.depth===path.length&&
        (local.yes-local.no)*(prior.yes-prior.no)<0);
    const priorMass=conflict?0:Math.min(3,total(prior)),extra=borrowed?Math.min(1,total(borrowed)):0;
    const yes=local.yes+(priorMass?priorMass*prior.yes/total(prior):0)+
      (extra?extra*borrowed.yes/total(borrowed):0);
    const evidence=priorMass+total(local)+extra;
    const probability=(yes+1)/(evidence+2);
    return {channel,depth,probability,evidence,conflict,
      fixed:total(prior),acquired:total(local),inherited:depth<path.length,
      branch:path.slice(0,depth),specific:path.slice(depth)};
  }
}

export {valid as validMeaning};
