// A requested effect binds necessary uses to per-actor availability.
// Only physical operators cross the boundary. All concrete arrangements,
// their precedence constraints and witness actions are built here.
import {step,stamp} from '../atlas/pledges.mjs';
import {exclude} from './service-claims.mjs';
import {service,directService} from './service.mjs';
import {estimate,frontier} from './proximity.mjs';
import {settleSupports,capacity,inaccessible,occupies,satisfied,resources} from './means.mjs';

export function interpret(x,s,cmd){
  if(cmd.d>=1&&cmd.d<=4)return cmd.d;
  if(cmd.d===5&&s.agents.length===2)return -(1-s.turn)-1;
  if(cmd.d!==6)return;
  const matches=s.agents.flatMap((p,i)=>x.places[p].every((a,j)=>a===cmd.p[j])?[i]:[]);
  if(matches.length===1)return -matches[0]-1;
}
function action(x,s,op,menu){
  if(op>0)return menu.includes(op)?{d:op}:undefined;
  if(!menu.includes(6))return menu.includes(5)&&s.agents.length===2?{d:5}:undefined;
  const cmd={d:6,p:x.places[s.agents[-op-1]]};
  if(interpret(x,s,cmd)===op)return cmd;
}
function attempts(cost){
  const stats={expanded:0,transitions:0,constraints:0,resumed:false,searches:[],bindings:[]};
  function fail(why){stats.cut??=why;return false}
  const pay=n=>cost.assess(0,n)||fail('occupancy-allowance');
  const open=sub=>{
    if(!cost.budget.walks||cost.available<=5||!cost.open())return fail('search-allowance');
    cost.budget.walks--;stats.searches.push(sub);
    return true;
  };
  function extend(count){
    if(!cost.budget.search||!pay(count))return fail('development-allowance');
    cost.budget.search--;stats.expanded++;stats.transitions+=count;
    return true;
  }
  return {stats,open,extend,pay};
}
const equal=(s,marks)=>marks.every(t=>occupies(s,t));
function motion(x,s,d,options){
  const a=step(x,s,d,x);
  if(!a||d<0)return a;
  if(options.withoutSupport&&x.owners[a.agents[s.turn]]!==s.turn)return;
  return a;
}
function routes(x,start,layers,goals,world,room,ledger,options,kind){
  if(equal(start,goals))return {state:start,ops:[]};
  if(!room||!ledger.open({kind,layers,goals}))return;
  const guided=options.guided&&layers.length>1;
  const h=guided?estimate(x,goals,ledger):()=>0;
  if(!h)return;
  const todo=frontier(),visited=new Map([[stamp(start),0]]);
  todo.add({state:start},h(start));
  const recover=node=>{
    const ops=[];
    for(let p=node;p.mod!=null;p=p.source)ops.push(p.mod);
    return {state:node.state,ops:ops.reverse()};
  };
  for(let node=todo.remove();node;node=todo.remove()){
    const {state:s,depth=0}=node;
    if(depth>=room||visited.get(stamp(s))<depth)continue;
    const ops=layers.flatMap(i=>i===s.turn?[1,2,3,4]:[-1-i]);
    if(!ledger.extend(ops.length))return;
    for(const op of ops){
      if(!action(x,s,op,world.menu))continue;
      const v=motion(x,s,op,options);
      if(!v)continue;
      const k=stamp(v);
      if(visited.get(k)<=depth+1)continue;
      visited.set(k,depth+1);
      const next={state:v,source:node,mod:op,depth:depth+1};
      if(equal(v,goals))return recover(next);
      todo.add(next,depth+1+2*h(v));
    }
  }
}

