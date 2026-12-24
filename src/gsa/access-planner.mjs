// A geometric hypothesis suggests an actor, a target and a stride. A
// separate experiment asks what would have to change to connect them.
// Premises concern this finite material graph only. Unknown mechanisms
// remain hypotheses until the response to an actual intervention.
import { inferUnseen,reveal,continueBoundary,retainResponse,recognition,widespread,substrate } from './latent-fields.mjs';
import { memorizeLayout,alignLayouts,extrapolate } from './field-analogy.mjs';
import { Gauge,tokenOf } from './gauge.mjs';
import { dirs } from './causal-relations.mjs';

const highest=a=>[...a].sort((x,y)=>y[1]-x[1]);
const plus=(map,key,n=1)=>map.set(key,(map.get(key)??0)+n);
const at=(p,w)=>p.x+p.y*w;
const group=x=>'material/'+x;
const goal='reachable';
const move=(p,d,m)=>p+m.pitch*(dirs[d][0]+dirs[d][1]*m.width);
const near=(p,m)=>[1,2,3,4].flatMap(d=>{
  const q=move(p,d,m);
  return q%m.width-p%m.width===dirs[d][0]*m.pitch&&m.cells.has(q)?[{d,q}]:[];
});
function fieldAt(rows,x,y,n,ink){
  if(n<3)return false;
  // A contrasting inset surrounded by a continuous ground field is a
  // candidate to traverse. The next actual movement tests the premise.
  for(let i=0;i<n;i++)if(rows[y][x+i]!==ink||rows[y+n-1][x+i]!==ink||
    rows[y+i][x]!==ink||rows[y+i][x+n-1]!==ink)return false;
  return true;
}
function bandsAt(rows,x,y,n){
  // A stack of full parallel stripes has an axis of travel. A free mark
  // sharing a pigment need not itself be the occlusion it controls.
  const tile=rows.slice(y,y+n).map(r=>r.slice(x,x+n));
  const uniform=xs=>xs.every(v=>v===xs[0]);
  return tile.every(uniform)?'y':tile[0].every((_,i)=>uniform(tile.map(r=>r[i])))?'x':undefined;
}
function image(b,shape){
  const {actor,target,pitch}=shape;
  const width=b.rows[0].length;
  if(!pitch||actor.w!==actor.h||actor.w>pitch||actor.w!==target.w||actor.h!==target.h)return;
  const sites=new Map(),actors=[];
  const end=at(target,width);
  for(let y=actor.y%pitch;y+actor.h<=b.rows.length;y+=pitch){
    for(let x=actor.x%pitch;x+actor.w<=width;x+=pitch){
      const counts=new Map();
      for(let j=y;j<y+actor.h;j++)for(let i=x;i<x+actor.w;i++)plus(counts,b.rows[j][i]);
      const pos=x+y*width;
      if(counts.get(actor.ink)===actor.size&&pos!==end)actors.push(pos);
      const sorted=highest(counts);
      const mark=sorted.map(([v,n])=>v+'x'+n).join('.');
      const ink=sorted[0][0];
      const inset=counts.size===2&&!counts.has(actor.ink)&&fieldAt(b.rows,x,y,actor.w,ink);
      const bands=counts.size>1&&bandsAt(b.rows,x,y,actor.w);
      sites.set(pos,{mark,counts,plain:counts.size===1,ink,inset,bands});
    }
  }
  if(actors.length!==1||sites.get(end)?.counts.get(target.ink)!==target.size)return;
  const current=actors[0];
  const m={cells:sites,width,current,end,pitch};
  const neighbors=new Map(),surroundings=near(current,m).map(({q})=>sites.get(q));
  for(const t of surroundings)if(t.plain)plus(neighbors,t.ink);
  // Adjacent partitions and walking surfaces can tie. A ground field
  // is also expected to continue under several neighbouring marks.
  const leaders=highest(neighbors);
  const max=leaders[0]?.[1];
  const plausible=leaders.filter(([,n])=>n===max).map(([v])=>[v,
    surroundings.filter(t=>!t.plain&&!t.bands&&t.counts.has(v)).length]);
  const scored=highest(plausible);
  const ground=scored.length>1&&scored[0][1]===scored[1][1]?undefined:scored[0]?.[0];
  const backing=highest(sites.get(end).counts).find(([k])=>k!==target.ink)?.[0];
  return {...m,ground,backing};
}

