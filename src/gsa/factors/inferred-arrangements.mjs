// A contact law has no built-in destination. A competing arrangement
// is a testable explanation for a visible correspondence in the scene.
// Before attempting it, require a complete route under this reading.
import {at,key,move,unit,taxicab} from './scene.mjs';
import {plan} from './arrangements.mjs';
import {locations} from './motion-accounts.mjs';
import {signature} from './marks.mjs';

export const intentionLimits=Object.freeze({programs:8,perPlan:1800,branches:24000,questions:32,mass:10});
const flat=t=>t.fragments.length===1;
const neighbors=(m,t)=>unit.slice(1).map(v=>m.at(at(t.p,v))).filter(Boolean);
const occupy=(m,group)=>locations(m,group)?.map(p=>m.at(p));
const stamp=(rows,ids)=>rows.map(t=>ids.get(key(t.p))).sort((a,b)=>a-b);
const identity=(id,target)=>id+'|'+target.join(',');
const contact=name=>name==='contingent'||name==='chain';
export function admissibleTransfer(a,active){
  return active.some(contact)&&taxicab([0,0],a.h)===1&&taxicab(a.h,a.k)===1&&
    !(a.k[0]===1&&a.k[1]===0)&&a.copies<=intentionLimits.mass;
}

// Distinct marks can nominate the same collection of places. Keep one
// hypothesis per collection. A taught colour never enters this index.
export function destinations(m,actor,carriers,grounds,{unique=false,coexist=false}={}){
  const ids=new Map(m.cells.map((t,i)=>[key(t.p),i]));
  const entries=new Map();
  if(!actor||!carriers?.length||carriers.includes(actor))return [];
  const occupied=new Set([actor,...carriers]);
  const n=carriers.length;
  function add(rows){
    if(rows.length!==n||rows.some(t=>occupied.has(t)||grounds.has(t.code)&&(!coexist||coexist==='marked'&&flat(t))))return;
    const target=stamp(rows,ids),name=target.join(',');
    if(entries.has(name))return;
    const distinct=rows.every(t=>!flat(t));
    const located=rows.filter(t=>neighbors(m,t).some(x=>grounds.has(x.code)||occupied.has(x))).length;
    const embedded=rows.filter(t=>neighbors(m,t).length===4).length;
    const support=rows.filter(t=>t.fragments.some(f=>carriers.some(c=>
      c.fragments.some(g=>f.tone===g.tone||f.form===g.form)))).length;
    const specificity=Number(distinct)+(located+embedded+support)/n;
    entries.set(name,{target,specificity,distinguishing:signature(m,rows)});
  }
  for(const list of m.signs.values())add(list);
  if(unique)return entries.size===1?[...entries.values()]:[];
  for(const rows of m.classes.values())add(rows);
  return [...entries.values()].sort((a,b)=>b.specificity-a.specificity);
}

export function instantiate(m,actor,group,contract,grounds,{explore=false,denied=new Set()}={}){
  const carriers=occupy(m,group);
  if(!actor||!carriers||carriers.includes(actor))return;
  const ids=new Map(m.cells.map((t,i)=>[key(t.p),i]));
  const places=stamp(carriers,ids),positions=new Set([...places,...contract.target]);
  const floors=m.cells.map((t,i)=>t===actor||positions.has(i)||!denied.has(t.code)&&
    (grounds.has(t.code)||explore&&flat(t)));
  return {actor:ids.get(key(actor.p)),places,target:contract.target,ids,floors,m,
    contract:{h:group.h,k:group.k,relay:!!contract.relay}};
}

// Revalidate every proposed displacement on the current markings. A
// new hit advances the plan. A disagreement calls for fresh grounding.
export function compatible(m,actor,s,frame){
  const tiles=occupy(m,s);
  if(!tiles||!actor||m.cells[frame.actor]!==actor||tiles.length!==frame.items.length)return false;
  return frame.items.every(i=>tiles.includes(m.cells[i]));
}

export class ContactIntentions{
  constructor({unique=false,uncritical=false,enabled=true,retain=true,coexist=false}={}){
    this.coexist=coexist;
    this.unique=unique;this.uncritical=uncritical;this.enabled=enabled;this.retain=retain;
    this.contracts=new Map();this.answered=new Set();this.active=undefined;
    this.remaining=intentionLimits.branches;
  }
  register(m,actor,group,grounds){
    if(!this.enabled||!admissibleTransfer(group,['contingent']))return;
    const options=destinations(m,actor,occupy(m,group),grounds,{unique:this.unique,coexist:this.coexist});
    const list=options.slice(0,intentionLimits.programs).map(t=>({
      ...t,id:identity(group.id,t.target),group,relay:group.relay}));
    this.contracts.set(group.id,list);
    return {alternatives:options.length,retained:list.length};
  }
  close(m,actor,plan,credit){
    if(!plan)return;
    const item=plan.route[0],{contract}=plan;
    if(credit)return {confirmed:plan.route.length===1};
    const realized=compatible(m,actor,contract.group,item.edge.state);
    const outcome={realized};
    if(!realized){this.active=undefined;return outcome}
    if(plan.route.length===1){
      this.answered.add(contract.id);
      this.active=undefined;
      outcome.incomplete=true;
    }else if(this.retain)this.active={...plan,route:plan.route.slice(1),continued:true};
    return outcome;
  }
  consider(m,actor,groups,grounds,denied,menu,left,tried){
    if(!this.enabled||!actor||!left)return;
    const meter={unavailable:0,rivals:0,plausible:0,tests:0,expanded:0,cut:0};
    this.meter=meter;
    const options=[];
    for(const {group,active}of groups){
      if(!this.uncritical&&!admissibleTransfer(group,active))continue;
      const contracts=this.contracts.get(group.id);
      if(!contracts?.length)continue;
      const decisive=active.every(contact);
      for(const x of contracts){
        if(this.answered.has(x.id))continue;
        const candidate={...x,relay:x.relay||!this.uncritical&&active.includes('chain')&&!active.includes('contingent'),
          decisive,score:x.specificity+Number(decisive)};
        options.push(candidate);
      }
    }
    meter.rivals=options.length;
    const current=this.active;this.active=undefined;
    if(current&&current.route.length<=left&&options.some(t=>t.id===current.contract.id&&t.relay===current.contract.relay)&&
      menu.includes(current.route[0].command)&&!tried?.has(String(current.route[0].command)))return {...current,meter};
    options.sort((a,b)=>b.score-a.score);
    let winner;
    for(const explore of [false,true]){
      for(const contract of options){
        if(this.remaining<=0||meter.tests>=intentionLimits.programs){meter.cut++;break}
        const model=instantiate(m,actor,contract.group,contract,grounds,{explore,denied});
        if(!model){meter.unavailable++;continue}
        meter.tests++;
        const r=plan(model,menu.filter(move),left,tried,{limit:Math.min(this.remaining,intentionLimits.perPlan)});
        if(!r)continue;
        this.remaining-=r.expanded;
        meter.expanded+=r.expanded;
        if(r.cut)meter.cut++;
        if(!r.path?.length)continue;
        meter.plausible++;
        const cost=r.path.length;
        const score=contract.score-cost/left;
        if(!winner||score>winner.score)winner={contract,score,route:r.path,explore,meter};
      }
      if(winner)break;
    }
    return winner;
  }
}