function construct(x,goals,world,ledger,options){
  const {state}=x,all=state.agents.map((_,i)=>i);
  if(options.joint)return routes(x,state,all,goals,world,world.remaining,ledger,options,'together');
  const result=inaccessible(x,state,goals,ledger.pay,options);
  if(!result)return;
  const {requirements,absence}=result;
  ledger.stats.needed=requirements;
  if(absence){ledger.stats.absence=absence;return}
  const required=options.noTies?requirements.filter(t=>t.kind!=='linked'):requirements;
  const unfinished=all.filter(i=>!equal(state,goals.filter(t=>t.layer===i)));
  const priority=i=>required.filter(t=>t.layer===i).length;
  const order=unfinished.sort((a,b)=>priority(b)-priority(a)||a-b);
  const done=new Set();
  let s=state,ops=[];
  const realize=(layers,targets,kind)=>{
    const run=routes(x,s,layers,targets,world,world.remaining-ops.length,ledger,options,kind);
    if(!run)return false;
    s=run.state;
    ops.push(...run.ops);
    return true;
  };
  while(order.length){
    const layer=order.shift();
    if(equal(s,goals.filter(t=>t.layer===layer)))continue;
    if(done.has(layer))return;
    const needs=required.filter(t=>t.layer===layer);
    if(needs.length){
      const found=capacity(s,needs,{...options,limit:Math.max(0,world.cost.available-7)});
      if(found.examined&&!world.cost.assess(found.examined,found.examined*needs.length)){
        ledger.stats.cut='binding-allowance';return;
      }
      ledger.stats.bindings.push({layer,...found});
      let realized=false;
      for(const binding of found.bindings){
        const actors=[...new Set(binding.map(t=>t.layer))];
        if(actors.includes(layer))continue;
        if(!realize(actors,binding,'provide'))continue;
        for(const i of actors)if(!order.includes(i))order.push(i);
        realized=true;break;
      }
      if(!realized)return;
    }
    if(!realize([layer],goals.filter(t=>t.layer===layer),'complete'))return;
    done.add(layer);
  }
  return equal(s,goals)?{ops,state:s}:undefined;
}

// A disproved step is a hint about what is missing. The old physical
// prefix no longer has any authority. Bind a new provider via the active
// goals, then recheck all surviving obligations and actor assignments.
function repair(x,goals,world,ledger,options){
  const disputed=world.memo?.disputed;
  if(!disputed||disputed.constraint!=='simultaneous-occupancy')return;
  const {legs,revision}=disputed;
  const start=x.state,actor=start.turn;
  if(!revision.provisional||!legs.length||stamp(revision.actual)!==stamp(start))return;
  const forced=ledger.stats.forced?.filter(t=>t.beneficiary.layer===actor&&
    t.beneficiary.site===revision.site);
  const terms=forced?.length?forced.map(t=>t.holder):
    x.supports[actor].filter(t=>t.layer===revision.to).map(t=>({...t,site:revision.site}));
  if(!terms.length)return;
  const providers=[...new Set(terms.map(t=>t.layer))];
  // With the terminal link removed, try the same repair at the
  // disputed site, ignoring the later claims on its provider. The full
  // physical verification still decides admissibility in both arms.
  const requirements=forced?.length?goals.filter(t=>providers.includes(t.layer)):[terms[0]];
  const plan=routes(x,start,providers,requirements,world,world.remaining-1,ledger,options,'restore-condition');
  if(!plan)return;
  const result=plan.ops.slice();
  let active=plan.state.turn,bound=actor,freed=0;
  for(const op of legs){
    if(op<0){bound=-op-1;continue}
    if(providers.includes(bound)){freed++;continue}
    if(active!==bound){result.push(-1-bound);active=bound}
    result.push(op);
  }
  ledger.stats.repair={site:revision.site,providers,prepared:plan.ops.length,
    discarded:freed,retained:legs.filter(t=>t>0).length-freed};
  return result;
}