const crosses=(m,path,pins)=>{
  let p=m.current;
  for(const d of path){
    p=move(p,d,m);
    if(pins.includes(p))return true;
  }
  return false;
};
function search(m,walk,bans,stop=m.end){
  const queue=new Map([[m.current,[]]]);
  for(const [p,path]of queue){
    if(p===stop)return path;
    for(const {q,d}of near(p,m)){
      if(queue.has(q)||bans.has(p+'/'+d))continue;
      const t=m.cells.get(q);
      if(q===stop||(t.plain||m.inset&&t.inset)&&walk.has(t.ink))queue.set(q,[...path,d]);
    }
  }
}

// A possible corridor is a sufficient conditional, not a recorded event.
// Ask the catalogue to find subset-minimal explanations of the goal.
export function requiredChanges(run,causes,corridors){
  if(!causes.length||causes.length>3||!corridors.length)return [];
  const variables=[...causes,goal];
  const base=corridors.map(items=>[...items.map(k=>[k,0]),[goal,1]]);
  const answer=run.ask('L03',{'logique-gi01.abduce.record1':{
    variables,base,observations:[[[goal,1]]],candidates:causes.map(k=>[k,1]),
  }});
  if(answer.status!=='complete')return [];
  const choices=answer.proof('In');
  return answer.proof('Explanation').map(([id])=>
    choices.filter(([k])=>k===id).map(([,i])=>causes[+i]));
}
export function anticipateChange(run,causes,needs,signal){
  const activation='contact';
  const rules=[...signal.map(t=>[t,[activation]]),...needs.map(n=>[goal,n])];
  const consequence=run.ask('J08',{'domaines-gi02.cascade.record1':{
    atoms:[activation,...causes,goal],before:[],add:[activation],remove:[],rules,closed:true,
  }});
  return consequence('After').map(([x])=>x);
}

function alternatives(m,walk,bans){
  const colors=new Map();
  for(const c of m.cells.values())if(c.plain&&!walk.has(c.ink))plus(colors,c.ink);
  if(!colors.size||colors.size>3)return;
  const pigments=[...colors.keys()];
  const routes=[];
  for(let i=1;i<2**pigments.length;i++){
    const add=pigments.filter((_,k)=>i&(1<<k));
    const path=search(m,new Set([...walk,...add]),bans);
    if(path)routes.push({add,path});
  }
  return {pigments,routes};
}
// Estimate the cost of touching the remaining mechanisms even if their
// outcome were the most favourable one. The last command of each contact
// may leave the actor on its approach square. Prefer the nearer contact
// and recompute from public observations after each command.
function forecastContacts(m,walk,bans,origin,probes){
  let current=origin,cost=0;
  const pending=new Set(probes),sequence=[];
  while(pending.size){
    const offers=[];
    for(const point of pending){
      const path=search({...m,current},walk,bans,point);
      if(path?.length)offers.push({point,path});
    }
    const selected=offers.sort((a,b)=>a.path.length-b.path.length)[0];
    if(!selected)return;
    const {point,path}=selected;
    current=path.slice(0,-1).reduce((p,d)=>move(p,d,m),current);
    pending.delete(point);
    sequence.push({point,path});
    cost+=path.length;
  }
  const last=search({...m,current},walk,bans);
  if(!last)return;
  return {cost:cost+last.length,sequence,last};
}
function observeEffect(before,after){
  const differences=new Map();
  for(const [p,x]of before.cells){
    const y=after.cells.get(p);
    if(p===before.current||p===after.current||!x.plain||!y?.plain||x.ink===y.ink)continue;
    plus(differences,x.ink);
  }
  return [...differences].filter(([,count])=>count>1);
}

