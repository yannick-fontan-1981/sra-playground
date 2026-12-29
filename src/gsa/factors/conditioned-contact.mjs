// Translate relations between a family of possible producers and a
// possible recipient into experiments. A place, an object and a fact
// obtained by visiting it belong to different domains.
import {key,unit,move,at,by} from './scene.mjs';
import {annotate} from './facets.mjs';
import {ContactIntent,travelGraph} from './contact-destination.mjs';
import {gridView} from './chart-intent.mjs';
import {conditionalVisits,hypothesisSets,guardedVisit} from './demand-sets.mjs';
const id=t=>key(t.p);
const codes=v=>new Map(v.m.cells.map(t=>[id(t),t]));
const groupKeys=a=>a.map(id);
export const preparationCounts=()=>Object.fromEntries(
  'opened recipients joint distinct before repeated examined proposed travel choices generated refuted impossible cut expanded selected arrivals attempts branches changed unchanged unseen revisits learned active outcomes completed'.split(' ').map(k=>[k,0]));
export function hypothesesOnGrid(v,ground,goal){
  if(!v||!ground.size)return [];
  const {m,actor}=v;
  annotate(m);
  const common=new Set(m.cells.filter(t=>ground.has(t.code)).flatMap(t=>t.ink));
  const present=new Map();
  for(const cell of m.cells)for(const tone of cell.ink)present.set(tone,(present.get(tone)??0)+1);
  const eligible=m.cells.filter(t=>t!==actor&&!ground.has(t.code)&&t.copies<=8&&
    (!t.flat||t.copies*t.copies<=m.cells.length));
  const families=[...by(eligible,t=>t.code).values()].filter(xs=>xs.length>=2);
  const ends=eligible.filter(t=>goal?id(t)===goal:t.copies===1);
  const result=[];
  for(const end of ends)for(const group of families){
    if(group.includes(end))continue;
    const shared=end.ink.filter(t=>!common.has(t)&&group[0].ink.includes(t)&&
      present.get(t)<=group.length+2);
    if(!shared.length&&(!goal||families.length!==1))continue;
    const linked=!!shared.length;
    const question={end:id(end),from:groupKeys(group),linked,known:!!goal,
      distinct:group[0].flat!==end.flat||group[0].fragments.length!==end.fragments.length};
    result.push(question);
  }
  return result;
}
function evidence(q,support){
  const held=q.from.filter(x=>support.visited.has(x));
  const tests=support.tests.get(q.end)??[];
  // A rejected activation with fewer participants says nothing about
  // the necessity of the added participants. Try all completions.
  const trials=tests.map(t=>({yes:[...t],no:[],effect:false}));
  const cues=q.linked?[{needs:q.from,weight:2}]:[];
  return {held,space:hypothesisSets(q.from,trials,cues)};
}
export function composeVisit(v,menu,ground,refused,q,ledger,left,r,budget){
  const {held,space}=evidence(q,ledger);
  r.examined++;r.generated+=space.list.length;r.refuted+=space.refuted;
  if(!space.list.length){r.impossible++;return}
  const available=new Set(q.from);
  const start=id(v.actor);
  if(start===q.end)return;
  const supplies=new Map(q.from.map(k=>[k,[k]]));
  // A previously blocked edge into the destination can become useful
  // under an untested condition. Reopen that edge only inside a
  // conditional search that rules out repeating the same experiment.
  const blocked=new Set(refused);
  if(space.measured){
    for(const d of menu.filter(move)){
      const t=ledger.points.get(q.end);
      if(t)blocked.delete(key(at(t.p,unit[d],-1))+'>'+d);
    }
  }
  const graph=travelGraph(v,ground,blocked,menu,q.end,available);
  const changed=ledger.immediate.has(q.end);
  const z=changed&&ledger.reserve?guardedVisit(graph,start,q.end,space,supplies,held,left,budget):
    conditionalVisits(graph,start,q.end,space,supplies,held,left,{limit:budget,immediate:changed});
  if(!z)return;
  const immediate=ledger.reserve?!!z.immediate:changed;
  r.expanded+=z.expanded;r.cut+=Number(z.cut);r.choices+=z.paths;
  if(!z.path||!z.rating.conditions.length)return;
  const known=q.known,met=held.length;
  const strength=Number(known)+Number(q.linked)+.25*Number(q.distinct)+
    .5*Number(met>0)+.5*Number(space.measured>0)+Number(ledger.changes.has(q.end));
  if(strength<1.1)return;
  const {to,action}=z.path[0],cost=z.path.length;
  const utility=.95+.67*strength+.5*z.score;
  const mark={d:v.d,tag:v.tag,phase:v.m.phase,support:2};
  return {command:{d:action},suffix:cost,utility,expected:to,origin:start,
    terminal:cost===1,goal:q.end,frame:v.id,mark,source:ledger.points.get(q.end).source,
    proof:{law:'conditionalArrival',phase:'projection',conditions:z.rating.conditions.length,
      observed:met,joined:q.linked,restored:space.measured,variants:space.list.length,immediate,
      ...ledger.reserve&&{changed,reserve:z.reserve??0},
      explanations:z.rating.compatible,detour:z.extra,expanded:z.expanded,cost}};
}