// Check the whole projected history under the SAME current laws and
// account for each usage even on a continuation reused after feedback.
function validate(x,ops,requests,world,ledger,options){
  if(!ops?.length||ops.length>world.remaining||!ledger.pay(ops.length*(x.marks.length+1)))return;
  let s=x.state;
  const done=[],steps=[],uses=[],lost=[];
  const holds=new Map(x.ties.map(({site})=>[site,resources(s,site)])),changed=new Map();
  const periods=new Map(),touching=new Map();
  const receivers=new Map(x.ties.map(t=>[t.site,t.receivers]));
  const tracks=options.track&&s.boxes.map(sites=>new Map(sites.map(site=>[site,site])));
  const record=(site,units)=>{
    if(!options.temporal)return;
    if(!periods.has(site)&&!units.length)return;
    if(!periods.has(site))periods.set(site,[]);
    // Role identity is public. Identity of indistinguishable loads
    // within a layer is not. Do not use a slot index as a track ID.
    const xs=units.map(t=>t.role+'/'+t.layer+(t.role==='cargo'&&tracks?'/'+tracks[t.layer].get(site):''));
    const anonymous=!tracks&&units.some(t=>t.role==='cargo'&&s.boxes[t.layer].length>1);
    const committed=receivers.get(site).some(i=>s.agents.includes(i)||s.boxes.some(r=>r.includes(i)));
    if(committed&&!touching.has(site))touching.set(site,periods.get(site).length);
    if(!committed)touching.delete(site);
    periods.get(site).push(anonymous&&options.personal?null:xs);
  };
  if(options.temporal)for(const [site,units]of holds)record(site,units);
  for(const [j,op]of ops.entries()){
    const cmd=action(x,s,op,world.menu);
    if(!cmd)return;
    const next=motion(x,s,op,options);
    if(!next)return;
    const to=next.agents[s.turn];
    if(op>0){
      const used=[];
      function requireAt(to,cargo=false){
        const subject={to,...cargo&&{cargo:true}};
        if(x.owners[to]!==s.turn)used.push({kind:'surface',site:to,...subject});
        for(const t of x.ties)if(t.receivers.includes(to))used.push({kind:'linked',site:t.site,...subject});
      }
      requireAt(to);
      if((options.inclusive||tracks)&&next.boxes!==s.boxes){
        // This primitive moves at most one member of a layer. A
        // directly projected displacement preserves that member's ID
        // across re-sorting. It says nothing about a subsequent episode.
        const row=s.boxes[s.turn],after=next.boxes[s.turn];
        const entered=after.filter(i=>!row.includes(i)),left=row.filter(i=>!after.includes(i));
        if(entered.length!==1||left.length!==1)return;
        if(options.inclusive)requireAt(entered[0],true);
        if(tracks){
          const ids=tracks[s.turn];
          if(!ids.has(left[0]))return;
          ids.set(entered[0],ids.get(left[0]));
          ids.delete(left[0]);
        }
      }
      const release=new Set();
      for(const need of used){
        const available=resources(s,need.site);
        if(!available.length)return;
        let continuation;
        if(options.temporal&&need.kind==='linked'){
          const all=periods.get(need.site);
          if(!all||!ledger.pay(all.length))return;
          const first=options.exposure?touching.get(need.site)??all.length-1:0;
          const samples=all.slice(first);
          const conflict=world.memo.unattended?.get(need.site);
          const term=options.personal?'personal':options.instant||conflict?'point':'continuous';
          const result=options.direct?directService(samples,term):service(samples,term).status;
          continuation={term,result,from:j+1-samples.length,due:j+1,checks:samples.length,
            considered:all.length,exposure:!!options.exposure,...conflict&&{conflict}};
          if(result!=='covered'){
            ledger.stats.deniedService={...continuation,site:need.site};
            return;
          }
          release.add(need.site);
        }
        if(need.kind==='linked'&&changed.has(need.site)){
          const replacement=changed.get(need.site);
          replacement.firstUse??=j+1;
          if(options.staticHolder){
            ledger.stats.deniedHolder={...replacement,use:j+1};
            return;
          }
        }
        uses.push({...need,in:j+1,layer:s.turn,available,...continuation&&{continuation}});
      }
      for(const site of release){periods.delete(site);touching.delete(site)}
      for(const {site}of x.ties){
        const key=resources(next,site);
        const old=holds.get(site);
        if(!key.length)changed.delete(site);
        else if(old.length&&!old.some(a=>key.some(b=>a.role===b.role&&a.layer===b.layer))){
          const substitution={site,in:j+1,from:old,to:key};
          lost.push(substitution);
          changed.set(site,substitution);
        }
        holds.set(site,key);
      }
    }
    steps.push(cmd);s=next;done.push(satisfied(s,x.marks));
    if(options.temporal)for(const [site,units]of holds)record(site,units);
  }
  const final=done.at(-1);
  const verified=requests.filter(t=>t.law.members.every(i=>final.includes(i)));
  if(!verified.length)return;
  ledger.stats.constraints+=ops.length;
  return {scope:verified.map(t=>t.id),steps,legs:ops,done,earliest:1,info:[],
    exposure:uses.length,basis:verified.map(t=>({id:t.id,remaining:t.law.missing,sites:final})),
    witnesses:uses,substitutions:lost,ending:s,sideEffects:[],constraint:'simultaneous-occupancy'};
}
export function assemble(items,context,options={}){
  const {previous,cost}=context,x=items[0].relation;
  if(options.observe)return {offers:[],lack:'measurement-only'};
  const ledger=attempts(cost),result={offers:[],attempts:[ledger.stats]};
  if(options.qualify){
    // Keep the negative witness in the episode, including on resumption.
    // A body resting at a receiver while the switch is free contradicts
    // "mere occupancy always needs contact". This does not establish
    // that every passage is safe. The transition still checks the entry.
    const known=context.memo.unattended??=new Map();
    const disputed=x.ties.flatMap(({site,receivers})=>{
      if(known.has(site)||resources(x.state,site).length)return [];
      const occupied=receivers.filter(r=>resources(x.state,r).length);
      return occupied.length?[{site,occupied}]:[];
    });
    if(disputed.length){
      const test=exclude(['rest-or-entry','entry'],['rest-or-entry'],cost,'service-at-rest');
      if(test?.excluded.includes('rest-or-entry'))for(const t of disputed)
        known.set(t.site,{...t,...test,provisional:true});
    }
    ledger.stats.unattended=[...known.values()];
  }
  let p;
  if(previous?.legs&&previous.steps.length){
    const u=validate(x,previous.legs,items,context,ledger,options);
    if(u&&u.steps.every((t,i)=>JSON.stringify(t)===JSON.stringify(previous.steps[i]))){
      p=u;ledger.stats.resumed=true;
    }
  }
  if(!p){
    // Resolve all shared obligations where possible. A prefix from
    // a different physical law cannot pretend to resolve this request.
    const required=new Set(items.flatMap(t=>t.law.members));
    let goals=x.marks.filter((_,j)=>required.has(j));
    if(options.finalSupport){
      const due=settleSupports(x,goals);
      ledger.stats.forced=due.reasons;
      goals=due.goals;
    }
    if(options.repair){
      const revised=repair(x,goals,context,ledger,options);
      if(revised){
        p=validate(x,revised,items,context,ledger,options);
        if(!p||p.scope.length!==items.length)p=undefined;
        ledger.stats.repair.compatible=!!p;
      }
    }
    let proposal=p?undefined:construct(x,goals,context,ledger,options);
    if(!p&&!proposal&&options.recover&&!options.joint&&!ledger.stats.cut){
      proposal=routes(x,x.state,x.state.agents.map((_,i)=>i),goals,context,context.remaining,ledger,options,'interleaved');
    }
    if(proposal)p=validate(x,proposal.ops,items,context,ledger,options);
  }
  if(p&&cost.open())result.offers.push({...p,revalidated:ledger.stats.resumed});
  return result;
}