// The solid region may have one local exception that would suffice
// to connect two components. Only that exception's distinctive features
// suggest an indirect intervention on the obstructing material.
function indirectProbe(m,walk,bans,options,causes){
  const offers=[];
  for(const [site,t]of m.cells){
    if(!t.bands||site===m.current||site===m.end)continue;
    const inks=[...t.counts.keys()].filter(k=>!walk.has(k));
    const signal=inks.map(group).filter(k=>causes.includes(k));
    if(!signal.length||signal.length===inks.length)continue;
    const open=new Map(m.cells);
    open.set(site,{plain:true,ink:walk.values().next().value});
    const path=search({...m,cells:open},walk,bans);
    if(!path||!crosses(m,path,[site]))continue;
    for(const emblem of inks.filter(v=>!causes.includes(group(v)))){
      const candidates=options.filter(q=>q.pos!==site&&m.cells.get(q.pos).counts.has(emblem));
      if(candidates.length!==1)continue;
      const [choice]=candidates;
      offers.push({...choice,signal,indirect:{site,emblem,path,signal}});
    }
  }
  if(!offers.length||new Set(offers.map(t=>t.pos)).size!==1)return;
  return offers[0];
}

// A failed contact is evidence about a specific state. A different
// intervention that removed the expected material while leaving a
// visible obstruction makes revisiting that contact informative. Reject
// withdrawn evidence and repeated trials under the same conditions.
function revisit(m,walk,bans,options,quiet,altered,remaining,knowledge,left,cells){
  if(!altered)return;
  const offers=[];
  for(const proposal of options){
    const prior=quiet.get(proposal.pos);
    if(!prior||!prior.enabled||prior.enabled!==altered.ref)continue;
    if(cells.get(proposal.pos)?.counts.get(prior.ink)!==prior.count)continue;
    if(!knowledge.explain(prior.claim).contradicting.proofs.some(p=>p.valid&&p.source.ref===prior.ref))continue;
    const approach=proposal.approach;
    const at=approach.slice(0,-1).reduce((p,d)=>move(p,d,m),m.current);
    const rest=search({...m,current:at},walk,bans);
    if(!rest||approach.length+rest.length>left)continue;
    const context={negative:prior.ref,claim:prior.claim,intervention:altered.ref,control:altered.control,
      removed:prior.signal,remaining,rest};
    offers.push({...proposal,signal:remaining.map(group),context});
  }
  return offers.sort((a,b)=>a.approach.length+a.context.rest.length-b.approach.length-b.context.rest.length)[0];
}

