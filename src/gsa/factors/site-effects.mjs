// The support may convey an attribute, require it, change itself or
// simply mask the actor. Separate change of value from carrying a value.
import {Activations} from './contact-phases.mjs';
import {sameEncoding} from './collections.mjs';
import {occupancy,exposedMarker} from './phase-board.mjs';

function between(a,b,c){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const d=u.findIndex(x=>x!==0);
  if(d===-1)return false;
  const f=v[d]/u[d];
  return f>0&&f<1&&u.every((x,i)=>x*v[d]===v[i]*u[d]);
}
export function siteTransition(site,origin,command,end=command){
  const before=sameEncoding(site,origin),after=sameEncoding(site,end);
  const through=!before&&!after&&(sameEncoding(site,command)||between(origin,command,site));
  return {before,after,through};
}
export class AttributeStudy{
  study=new Activations();
  evidence=[];
  propose(event){
    const probe=this.study.ask(event);
    return {event,probe,exposures:this.evidence.length};
  }
  observe(event,{previous,current,attribute,ref,exposed}){
    if(previous==null||current==null||attribute==null||ref==null)return;
    const had=sameEncoding(previous,attribute),has=sameEncoding(current,attribute);
    // An already saturated carrier cannot test the trigger a second time.
    const acquired=had?null:has;
    const result=had?undefined:this.study.observe({...event,ref,effect:acquired});
    const leaves=event.before&&!event.after&&had;
    const departure=leaves?(has?'carried':'lost'):undefined;
    const away=!event.before&&!event.after&&!event.through;
    const sample={ref,acquired,departure,exposed,retained:away&&had?has:undefined};
    this.evidence.push(sample);
    return {...sample,live:this.study.hypotheses(),removed:result?.removed??[],
      persistence:leaves&&has&&exposed===true};
  }
}

export function atStation(field,move){
  const point=k=>field.cells.get(k).p;
  return siteTransition(point(field.law.paint.k),point(move.origin),point(move.click),point(move.end));
}
export function surveyStation(field,graph){
  if(!graph?.complete)return;
  let contacts=0,passages=0,releases=0,alternate=0;
  for(const v of graph.nodes)for(const t of v.out)if(t.move){
    const e=atStation(field,t.move);
    if(e.after&&!e.before)contacts++;
    if(e.through)passages++;
    if(e.before&&!e.after)releases++;
    if(!e.after&&!e.through&&!e.before)alternate++;
  }
  return {contacts,passages,releases,alternate};
}

export function siteMeasurement(field,before,move,next,screen,film,terminal){
  const {k,ink}=field.law.paint;
  const previous=before.get(move.origin)?.[0];
  // Do not require the predicted attribute when identifying the moving
  // body, even if its production is the condition of a terminal reward.
  const read=s=>{
    const obs=s&&occupancy(s,field);
    if(!obs||obs.bodies.size!==next.size)return;
    for(const [q,kind]of next){
      const seen=obs.bodies.get(q);
      if(!seen||seen[1]!==kind[1]||q!==move.end&&seen[0]!==kind[0])return;
    }
    const current=obs.bodies.get(move.end)[0];
    const exposed=!obs.bodies.has(k)&&exposedMarker(s,field,k);
    return {previous,current,attribute:ink,exposed};
  };
  const settled=!terminal&&read(screen);
  if(settled)return settled;
  // Before the episode changes, require at least two consecutive usable
  // frames of the projected population. A passing animation is insufficient.
  let prior;
  for(let j=(film?.length??0)-1;j>=0;j--){
    const a=read({rows:film[j]});
    if(a&&prior&&sameEncoding(a,prior))return {...a,last:j+1};
    prior=a;
  }
}
