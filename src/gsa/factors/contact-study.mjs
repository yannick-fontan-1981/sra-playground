// A selection is an experiment. It must leave every identity in place
// and reveal exactly the predicted addresses. After a displacement both
// the new occupancy and the next admissible landings must be observed.
import {AttributeStudy,surveyStation,atStation,siteMeasurement} from './site-effects.mjs';
import {studyRelays,reserveRelays} from './relay-claims.mjs';
import {replacement,focusedView,checkReplacement,compatibleSelections} from './selection.mjs';
import {RevisableStudy} from './revisable-study.mjs';
import {captureSearch,crossings,sign,accessDiff,revisionLaws,displacementEvidence} from './line-contact.mjs';
import {boardHypotheses,occupancy} from './phase-board.mjs';

const sameSet=(a,b)=>a.size===b.size&&[...a].every(t=>b.has(t));
function effects(field,next){
  const {bodies,focus}=next;
  const offers=new Set([...crossings(field,field.law,bodies,focus)].map(t=>t.click));
  return {bodies,focus,offers};
}
function describe(field,state){
  const point=k=>field.cells.get(k).p;
  const occupied=[...state.bodies].map(([q,kind])=>[point(q),...kind]);
  const offered=[...state.offers].map(point);
  return {occupied,offered};
}
export function selectionView(field,obs){
  return obs&&focusedView(sign(obs.bodies),[...obs.available].map(k=>field.cells.get(k).p));
}
function alternatives(field,obs,focus,previous,preferred){
  const controls=[];
  const point=k=>field.cells.get(k).p;
  for(const k of obs.bodies.keys()){
    const offers=effects(field,{bodies:obs.bodies,focus:k}).offers;
    if(offers.size)controls.push({control:point(k),marks:[...offers].map(point)});
  }
  return replacement(selectionView(field,obs),point(focus),controls,previous,preferred);
}
function explanation(field,obs,focus,left,study){
  const start={bodies:obs.bodies,focus};
  const result=captureSearch(field,field.law,start,obs.available,left,undefined,false,study?.distance);
  const first=result.path?.[0];
  if(!first)return;
  const move=first.cost===1;
  const next=effects(field,move?first.state:{bodies:obs.bodies,focus:first.origin});
  const point=k=>field.cells.get(k).p;
  const p=point(move?first.click:first.origin);
  const path=result.path.map(t=>({source:point(t.origin),contact:point(t.victim),choice:point(t.click),
    arrival:point(t.end),extended:t.extended,cost:t.cost}));
  const terminal=result.cost===1;
  const proof={law:'lineContact',phase:move?'displacement':'selection',terminal,
    axes:field.map.basis,sites:field.map.sites.size,complement:field.fixed.sites.size,
    before:obs.bodies.size,after:next.bodies.size,axisChoices:field.law.dirs.length,
    objective:field.law.goal??null,...field.law.population&&{population:field.law.population},
    choices:result.alternatives,nodes:result.nodes,
    remaining:result.cost,path,forecast:terminal?null:describe(field,next)};
  if(study?.tallies){
    proof.contact={extended:!!study.wider};
    if(move){
      const {gains,losses}=accessDiff(field,field.law,obs.bodies,first.state.bodies);
      proof.contact.gains=gains.length;
      proof.contact.losses=losses.length;
    }else if(!study.distance&&!focus&&obs.bodies.size<=12){
      const reservations=reserveRelays(field,result.path,left,800);
      if(reservations?.length)proof.contact.reservations=reservations;
    }
    if(field.law.phase)proof.contact.phase=field.law.phase;
  }
  if(study?.distance){
    const distance=study.distance(start);
    if(Number.isFinite(distance))proof.backward=distance;
    if(study.review)proof.allocations=study.review(result.path,left);
  }
  if(study?.flags.focusTests&&focus!=null&&obs.available.size){
    const test=alternatives(field,obs,focus,study.previous,move?undefined:p);
    if(test){
      proof.replacement=test;
      if(!move&&study.releaseFirst){
        if(result.cost>=left)return;
        const clear={bodies:obs.bodies,offers:new Set()};
        return {command:{d:6,p:point(focus)},proof:{...proof,phase:'release',remaining:result.cost+1,
          forecast:describe(field,clear)},next:clear,terminal:false,field};
      }
    }
  }
  if(study?.attribute){
    if(study.survey)proof.station=study.survey;
    if(move){
      const event=atStation(field,first);
      proof.attribute=study.attribute.propose(event);
      return {command:{d:6,p},proof,next,terminal,field,probe:{first,event,before:obs.bodies}};
    }
  }
  return {command:{d:6,p},proof,next,terminal,field};
}
export class ContactStudy extends RevisableStudy{
  constructor(flags={}){
    super('reconsider an incorrect contact, displacement or invitation');
    this.flags=flags;
    if(flags.contactLaws)this.tallies={selected:0,extended:0,partial:0,revised:0,offers:0,lost:0,gained:0,credit:0};
    this.confirmed={selection:0,displacement:0,release:0};
    this.boundary();
  }
  boundary(){
    this.previous=undefined;this.releaseFirst=false;this.distance=undefined;this.review=undefined;
    this.attribute=undefined;this.order=0;this.survey=undefined;
    this.variants=undefined;this.wider=false;this.sequence=[];
    this.field=null;this.focus=undefined;this.paused=false;this.resume=undefined;
  }
  propose(s,menu,left){
    if(this.paused||left<1||!menu.includes(6))return;
    if(!this.field){
      const candidates=boardHypotheses(s,this.flags);
      for(const m of candidates){
        const obs=occupancy(s,m);
        if(!obs||obs.available.size||sign(obs.bodies)!==sign(m.bodies))continue;
        const resolution=this.flags.residualTests?studyRelays(m):undefined;
        this.distance=resolution?.estimate;this.review=resolution?.review;
        this.attribute=this.flags.stationTests&&m.law.paint?new AttributeStudy():undefined;
        this.survey=this.attribute&&surveyStation(m,resolution?.graph);
        let trial=explanation(m,obs,undefined,left,this);
        this.survey=undefined;
        this.review=undefined;
        if(this.tallies&&obs.bodies.size<=12){
          this.variants=revisionLaws(m);
          if(!trial){
            this.distance=undefined;
            this.wider=true;
            for(const law of this.variants.slice(1)){
              const wider={...m,law};
              this.tallies.offers++;
              trial=explanation(wider,obs,undefined,left,this);
              if(trial)break;
            }
          }
        }
        if(!trial){this.wider=false;this.variants=undefined;continue}
        this.field=trial.field;
        return this.offer(trial);
      }
      this.paused=true;
      return;
    }
    const obs=occupancy(s,this.field);
    if(!obs)return;
    const trial=explanation(this.field,obs,this.focus,left,this);
    if(trial)return this.offer(trial);
  }
  offer(t){
    const n=this.confirmed[t.proof.phase];
    t.proof.support=n;
    t.utility=1+Math.log2(1+n)+Math.log2(1+t.proof.before);
    return t;
  }
  measure(s,t){
    const obs=s&&occupancy(s.raw??s,t.field);
    const identities=!!obs&&sign(obs.bodies)===sign(t.next.bodies);
    const invitations=!!obs&&sameSet(obs.available,t.next.offers);
    return {identities,invitations,ok:identities&&invitations};
  }
  effect(s,t){return this.measure(s,t).ok}
  reviewCandidates(t,s,n,cmd,result){
    if(!this.variants?.length)return;
    const field=t.field,prior=occupancy(s,field),after=occupancy(n,field);
    if(!prior||!after)return;
    const key=[...field.cells].find(([,t])=>t.p[0]===cmd.p?.[0]&&t.p[1]===cmd.p?.[1])?.[0];
    if(!key)return;
    let compatible;
    if(t.proof.phase==='displacement'){
      this.sequence=[];
      compatible=displacementEvidence(field,{bodies:prior.bodies,focus:this.focus},key,after,this.variants);
    }else if(t.proof.phase==='selection'&&sign(prior.bodies)===sign(after.bodies)){
      this.sequence.push({key,available:after.available});
      const options=new Map([...after.bodies.keys()].map(focus=>[focus,effects(field,{bodies:after.bodies,focus}).offers]));
      result.modes=compatibleSelections(options,this.sequence.map(t=>t.key),this.sequence.map(t=>t.available));
      compatible=this.variants.filter(law=>sameSet(after.available,
        effects({...field,law},{bodies:after.bodies,focus:key}).offers)).map(law=>({law,end:key}));
    }
    if(!compatible?.length)return;
    this.variants=compatible.map(t=>t.law);
    result.compatible=this.variants.length;
    if(result.ok)return;
    if(compatible.some(q=>q.end!==compatible[0].end)){
      this.tallies.partial++;
      return;
    }
    const chosen=compatible[0];
    result.revised=true;
    this.tallies.revised++;
    this.distance=undefined;
    this.field={...field,law:chosen.law};
    this.focus=chosen.end;
    this.wider=true;
  }
  observe(s,n,cmd,credit,t,film){
    if(!t){
      if(this.field)this.paused=true;
      return;
    }
    const {phase}=t.proof;
    const result=credit||t.terminal?{ok:!!credit===t.terminal}:this.measure(n,t);
    if(this.tallies){
      const counts=this.tallies;
      counts.selected++;
      if(credit)counts.credit++;
      if(t.proof.contact?.extended)counts.extended++;
      counts.lost+=t.proof.contact?.losses??0;
      counts.gained+=t.proof.contact?.gains??0;
      if(!credit&&n)this.reviewCandidates(t,s.raw??s,n.raw??n,cmd,result);
    }
    if(t.probe){
      const {event,before,first}=t.probe;
      const sample=siteMeasurement(t.field,before,first,t.next.bodies,n?.raw??n,film,credit);
      result.attribute=sample&&this.attribute.observe(event,{...sample,ref:++this.order});
    }
    if(result.revised)return result;
    if(this.flags.focusTests){
      this.previous=selectionView(t.field,occupancy(s.raw??s,t.field));
      if(t.proof.replacement&&phase==='selection'&&!credit){
        const seen=n&&selectionView(t.field,occupancy(n.raw??n,t.field));
        const check=checkReplacement(t.proof.replacement,'direct',[seen]);
        result.replacement=check;
        if(check.status==='unchanged'){
          this.releaseFirst=true;
          return result;
        }
      }
    }
    if(result.ok){
      this.confirmed[phase]++;
      this.focus=t.next.focus;
    }else{
      this.confirmed[phase]=0;
      this.paused=true;
      if(!credit)this.resume={phase};
    }
    return result;
  }
}