export class PrerequisiteStudy extends ContactIntent{
  constructor({opportunity=false,reserve=false}={}){
    super();this.preparation=preparationCounts();this.opportunity=opportunity;this.reserve=reserve;
  }
  boundary(){
    super.boundary();
    this.ledger=undefined;this.current=undefined;
  }
  frame(s){
    const v=super.frame(s);
    this.current=v;
    if(!v)return;
    if(!this.ledger||this.ledger.id!==v.id){
      this.ledger={id:v.id,points:codes(v),tests:new Map(),changes:new Set(),
        visited:new Set(),topics:new Map(),last:new Map(),immediate:new Set(),reserve:this.reserve};
      this.preparation.opened++;
    }
    return v;
  }
  propose(s,menu,left){
    this.current=undefined;
    const base=super.propose(s,menu,left),v=this.current,r=this.preparation;
    if(!v||this.errors>=3||!this.ground.size)return base;
    const ledger=this.ledger;
    const goal=base?.mark?base.goal:this.hold?.site.name;
    if(base&&!base.mark)return base;
    // Preserve the original grouping when a first member has already
    // disappeared. Registering a subset as a new group would change
    // the very condition being tested.
    if(!ledger.topics.size||goal&&!ledger.topics.has(goal)){
      for(const q of hypothesesOnGrid(v,this.ground,goal)){
        if(!ledger.topics.has(q.end)){ledger.topics.set(q.end,[]);r.recipients++}
        const rows=ledger.topics.get(q.end);
        if(!rows.some(t=>t.from.join(';')===q.from.join(';'))){
          rows.push(q);r.joint+=Number(q.linked);r.distinct+=Number(q.distinct);
        }
      }
    }
    if(!ledger.topics.size||ledger.topics.size>4&&!goal)return base;
    const old=r.expanded,proposals=[];
    const questions=goal?ledger.topics.get(goal)??[]:[...ledger.topics.values()].flat();
    for(const problem of questions.slice(0,8)){
      const budget=16000-(r.expanded-old);
      if(budget<=0)break;
      const q=problem.known||!goal?problem:{...problem,known:true};
      const choice=composeVisit(v,menu,this.ground,this.refused,q,ledger,left,r,Math.min(6000,budget));
      if(choice)proposals.push(choice);
    }
    const [first,second]=proposals.sort((a,b)=>b.utility-a.utility);
    if(!first||second&&Math.abs(first.utility-second.utility)<1e-8&&
      first.command.d!==second.command.d)return base;
    r.proposed++;r.travel+=first.suffix;r.before+=Number(!base);
    r.repeated+=Number(!!first.proof.restored);
    if(base&&!first.proof.joined&&!first.proof.restored&&!first.proof.observed)return base;
    return first;
  }
  observe(s,n,c,credit,t){
    const v=this.current,z=this.ledger,r=this.preparation;
    this.current=undefined;
    const ours=t?.proof.law==='conditionalArrival';
    if(ours)r.selected++;
    if(v&&z&&move(c.d)){
      const next=key(at(v.actor.p,unit[c.d]));
      const aim=z.topics.has(next);
      if(credit){
        if(aim)r.outcomes++;
        if(ours)r.completed++;
      }else if(n){
        const u=this.reference?.selected;
        const w=gridView(n,u);
        if(!w||v.id!==w.id)r.unseen++;
        else{
          const before=id(v.actor),after=id(w.actor);
          if(before!==after&&after===next){
            if(z.visited.has(after))r.revisits++;
            z.visited.add(after);r.arrivals++;
            const lost=z.last.get(before);
            if(lost){
              const current=w.m.at(v.actor.p).code;
              if(lost!==current){r.changed++;r.learned++}
              else r.unchanged++;
            }
            z.last.set(after,v.m.at(w.actor.p).code);
          }
          if(aim&&(after===before||after===next)){
            let rows=z.tests.get(next);
            if(!rows)z.tests.set(next,rows=[]);
            rows.push(new Set(z.visited));z.immediate.delete(next);r.attempts++;
          }
          for(const place of z.topics.keys()){
            if([before,after].includes(place))continue;
            const cell=z.points.get(place);
            if(v.m.at(cell.p).code===w.m.at(cell.p).code)continue;
            z.changes.add(place);r.active++;
            if(this.opportunity&&before!==after&&after===next&&
                z.topics.get(place).some(q=>q.from.includes(after)))z.immediate.add(place);
            else z.immediate.delete(place);
            // A changed recipient poses a new question. A refusal
            // made in the previous appearance no longer rules it out.
            if(z.tests.delete(place))r.branches++;
            this.rejected.delete(v.id+'/'+place);
            for(const d of [1,2,3,4])this.refused.delete(key(at(cell.p,unit[d],-1))+'>'+d);
          }
        }
      }
    }
    return super.observe(s,n,c,credit,t);
  }
}