export class AccessPlanner {
  constructor(world){
    this.world=world;
    this.options=world.options.access;
    this.boundary();
  }
  boundary(){
    this.shape=undefined;
    this.blocked=new Set();
    this.pressed=new Set();
    this.walk=new Set();
    this.pending=undefined;
    this.proofs=[];
    this.corridors=new Map();
    this.follow=false;
    this.contour=undefined;this.openings=new Set();
    this.analogy=undefined;this.rejected=new Set();
    this.consequences=new Map();
    this.contacts=new Map();
    this.quiet=new Map();
    this.altered=undefined;
    if(this.options.reserve)this.gauge=new Gauge(this.world);
  }
  propose(b,run,reference){
    this.pending=undefined;
    if(!this.shape&&reference?.pitch)this.shape=reference;
    const assumption=this.shape;
    if(!assumption||![1,2,3,4].every(d=>b.o.available_action_refs.includes('ACTION'+d)))return;
    const state=image(b,assumption);
    if(!state)return;
    state.inset=this.options.inset;
    const {current,end,cells}=state;
    if(!this.walk.size){
      if(state.ground===undefined||state.backing===undefined)return;
      this.walk.add(state.ground);
      this.walk.add(state.backing);
    }
    const walk=this.walk;
    // A change in a region's texture is compatible with an occlusion.
    // Prefer a localized gap that could already connect the two floors.
    if(this.options.layout&&this.contour&&this.openings.size===1&&!this.analogy){
      const [origin]=this.openings;
      const estimate=alignLayouts(this.world,state,origin,walk);
      if(estimate&&!this.rejected.has(origin)){
        const cells=extrapolate(state,this.contour.cells,estimate);
        if(search({...state,cells},walk,this.blocked)){
          this.analogy={estimate,old:this.contour};
          this.contour={cells};
          this.openings.add(estimate.remote);
        }
      }
    }
    let geometry=this.contour?{...state,cells:this.contour.cells}:state;
    let path=search(geometry,walk,this.blocked);
    if(!path&&this.analogy){
      this.rejected.add(this.analogy.estimate.origin);
      this.contour=this.analogy.old;
      this.openings.delete(this.analogy.estimate.remote);
      this.analogy=undefined;
      geometry={...state,cells:this.contour.cells};
      path=search(geometry,walk,this.blocked);
    }
    let walls;
    if(this.options.enclosure&&path&&this.openings.size>1){
      const hypothesis=continueBoundary(geometry,this.openings,walk);
      if(hypothesis){
        const candidate=search(hypothesis,walk,this.blocked);
        if(candidate){
          walls=hypothesis.fence;
          geometry=hypothesis;
          path=candidate;
        }
      }
    }
    let explanation=[],options=[],choice;
    // If only part of a localized obstacle disappeared, the remaining
    // constituents could still be jointly necessary. A repeated failure
    // at that same site is not evidence against walking everywhere.
    const trail=path?.reduce((ps,d)=>[...ps,move(ps.at(-1),d,state)],[current]);
    const openings=this.options.completion?[...this.openings]:[];
    const gates=(trail?.slice(1)??[]).filter(p=>openings.includes(p)&&!cells.get(p).plain);
    const gaps=gates.slice(0,1);
    const remaining=[...new Set(gaps.flatMap(p=>[...cells.get(p).counts.keys()]
      .filter(c=>!walk.has(c)&&c!==assumption.actor.ink)))];
    const direct=path;
    if(this.options.recall&&!this.follow&&path){
      for(const recall of recognition(this.world,state,walk,this.pressed)){
        const approach=search(geometry,walk,this.blocked,recall.pos);
        const {yes,no}=this.world.knowledge.status(recall.id);
        if(approach?.length&&approach.length+path.length<=b.left)options.push({
          pos:recall.pos,approach,signal:[group(recall.field)],recall,confidence:yes/(yes+no+1)});
      }
      options.sort((a,b)=>a.approach.length-b.approach.length);
      choice=options[0];
    }
    if(choice)path=choice.approach;
    else if(path&&!remaining.length){
      if(!this.follow)return;
    }else{
      const potential=remaining.length?{pigments:remaining,routes:[{add:remaining,path}]}:
        alternatives(geometry,walk,this.blocked);
      if(!potential?.routes.length)return;
      const {pigments,routes}=potential;
      const causes=pigments.map(group);
      const families=routes.map(r=>r.add.map(group));
      const key=JSON.stringify([causes,families]);
      if(this.options.abduction){
        if(!this.corridors.has(key))this.corridors.set(key,requiredChanges(run,causes,families));
        explanation=this.corridors.get(key);
      }
      for(const [pos,t]of cells){
        if(pos===current||pos===end||t.plain||openings.includes(pos)||state.inset&&t.inset||t.bands)continue;
        const retry=this.options.retest&&remaining.length&&this.quiet.get(pos)?.enabled;
        if(!retry&&this.pressed.has(pos)&&(!remaining.length||this.contacts.get(pos)===t.mark))continue;
        const approach=search(geometry,walk,this.blocked,pos);
        if(!approach?.length||approach.length>=b.left)continue;
        if(gaps.length&&crosses(geometry,approach,gates))continue;
        const signal=pigments.filter(v=>t.counts.has(v)).map(group);
        // A withdrawal cannot silently disable the other method. In
        // isolation, propagation has the original sufficient conditions
        // and abduction can vote for relevance without a cascade.
        const rules=this.options.abduction?explanation:families;
        const query=JSON.stringify([causes,rules,signal]);
        if(this.options.propagation&&signal.length&&!this.consequences.has(query))
          this.consequences.set(query,anticipateChange(run,causes,rules,signal));
        const after=this.consequences.get(query)??[];
        const ready=after.includes(goal);
        const mentioned=this.options.propagation?after:signal;
        const reduction=this.options.abduction?Math.max(0,...explanation.map(xs=>
          xs.filter(x=>mentioned.includes(x)).length/xs.length)):0;
        const price=approach.length+Math.min(...routes.map(r=>r.path.length));
        if(retry&&this.contacts.get(pos)===t.mark){
          // An unchanged control is considered only in the conditional
          // experiment below, never as a fresh direct match.
          options.push({pos,signal:[],after:[],ready:false,reduction:0,price,approach,held:true});
        }else options.push({pos,signal,after,ready,reduction,price,approach});
      }
      options.sort((x,y)=>Number(y.ready)-Number(x.ready)||y.reduction-x.reduction||
        x.price-y.price||x.approach.length-y.approach.length);
      choice=options.find(q=>!q.held);
      if(remaining.length&&choice&&!choice.signal.length)choice=undefined;
      if(this.options.indirect&&!remaining.length&&choice&&!choice.signal.length){
        choice=indirectProbe(geometry,walk,this.blocked,options,causes)??choice;
      }
      if(this.options.retest&&remaining.length&&!choice){
        choice=revisit(geometry,walk,this.blocked,options,this.quiet,this.altered,
          remaining,this.world.knowledge,b.left,cells);
      }
      if(this.options.fields&&choice&&!choice.context&&gaps.length){
        const paths=new Map(options.map(t=>[t.pos,t.approach]));
        const survey=inferUnseen(state,walk,this.pressed,gaps,remaining,paths);
        if(survey){
          const found=options.find(t=>t.pos===survey.pos);
          const through=search({...geometry,current:found.pos},walk,this.blocked,choice.pos);
          if(through&&found.approach.length+through.length+direct.length<=b.left){
            choice={...found,survey,signal:[group(survey.field)]};
          }
        }
      }
      path=choice?.approach??direct;
      if(!path)return;
    }
    let supply;
    if(this.gauge&&path.length&&this.contour){
      const forecasts=[];
      const resume=(origin,steps)=>{
        if(!choice)return steps.length;
        const at=steps.slice(0,-1).reduce((p,d)=>move(p,d,state),origin);
        if(this.options.horizon&&choice.survey){
          const route=forecastContacts(geometry,walk,this.blocked,at,choice.survey.controls);
          if(route){
            forecasts.push({at,origin,steps,route});
            return steps.length+route.cost;
          }
        }
        const rest=search({...geometry,current:at},walk,this.blocked);
        return rest?steps.length+rest.length:Infinity;
      };
      const required=resume(current,path);
      const candidates=[];
      for(const [pos,t]of cells){
        const reading=this.gauge.read(tokenOf(t));
        if(!reading||reading.now>=required||!walk.has(t.ink))continue;
        const forecast=forecasts.find(t=>t.origin===current);
        // When the next contact route already traverses the replenishing
        // site in time, a separate round trip only spends the resource.
        const section=forecast?.route.sequence[0];
        if(section&&crosses({...geometry,current:forecast.at},
          section.path.slice(0,Math.max(0,reading.now-path.length-1)),[pos]))continue;
        const approach=search(geometry,walk,this.blocked,pos);
        if(!approach?.length||approach.length>=reading.now||crosses(geometry,approach,gates))continue;
        const continuation=search({...geometry,current:pos},walk,this.blocked,choice?.pos??end);
        if(!continuation?.length)continue;
        const cost=approach.length+resume(pos,continuation);
        if(cost>b.left||cost>=reading.now+reading.gain&&
          !(this.options.horizon&&cost-required<reading.gain))continue;
        candidates.push({pos,reading,required,cost,approach,continuation,then:choice?.pos??end});
      }
      candidates.sort((a,b)=>a.cost-b.cost||a.approach.length-b.approach.length);
      supply=candidates[0];
      if(supply){
        if(forecasts.length)supply.forecasts=forecasts;
        path=supply.approach;
        choice=undefined;
      }
    }
    if(!path.length||path.length>b.left)return;
    const movement=path[0];
    const direction=assumption.sign?.[movement<3?'y':'x']===-1?[0,2,1,4,3][movement]:movement;
    const adjacent=move(current,movement,state);
    const contact=choice?.pos===adjacent;
    const inference={method:'conditional-access',origin:current,target:end,explanation,options,path,
      selected:choice?.pos,complete:!choice&&!supply,contact,evidence:this.proofs.slice(),
      ...(supply?{supply}:{}),...(this.analogy?{aligned:this.analogy.estimate}:{}),
      ...(this.contour?{openings:[...this.openings],remaining}:{}),
      ...(choice?.recall?{recall:choice.recall}:{}),
      ...(choice?.context?{context:choice.context}:{}),...(choice?.indirect?{indirect:choice.indirect}:{}),
      ...(choice?.survey?{survey:choice.survey}:{}),...(walls?{walls}:{})};
    this.pending={state,inference,direction,adjacent,choice};
    const test=after=>{
      const next=image(after,assumption);
      if(!next)return;
      if(!contact)return next.current===adjacent;
      const changed=observeEffect(state,next);
      if(choice.recall)return widespread(state,next,choice.recall.field);
      if(choice.survey)return reveal(new Map(),new Set(),state,next,choice.survey,walk)!==undefined;
      if(!choice.signal.length)return changed.length>0;
      if(this.options.completion)for(const p of this.openings){
        const prev=state.cells.get(p),seen=next.cells.get(p);
        if(prev&&seen&&[...prev.counts].some(([ink,n])=>choice.signal.includes(group(ink))&&
          (seen.counts.get(ink)??0)<n))return true;
      }
      return changed.some(([k])=>choice.signal.includes(group(k)));
    };
    // The source and this proposal share their evidence for the geometry.
    // Only a material inference or a previous test adds support.
    return {rule:supply?'recover-supply':choice?'test-access':'use-access',condition:current+'/'+direction+'/'+this.proofs.length,
      support:assumption.support+Number(!!choice?.ready)+(choice?.confidence??0)+Math.min(2,this.proofs.length),
      cost:path.length,command:{action_ref:'ACTION'+direction,data:{}},operations:[],
      induction:{intent:{inference}},test};
  }
  observe({before,after,trial,credit}){
    const pending=this.pending;
    this.pending=undefined;
    if(!pending)return;
    const {direction,choice,state,adjacent,inference}=pending;
    if(trial.action.action_ref!=='ACTION'+direction)return;
    const source=before.o.observation_ref,ref=after.o.observation_ref;
    const {knowledge:k,scope}=this.world;
    if(credit)return {credit:true,anticipated:!choice&&adjacent===state.end};
    const next=image(after,this.shape);
    if(!next)return {lost:true};
    const indicators=this.gauge?.update(before,after,state,next);
    const gauge=indicators?.length?{indicators}:{};
    const effects=observeEffect(state,next);
    if(inference.contact){
      this.pressed.add(choice.pos);
      this.contacts.set(choice.pos,next.cells.get(choice.pos).mark);
      if(this.options.completion)for(const p of this.openings){
        const a=state.cells.get(p),b=next.cells.get(p);
        if(!a||!b||a.mark===b.mark)continue;
        for(const [ink,n]of a.counts){
          if(this.walk.has(ink)||(b.counts.get(ink)??0)>=n||effects.some(([v])=>v===ink))continue;
          effects.push([ink,1]);
        }
      }
      const discovery=choice.survey&&this.contour?
        reveal(this.contour.cells,this.openings,state,next,choice.survey,this.walk):undefined;
      const layout=this.options.layout&&discovery&&memorizeLayout(this.world,state,next,
        choice.survey,discovery,inference.openings??[],source,ref);
      const claims=[],recalled=[];
      if(this.options.recall){
        const emblem=state.cells.get(choice.pos);
        for(const k of emblem.counts.keys()){
          if(this.walk.has(k)||!choice.signal.includes(group(k)))continue;
          const change=widespread(state,next,k);
          if(change||choice.recall)recalled.push(retainResponse(this.world,emblem,k,source,ref,change));
        }
      }
      for(const signal of choice.signal){
        const id=k.expect({scope,subject:'at/'+choice.pos,relation:'affects-material',object:signal,
          when:{origin:state.current,direction,...(choice.context?{after:choice.context.intervention}:{}),
            ...(choice.indirect?{feature:choice.indirect.emblem,site:choice.indirect.site}:{})},alternative:'local appearance only or a different remote effect'});
        const matched=choice.recall?widespread(state,next,choice.recall.field):
          choice.survey?!!discovery:effects.some(([v])=>group(v)===signal);
        k.justify(id,matched,{kind:'response-outside-contact',ref,source});
        claims.push({id,matched});
      }
      if(choice.recall){
        if(claims.some(c=>c.matched)){
          this.walk.clear();
          const material=choice.recall.field;
          const floor=substrate(state,next,material);
          if(floor!==undefined){
            this.walk.add(floor);
            this.walk.add(next.backing);
            // An information-seeking contact has made a barrier
            // visible. Its inverse is now a testable intervention.
            const visible=choice.recall.distant.some(p=>next.cells.get(p)?.counts.has(material));
            if(visible)this.pressed.delete(choice.pos);
          }
          this.proofs.push(ref);
          this.blocked.clear();
        }
        return {contact:choice.pos,effects,claims,...gauge,recalled,origin:choice.recall.id};
      }
      if(this.options.retest){
        this.quiet.delete(choice.pos);
        if(effects.length){
          this.altered={control:choice.pos,ref};
          for(const prior of this.quiet.values()){
            if(effects.some(([v])=>group(v)===prior.signal))prior.enabled=ref;
          }
        }else if(!discovery&&!choice.context&&!choice.survey&&next.current===state.current){
          const negative=claims.find(t=>!t.matched);
          if(negative){
            const signal=k.meaning(negative.id).object;
            const emblem=state.cells.get(choice.pos).counts;
            const ink=choice.indirect?.emblem??[...emblem.keys()].find(v=>group(v)===signal);
            // Preserve an identifying attribute as well as the location.
            // The surrounding ground may change during the intervention.
            if(ink!==undefined)this.quiet.set(choice.pos,{ref,claim:negative.id,
              signal,ink,count:emblem.get(ink)});
          }
        }
      }
      if(effects.length||discovery){
        this.proofs.push(ref);this.follow=true;this.blocked.clear();
        if(this.options.remember){
          const assumed=new Map();
          const prior=this.contour?.cells??state.cells;
          const material=new Set(effects.map(([v])=>v));
          const unchanged=new Map(prior);
          unchanged.set(state.current,{plain:true,ink:next.backing});
          const source={...next,cells:unchanged,inset:this.options.inset};
          const accessible=search(source,this.walk,this.blocked);
          if(!accessible)for(const [p,old]of prior){
            const t=next.cells.get(p);
            if(old.plain||old.mark===t.mark||p===state.current||p===next.current||
               p===state.end||p===choice.pos||!t)continue;
            const changed=[...old.counts].some(([k,n])=>material.has(k)&&n>(t.counts.get(k)??0));
            if(!changed)continue;
            const exposed={...t,plain:true,ink:next.backing};
            const copy=new Map(unchanged);
            copy.set(p,exposed);
            const candidate=search({...source,cells:copy},this.walk,this.blocked);
            if(candidate)assumed.set(p,exposed);
          }
          if(assumed.size){
            const retained=new Map(prior);
            retained.set(state.current,{plain:true,ink:next.backing});
            for(const [p,d]of assumed)retained.set(p,d);
            this.contour={cells:retained};
            this.openings=new Set(assumed.keys());
          }
        }
      }
      return {contact:choice.pos,effects,claims,...gauge,...(layout?{layout}:{}),...(recalled.length?{recalled}:{}),
        ...(discovery?{discovery}:{})};
    }
    const stopped=next.current===state.current;
    if(stopped){
      this.blocked.add(state.current+'/'+inference.path[0]);
      if(this.openings.has(adjacent)){
        this.contour=undefined;
        this.analogy=undefined;
        this.openings.clear();
      }
    }
    return {expected:adjacent,actual:next.current,stopped,...gauge};
  }
}
