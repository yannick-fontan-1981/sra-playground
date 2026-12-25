// Induce displacement orbits from a collection of simultaneous offers.
// The relation has no predefined length, slope or action sequence.
// At first only the displayed offers can be acted upon. Only a subsequent
// observation of loss and arrival can license reuse of the movement law.
import {alignments,orbit,sites} from './site-roles.mjs';
import {key,at} from './scene.mjs';
import {assemble,fluents,complete} from './completion.mjs';

export function mark(x){
  return x.parts.filter(p=>p.color!==x.base).sort((a,b)=>b.size-a.size)[0];
}
export const bears=(x,form)=>x?.parts.some(t=>t.form===form);
export const travel=()=>({laws:new Map(),landmarks:new Map()});
export const chart=()=>({refuted:new Set(),contradictions:new Set(),visits:new Map(),chosen:new Map()});
const tag=(form,shape)=>form+'/'+key(shape);
const choice=(x,y)=>key(x.source)+'>'+key(y.source);
const related=(a,b)=>a.space.step.join()===b.space.step.join()&&a.space.size.join()===b.space.size.join();
export function possibilities(memory,area){
  const candidates=new Map();
  function add(x,list,shape,coverage){
    const token=mark(x);
    if(!token||!list.length)return;
    const origin=token.form,code=tag(origin,shape);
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
    if(options.length)add(x,options,belief.shape,options.length/moves.length);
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
function roadmap(memory,page,h,left,settings){
  const {area,x,list,shape}=h;
  const entries=new Set(list),pool=fluents(),laws=new Map();
  const obligations=settings.noJoint?[]:requirements(memory,h,page);
  for(const {landmark,sources} of obligations)
    complete(pool,laws,sources.map(t=>t.t.i),landmark.t.i);
  const candidates=area.cells.filter(t=>t!==x&&t.pattern&&!bears(t,h.origin));
  const goals=candidates.map(t=>({t,at:t.t.i,worth:()=>merit(memory,page,t),charge:(n,r)=>n/(1+left)+r}));
  const cells=new Map(area.cells.map(t=>[t.t.i,t]));
  const options=orbit(shape).map(d=>({command:{d},edge:s=>{
    const current=cells.get(s.at);
    const t=area.get(at(current.p,d));
    if(!t||s.initial&&!entries.has(t))return;
    if(s.initial&&page.refuted.has(choice(x,t)))return;
    return {to:t.t.i,t};
  }}));
  const search=assemble({start:x.t.i,options,laws,goals,remaining:left});
  const paths=search.paths.map(path=>({steps:path.path.map(c=>c.edge.edge.t),value:path.value,goal:path.goal.t}));
  return {paths,search,obligations};
}
export function destinations(memory,page,h,left,settings={}){
  const {area,x,list,shape}=h;
  const {paths:proposals,search,obligations}=roadmap(memory,page,h,left,settings);
  // A discriminating click is still available when there is as yet no
  // plausible destination. Retain an alternative under each origin.
  for(const t of list)if(!page.refuted.has(choice(x,t)))proposals.push({steps:[t],value:0});
  return proposals.map(p=>{
    const t=p.steps[0],visits=page.chosen.get(choice(x,t))??0;
    const score=h.strength+Number(h.supported)*.4+.25*t.belief.point+.15*x.belief.source+
      p.value-.28*Math.log2(1+visits);
    const route=p.steps.map(a=>a.source),terminal=p.goal&&p.steps.length===1;
    const receipt={obligations:obligations.map(g=>({target:g.landmark.p,before:g.was,now:g.hue,related:g.sources.map(s=>s.p)})),site:t.p,belief:t.belief,shape,coverage:h.coverage,alternatives:proposals.length,
      origin:x.source,confirmed:!!h.supported,possible:list.map(z=>z.source),target:p.goal?.source};
    return {command:{d:6,p:t.source},utility:.35+score,terms:[x.t,(p.goal??t).t],
      relation:p.goal?'contact':'responseTo',expanded:search.expanded,cut:search.cut,route,
      field:{area,cell:t,receipt,offer:h,terminal,obligations}};
  });
}
export function arrival(field,next){
  const {area,offer:h}=field;
  const match=sites(next).find(b=>related(area,b)&&b.hit(h.x.source));
  if(!match)return;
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
  if(credit){
    if(terminal&&cell.pattern)memory.landmarks.set(cell.pattern,{base:cell.base,inks:cell.inks.slice()});
    return {terminal:!!terminal};
  }
  const actual=arrival(field,next);
  const refused=[];
  for(const r of field.obligations??[]){
    if(!r.sources.includes(cell))continue;
    const seen=completionReading(r,next);
    if(seen!=null&&seen!==(r.sources.length===1)&&actual&&key(actual)===key(cell.source)){
      page.contradictions.add(r.rule);refused.push(r.landmark.p);
    }
  }
  const didArrive=actual&&key(actual)===key(cell.source);
  const id=choice(h.x,cell);
  page.chosen.set(id,(page.chosen.get(id)??0)+1);
  if(actual){
    if(didArrive||key(actual)===key(h.x.source))learn(memory,h,cell,didArrive);
    if(didArrive)page.visits.set(key(actual),1+(page.visits.get(key(actual))??0));
    else if(key(actual)===key(h.x.source))page.refuted.add(id);
  }
  return {arrived:didArrive??null,refused};
}
