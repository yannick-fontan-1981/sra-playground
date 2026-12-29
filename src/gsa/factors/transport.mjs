// Induce displacement orbits from a collection of simultaneous offers.
// The relation has no predefined length, slope or action sequence.
// At first only the displayed offers can be acted upon. Only a subsequent
// observation of loss and arrival can license reuse of the movement law.
import {pursuit,recordVisits} from './passages.mjs';
import {alignments,orbit,sites} from './site-roles.mjs';
import {key,at} from './scene.mjs';
import {departure,continuation,restrict} from './availability.mjs';
import {learnLink,bindings} from './links.mjs';
import {addressed,attribute,proposedOwner,permitContext,recordAccess,noteStep,edgesFor,situation,releaseTests,projection,checkAccess} from './passage-context.mjs';
import {exchanges,install,result,observePartition,selective} from './exchange.mjs';
import {resolveRoutes} from './paired-routes.mjs';
import {deliberate} from './inquiry.mjs';
import {avoidUse} from './exclusions.mjs';
import {assemble,fluents,complete,transition,siteId,quota} from './completion.mjs';

export function mark(x){
  return x.parts.filter(p=>p.color!==x.base).sort((a,b)=>b.size-a.size)[0];
}
// When the carrier covers another form its silhouette can acquire
// extra pixels. A missing pixel is not invented from the prediction.
export function bears(x,form){
  if(!x)return false;
  if(x.parts.some(t=>t.form===form))return true;
  const [size,mask]=form.split('/');
  if(!mask||size!==x.t.a+'x'+x.t.b)return false;
  const pixels=mask.split(';');
  return x.parts.some(q=>{
    if(q.color===x.base||q.size<=pixels.length||q.size>=2*pixels.length)return false;
    const full=new Set(q.form.split('/')[1].split(';'));
    return pixels.every(k=>full.has(k));
  });
}
export const travel=()=>({laws:new Map(),limited:new Map(),relays:new Map(),landmarks:new Map()});
export const chart=()=>({refuted:new Set(),occluded:new Map(),contradictions:new Set(),visits:new Map(),chosen:new Map()});
const tag=(form,shape)=>form+'/'+key(shape);
const choice=(x,y)=>key(x.source)+'>'+key(y.source);
export function possibilities(memory,area,history){
  const candidates=new Map();
  function add(x,list,shape,coverage,known){
    const token=mark(x);
    if(!token||!list.length)return;
    const origin=known??token.form,code=tag(origin,shape);
    const prior=memory.laws.get(code);
    if((prior?.no??0)>(prior?.yes??0))return;
    const supported=prior?.yes>prior?.no;
    const strength=supported?1:coverage*list.length/(list.length+1);
    const id=key(x.p)+'/'+code;
    if(!candidates.has(id)||strength>candidates.get(id).strength)
      candidates.set(id,{area,x,list,shape,coverage,origin,code,supported,strength});
  }
  for(const {x,list,shape,coverage} of alignments(area))add(x,list,shape,coverage);
  for(const belief of memory.laws.values()){
    if(belief.no>=belief.yes)continue;
    const origins=area.cells.filter(t=>bears(t,belief.origin));
    if(origins.length!==1)continue;
    const x=origins[0],moves=orbit(belief.shape).map(d=>area.get(at(x.p,d))).filter(Boolean);
    const highlighted=moves.filter(t=>belief.cues.has(t.base));
    const options=highlighted.length?highlighted:moves.filter(t=>t.contrast);
    if(options.length)add(x,options,belief.shape,options.length/moves.length,belief.origin);
  }
  if(history)for(const a of addressed(area,x=>mark(x)?.form)){
    if(!proposedOwner(history,a))continue;
    const {x,list,origin,shape,coverage}=a,id=key(x.p)+'/'+tag(origin,shape);
    if(!candidates.has(id))add(x,list,shape,coverage,origin);
    const h=candidates.get(id);
    if(h)Object.assign(h,{group:a.group,owners:a.owners});
  }
  const all=[...candidates.values()];
  return all.some(t=>t.supported)?all.filter(t=>t.supported):all;
}
function merit(memory,page,t){
  const fixed=memory.landmarks.get(t.pattern)??0;
  const unique=t.peers.length===1;
  const repeats=page.visits.get(key(t.source))??0;
  return (fixed?1.3:.1)+(unique?.4:0)+.3*t.belief.destination+.1*t.belief.shift-
    .4*Math.log2(1+repeats);
}
export function completionReading(r,n){
  const match=sites(n).map(a=>a.hit(r.landmark.source)).find(y=>y?.pattern===r.landmark.pattern);
  if(match&&r.channel<match.inks.length)return match.inks[r.channel]===r.was;
}
export function requirements(memory,h,page){
  const attachments=[];
  if(h.reading&&h.reading.open.length)for(const landmark of h.reading.targets){
    attachments.push({landmark,sources:h.reading.open,matching:true});
  }
  for(const landmark of h.area.cells){
    const past=memory.landmarks.get(landmark.pattern);
    if(!past||landmark===h.x)continue;
    for(const [channel,hue] of landmark.inks.entries()){
      if(past.inks[channel]===hue||hue===landmark.base)continue;
      const sources=h.area.cells.filter(x=>x!==h.x&&x!==landmark&&
        x.parts.some(p=>p.color===hue&&p.color!==x.base));
      const rule=landmark.pattern+'/'+channel+'/'+hue;
      if(sources.length&&!page?.contradictions.has(rule))
        attachments.push({landmark,hue,sources,channel,was:past.inks[channel],rule});
    }
  }
  return attachments;
}
function construct(memory,page,h,left,settings,unexplained,alternative){
  const {area,x,list,shape}=h;
  const entries=new Set(list),pool=fluents(),laws=new Map();
  const obligations=settings.noJoint?[]:requirements(memory,h,page);
  const batches=[];
  if(page.context)laws.distinguishStart=true;
  for(const {landmark,sources} of obligations){
    if(!page.context)complete(pool,laws,sources.map(siteId),siteId(landmark));
    else{
      const ids=sources.map(siteId),target=siteId(landmark);
      const grant=quota(pool,laws,ids,target,alternative);
      batches.push({...grant,target,ids});
    }
  }
  const exchangesHere=settings.noExchange?[]:
    exchanges(area,new Set(h.list.map(t=>t.base)),page.contradictions).map(r=>selective(r,page.context?.parts));
  let mask=0n;
  for(const change of exchangesHere)mask|=install(pool,laws,change);
  const relays=settings.noRedirect?new Map():bindings(memory.relays,page.occluded,h,laws,page.transit?.operatorVisits?pool:undefined);
  const mode=page.context&&situation(h,exchangesHere);
  const observed=!settings.noRedirect&&edgesFor(page.context,h,mode,laws,relays,mask);
  const recomposed=page.transit?.mount(h,laws,relays,mask,pool);
  const explained=new Set(laws.keys());
  const limits=settings.noDepletion?{flags:0n,selected:[]}:restrict(memory.limited,page,h,pool,laws,unexplained);
  const candidates=h.reading?.targets??area.cells.filter(t=>t!==x&&t.pattern&&!bears(t,h.origin));
  const goals=candidates.map(t=>({t,at:siteId(t),worth:()=>merit(memory,page,t)+Number(obligations.some(r=>r.landmark===t))*.4,charge:(n,r)=>(n+r)/(1+left)}));
  const cells=new Map(area.cells.map(t=>[siteId(t),t]));
  const shifts=h.actions??orbit(shape).map(offset=>({offset}));
  const unexplored=t=>t!==x&&t.pattern&&!memory.limited.has(t.pattern)&&!memory.landmarks.has(t.pattern)&&!explained.has(siteId(t));
  const options=shifts.map(({d,offset})=>({command:{d},edge:s=>{
    const current=cells.get(s.at);
    const t=area.get(at(current.p,offset));
    if(!t||s.initial&&!entries.has(t))return;
    if(page.refuted.has(choice(current,t)))return;
    const prior=observed?.get?.(choice(current,t));
    if(prior?.blocked&&prior.guard(s.flags))return;
    const encounters=new Set([t,settings.noExposure?undefined:relays.get(t)].filter(Boolean));
    let risk=0;
    for(const contact of encounters)
      if(unexplored(contact)&&!candidates.includes(contact))risk+=Math.log2(1+contact.peers.length)*2;
    return {to:siteId(t),t,risk};
  }}));
  const preconditions=new Set(obligations.flatMap(r=>r.sources));
  const subgoals=[...preconditions].map(t=>({t,at:siteId(relays.get(t)??t),require:pool.bit('visited/'+siteId(t)),
    // With no projected solution, a new contact can reveal the missing
    // condition. Do not penalise the experiment for being informative.
    precursor:true,worth:()=>.8,charge:n=>n/(1+left)}));
  const search=assemble({start:siteId(x),flags:limits.flags,options,laws,goals:goals.concat(subgoals),remaining:left});
  if(search.paths.some(r=>!r.goal.precursor))search.paths=search.paths.filter(r=>!r.goal.precursor);
  const makeModel=t=>({
    state:{at:siteId(x),flags:limits.flags,initial:true},
    advance:(s,to)=>{
      const v=cells.get(to);
      if(!v||s.initial&&!entries.has(v))return;
      // A proposed path is a sequence of commands aimed at spatial
      // supports. An unexpected arrival can invalidate the next command.
      if(!options.some(op=>op.edge(s)?.to===to))return;
      return transition(s,{to},laws)?.state;
    },
    visible:s=>s.at,
    complete:s=>s.at===siteId(preconditions.has(t)?(relays.get(t)??t):t)
  });
  const unknown=new Set(area.cells.filter(t=>{
    const form=t===x?(page.standing?.address===key(x.source)&&page.standing.form):t.pattern;
    return form&&!memory.limited.has(form)&&!memory.landmarks.has(form)&&!laws.has(siteId(t));
  }));
  const variation=alternative?.mode??alternative?.op??(unexplained?'depletion':'event');
  return {search,obligations,exchangesHere,relays,limits,unknown,makeModel,options,laws,batches,mode,observed,recomposed,variation};
}
// Translate sites into roles in the current model. Keep the entry and
// the resulting position: a redirection can consume either endpoint.
export function passageTests({initial,options,laws,classes,goal,path,remaining,limit}){
  const successors=function*(s){
    for(const op of options){
      const edge=op.edge(s);
      if(!edge)continue;
      const step=transition(s,edge,laws);
      if(step)yield {command:edge.to,state:step.state,uses:[edge.to]};
    }
  };
  const tests=avoidUse({initial,successors,key:s=>[s.at,String(s.flags),!!s.initial].join('@'),
    accept:goal.holds,occupies:s=>[s.at]},path,classes,{remaining,limit});
  return tests;
}
function exclusions(h,model,best,left){
  const {options,laws,exchangesHere,relays,limits}=model;
  const groups=[],unaccounted=new Map();
  const group=(role,cells)=>{
    const members=[...new Set(cells.map(siteId))];
    if(members.length)groups.push({role,members});
  };
  for(const rule of exchangesHere){
    group('control',rule.control);
    group('currently open',rule.on);
    group('currently closed',rule.off);
  }
  group('redirect',[...relays.keys()]);
  group('consumable',limits.selected);
  const known=new Set(groups.flatMap(t=>t.members));
  for(const t of h.area.cells){
    if(!t.pattern||known.has(siteId(t))||t===best.goal.t||t===h.x)continue;
    if(!unaccounted.has(t.pattern))unaccounted.set(t.pattern,[]);
    unaccounted.get(t.pattern).push(t);
  }
  for(const cells of unaccounted.values())if(cells.length>=2)group('repeated mark',cells);
  const route=best.path.map(t=>t.edge.edge.to);
  const initial={at:siteId(h.x),flags:limits.flags,initial:true};
  const tests=passageTests({initial,options,laws,goal:best.goal,path:route,remaining:left,
    classes:groups,limit:4500});
  const places=new Map(h.area.cells.map(t=>[siteId(t),t.source]));
  // Evidence refers to perceived locations. No component index is a
  // portable name. There is no assumption of a symmetric return link.
  return tests.map(({members,witness,...t})=>{
    const proof={...t,sites:members.map(i=>places.get(i))};
    if(!witness)return proof;
    let state=initial;
    const actions=[];
    for(const to of witness){
      const matches=options.flatMap(op=>{
        const edge=op.edge(state);
        if(edge?.to!==to)return [];
        const step=transition(state,edge,laws);
        return step?[{op,step}]:[];
      });
      if(matches.length!==1)throw Error('Counterexample does not identify a command');
      const [{op,step}]=matches;
      state=step.state;
      actions.push(op.command.d??places.get(to));
    }
    return {...proof,via:actions};
  });
}
function areaAt(h,landing){
  const match=h.area.cells.find(t=>key(t.source)===key(landing));
  if(match)return siteId(match);
}
function roadmap(memory,page,h,left,settings){
  const a=construct(memory,page,h,left,settings),models=[a];
  if(!settings.noDepletion&&!settings.noCaution&&a.unknown.size)
    models.push(construct(memory,page,h,left,settings,a.unknown));
  if(page.context&&a.batches.length&&a.search.expanded<=1200&&!a.search.cut){
    // Test an earlier opening and a non-monotone one on the same search.
    // Use the stricter reading first if the alternatives do not discriminate.
    if(a.batches.some(g=>g.ids.length>1))models.push(construct(memory,page,h,left,settings,null,{op:'some'}));
    models.push(construct(memory,page,h,left,settings,null,{mode:h.group?'present':'toggle'}));
  }
  const paths=[],all=models.flatMap(t=>t.search.paths);
  const search={expanded:models.reduce((n,t)=>n+t.search.expanded,0),cut:models.some(t=>t.search.cut)};
  for(const goal of new Set(all.map(t=>t.goal.t))){
    const candidates=all.filter(t=>t.goal.t===goal);
    const routes=candidates.map(c=>c.path.map(s=>s.edge.edge.to));
    const pick=deliberate(models.map(t=>t.makeModel(goal)),routes,{remaining:left})[0];
    if(!pick)continue;
    const best=candidates[routes.findIndex(r=>JSON.stringify(r)===pick.key)];
    const commands=h.actions&&best.path.map(t=>t.command.d);
    const tested={models:models.length,agreement:pick.success,legal:pick.valid,distinction:pick.info};
    const investigate=settings.exclusions&&!best.goal.precursor?
      ()=>exclusions(h,models.find(m=>m.search.paths.includes(best)),best,left):undefined;
    const chosen=models.find(m=>m.search.paths.includes(best));
    const review=page.context?()=>verifyRoute(h,chosen,best,left):undefined;
    const extrapolation=chosen.recomposed?.size?best.path.flatMap(({edge},index)=>{
      const t=chosen.recomposed.get(edge.edge.t);
      if(!t||areaAt(h,t.landing)!==edge.state.at)return [];
      return [{...t,index}];
    }):undefined;
    const resubmit=raw=>{
      const updated={...best,path:raw};
      return {review:review?()=>verifyRoute(h,chosen,updated,left):undefined,
        investigate:investigate?()=>exclusions(h,chosen,updated,left):undefined};
    };
    paths.push({commands,review,investigate,extrapolation,...page.transit?.paired&&{resubmit,raw:best.path},precursor:best.goal.precursor,steps:best.path.map(c=>c.edge.edge.t),value:best.value-.25*(models.length-pick.success),goal,tested});
  }
  const current={...a,search,paths,models};
  const paired=page.transit?.paired;
  if(paired&&h.reading&&h.supported&&!settings.noRedirect&&a.relays.size&&paths.length&&
    page.transit.rules.size&&!search.cut){
    paired.investigations++;
    const independent=roadmap(memory,page,h,left,{...settings,noRedirect:true});
    current.search.expanded+=independent.search.expanded;
    if(!independent.search.cut)resolveRoutes(h,current,independent,left,paired,settings.passivePairs);
  }
  return current;
}
export function destinations(memory,page,h,left,settings={}){
  const {area,x,list,shape}=h;
  const ordinary=!permitContext(page.context?.qualification,h);
  const active=ordinary?{...page,context:undefined}:page;
  const {paths:proposals,search,obligations,exchangesHere,relays,limits,mode,observed}=roadmap(memory,active,h,left,settings);
  // A discriminating click is still available when there is as yet no
  // plausible destination. Retain an alternative under each origin.
  const explore=!h.supported||!proposals.length;
  for(const t of list)if(explore&&!page.refuted.has(choice(x,t))&&!observed?.get?.(choice(x,t))?.blocked){
    const input=h.actions?.find(o=>area.get(at(x.p,o.offset))===t);
    proposals.push({commands:input&&[input.d],steps:[t],value:0});
  }
  return proposals.map(p=>{
    const t=p.steps[0],visits=page.chosen.get(choice(x,t))??0;
    const owners=h.owners?.get(t);
    const distinguish=owners?.length===1?.15:0;
    const score=distinguish+h.strength+Number(h.supported)*.4+.25*t.belief.point+.15*x.belief.source+
      p.value-.28*Math.log2(1+visits);
    const route=p.commands??p.steps.map(a=>a.source),terminal=p.goal&&p.steps.length===1;
    const redirect=relays.get(t);
    const receipt={...p.comparison&&{comparison:p.comparison},...p.extrapolation?.length&&{extrapolation:p.extrapolation},precursor:p.precursor,via:h.actions?'direction':'point',fragile:limits.selected.map(v=>v.p),redirect:redirect?.source,linked:exchangesHere.map(v=>({active:v.on.length,inactive:v.off.length,controls:v.control.map(u=>u.p)})),
      obligations:obligations.map(g=>({target:g.landmark.p,before:g.was,now:g.hue,related:g.sources.map(s=>s.p)})),site:t.p,belief:t.belief,shape,coverage:h.coverage,alternatives:proposals.length,
      origin:x.source,confirmed:!!h.supported,possible:list.map(z=>z.source),target:p.goal?.source};
    return {command:p.commands?{d:p.commands[0]}:{d:6,p:t.source},tested:p.tested,utility:.35+score,terms:[x.t,(p.goal??t).t],
      relation:p.precursor?'precondition':p.goal?'contact':'responseTo',expanded:search.expanded,cut:search.cut,route,
      field:{area,cell:t,receipt,offer:h,...ordinary&&{ordinary},...active.context&&{mode,review:p.review,recalled:observed?.has?.(choice(x,t))},...p.investigate&&{investigate:p.investigate},corroborated:!!(p.goal&&memory.landmarks.has(p.goal.pattern)),terminal,obligations,exchangesHere,redirect,limits}};
  });
}
export function arrival(field,next){
  const {area,offer:h}=field;
  if(h.reading){
    const t=pursuit(h.reading,next);
    if(t)return h.reading.map.hit(t.p)?.source;
    return;
  }
  const match=continuation(area,next);
  if(!match)return;
  if(h.owners){
    const response=attribute(h,field.cell,match,bears);
    if(response?.kind==='single'&&key(response.owner)===key(h.x.source))return response.arrival;
    return;
  }
  const matches=match.cells.filter(t=>bears(t,h.origin));
  if(matches.length===1)return matches[0].source;
}
function learn(memory,h,cell,success){
  const record=memory.laws.get(h.code)??{origin:h.origin,shape:h.shape,cues:new Set(),yes:0,no:0};
  record[success?'yes':'no']++;
  if(success)record.cues.add(cell.base);
  memory.laws.set(h.code,record);
}
export function revise(memory,page,field,next,credit){
  const {cell,offer:h,terminal}=field;
  const data=page.context,qualify=data?.qualification;
  const pending=field.receipt?.extrapolation?.find(t=>t.index===0);
  const paired=field.receipt?.comparison?.switched&&page.transit?.paired;
  if(credit&&paired)paired.credit++;
  if(field.ordinary)page={...page,context:undefined};
  if(credit){
    page.transit?.record(h,cell,undefined,pending,true);
    if(terminal&&cell.pattern)memory.landmarks.set(cell.pattern,{base:cell.base,inks:cell.inks.slice()});
    return {terminal:!!terminal};
  }
  const actual=arrival(field,next);
  const extrapolation=page.transit?.record(h,cell,actual,pending);
  if(paired){
    if(!actual)paired.unread++;
    else{
      paired.reviewed++;
      paired[key(actual)===key(field.redirect?.source??cell.source)?'matched':'missed']++;
    }
  }
  const response=h.owners&&attribute(h,cell,continuation(h.area,next),bears);
  let early=false,partial=false;
  const mode=field.ordinary?situation(h,field.exchangesHere??[]):field.mode;
  const change=data&&noteStep(data,h,cell,mode,actual);
  const refused=[];
  for(const r of field.obligations??[]){
    if(r.matching||!r.sources.includes(cell))continue;
    const seen=completionReading(r,next);
    if(seen!=null&&seen!==(r.sources.length===1)&&actual&&key(actual)===key(cell.source)){
      if(qualify&&seen&&r.sources.length>1)early=true;
      else page.contradictions.add(r.rule);
      refused.push(r.landmark.p);
    }
  }
  const didArrive=actual&&key(actual)===key(cell.source);
  for(const r of field.exchangesHere??[]){
    if(!r.control.includes(cell))continue;
    if(data&&didArrive){
      const response=observePartition(r.whole??r,next,data.parts);
      if(response){
        if(response.kept.length||response.closed.length)partial=true;
        if(page.context||partial)continue;
      }
    }
    if(result(r,next)===false&&actual&&key(actual)===key(cell.source)){
      page.contradictions.add(r.id);refused.push(cell.p);
    }
  }
  if(qualify)recordAccess(qualify,h,cell,actual,{early,partial});
  const id=choice(h.x,cell);
  page.chosen.set(id,(page.chosen.get(id)??0)+1);
  if(actual){
    if(h.reading)recordVisits(h,cell,field.redirect,actual);
    else if(didArrive||!page.context&&key(actual)===key(h.x.source))learn(memory,h,cell,didArrive);
    if(didArrive)page.visits.set(key(actual),1+(page.visits.get(key(actual))??0));
    else if(!page.context&&key(actual)===key(h.x.source))page.refuted.add(id);
  }
  const support=!h.reading&&departure(memory.limited,page,field,next,actual);
  const relay=learnLink(memory.relays,page.occluded,field,actual,!!page.context);
  return {arrived:didArrive??null,refused,relay,support,...extrapolation&&{extrapolation},...response&&{response},...change&&{version:change.event}};
}

export function verifyRoute(h,model,best,left){
  const {laws,limits,batches}=model;
  const initial={at:siteId(h.x),flags:limits.flags,initial:true};
  const path=best.path.map(p=>p.edge.edge);
  const trace=projection(initial,path,laws);
  const changes=trace.steps.map(s=>({opened:s.changes.gained.length,closed:s.changes.lost.length}));
  const checks=batches.map(({target,bits})=>{
    const counterfactuals=releaseTests(laws,trace.state.flags,target,bits);
    const status=checkAccess(laws,trace.state.flags,target,null,null);
    return {open:status.open,credited:counterfactuals.length,relocked:counterfactuals.filter(t=>!t.open).length};
  });
  return {valid:trace.valid&&trace.cost<=left&&best.goal.holds(trace.state),changes,checks,cost:trace.cost};
}
