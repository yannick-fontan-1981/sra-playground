// Retrospective teacher for coupled motion. It receives only the sealed
// prefix and the anonymous pilot's pre-action forecast. All predictions
// are committed by teaching-cycle before the observed packets are opened.
import assert from 'node:assert/strict';
import {scan,unit,move,at,mode,key} from '../../src/gsa/factors/scene.mjs';
import {regularField,compileField} from '../../src/gsa/factors/role-field.mjs';
import {satisfied} from '../../src/gsa/factors/participant-motion.mjs';
import {digest} from './harness.mjs';

const visible=(frame,[x,y])=>frame[y]?.[x];
const arrangement=points=>points.map(key).sort();
const positions=(field,state)=>state.places.map(i=>field.points[i]);
const sample=(frame,field,state)=>positions(field,state).map(p=>visible(frame,p));
function bind(before){
  const s=scan(before.frame);
  const box=before.message.plan.terms[0].box;
  const exemplar=s.label(box);
  const actors=s.kinds.get(exemplar.kind).slice().sort((a,b)=>a.x-b.x||a.y-b.y);
  const substrate=mode(actors.flatMap(a=>unit.slice(1).map(d=>s.label(at(a.p,d,a.scale))?.color)));
  const field=regularField(s,actors,exemplar.scale,substrate,before.menu);
  assert(field&&field.subjects>1);
  return field;
}
function interpret(c,frame,field,state){
  const [d,x,y]=c;
  if(d!==6)return {input:d};
  const area=scan(frame),target=area.label([x,y]);
  const index=positions(field,state).findIndex(q=>area.label(q)?.i===target?.i);
  const select=field.groups.findIndex(members=>members.includes(index));
  return select<0?{}:{select};
}
const relation=(field,state)=>field.linked.map(t=>satisfied(state.places,{...t,op:'some'}));
function readLinks(frame,field,state){
  return field.linked.map(t=>{
    const clear=t.targets.filter(g=>!state.places.includes(g.site));
    const open=clear.map(t=>visible(frame,field.points[t.site])===field.substrate);
    if(!open.length||!open.every(x=>x===open[0]))return null;
    return open[0];
  });
}

// Read a set of locations before assigning identities. Neither the
// predicted result nor the planned direction resolves a visual ambiguity.
export function locate(frame,field,old,colours,command,credit){
  const d=command[0],moving=field.groups[old.mode];
  const seen=sample(frame,field,old);
  if(d===6){
    const op=interpret(command,frame,field,old);
    return {places:old.places.slice(),mode:seen.some((v,i)=>v!==colours[i])&&op.select!=null?
      op.select:old.mode,changed:seen.some((v,i)=>v!==colours[i]),assignments:1};
  }
  assert(move(d));
  const axis=unit[d][1]?[1,2]:[3,4];
  const options=old.places.map((site,i)=>{
    const alternatives=moving.includes(i)?axis.map(k=>field.linksTo[site][k-1]):[];
    return [site,...alternatives].filter(y=>y>=0&&visible(frame,field.points[y])===colours[i]);
  });
  let matches=0,places;
  const required=new Set(field.points.flatMap((q,i)=>colours.includes(visible(frame,q))?[i]:[]));
  const row=[];
  function visit(j){
    if(j===options.length){
      if([...required].some(x=>!row.includes(x)))return;
      places??=row.slice();matches++;return;
    }
    for(const y of options[j]){
      if(row.includes(y)&&(!credit||!moving.includes(j)))continue;
      row.push(y);visit(j+1);row.pop();
    }
  }
  visit(0);
  if(!places)return;
  return {places,mode:old.mode,assignments:matches};
}
const pairs=(before,op,field,mode)=>{
  const members=field.groups[mode];
  if(op.select!=null)return {selection:op.select,changed:mode!==op.select};
  return {direction:before.command[0],members};
};
export function coupledReview(){
  let field,state,signs,prior,forbidden;
  const model=()=>compileField(field,signs,[{common:[field.groups[0]]}],
    {merge:[field.groups[0]],forbidden});
  function begin(before){
    field=bind(before);
    state={mode:0,places:field.places.slice()};
    signs=field.places.map((_,i)=>prior?.[i]?.slice()??[1,1]);
    forbidden=new Set();
  }
  function forecast(frame,command){
    const op=interpret(command,frame,field,state);
    const world=model(),future=world.shift(state,op)??state;
    return {operation:op,poses:positions(field,future),credit:world.accepts(future),
      next:future.mode,modeChange:future.mode!==state.mode,rights:relation(field,future)};
  }
  function propose({before,local,goal,role,law}){
    if(!local.length)begin(before);
    const {frame,command,message}=before,own=forecast(frame,command);
    const p=message.plan,route=p.participantPlan;
    const points=positions(field,state),paint=sample(frame,field,state);
    const observations=readLinks(frame,field,state);
    const alternatives=before.alternatives.map(t=>forecast(frame,t.command));
    const target=route?.predicted??message.questions.filter(t=>t.relation==='placement').map(t=>t.expected);
    const proposals=[
      {id:'joint-poses',expected:arrangement(own.poses)},
      {id:'credit',expected:own.credit},
      ...alternatives.map((x,i)=>({id:'fork-credit/'+i,expected:x.credit})),
      ...alternatives.map((x,i)=>({id:'fork-poses/'+i,expected:arrangement(x.poses)}))
    ];
    if(command[0]===6)proposals.push({id:'selection',expected:own.modeChange});
    if(target.length===state.places.length&&target.every(Array.isArray))
      proposals.push({id:'issued-poses',expected:arrangement(target)});
    if(route||p.steps?.length)
      proposals.push({id:'issued-credit',expected:(route?.remaining??p.steps.length)===1});
    return {facts:{goal,role,focus:law.focus,points,paint,observations,visibleMode:state.mode,
      stride:field.stride,signs:signs.map(t=>t.slice()),intent:pairs(before,own.operation,field,state.mode),
      forecast:own,rivals:alternatives,issued:route&&{method:route.method,remaining:route.remaining,
        corrections:route.corrections,verified:route.verified},source:message.role},proposals};
  }
  function revise({law,initial,ref}){
    assert(ref.available);
    const {forecast}=initial.facts;
    const extra=forecast.rights.map((expected,i)=>({id:'maintained/'+i,expected}));
    for(const [i,row] of initial.facts.rivals.entries())
      for(const [j,expected] of row.rights.entries())extra.push({id:'fork-maintained/'+i+'/'+j,expected});
    return {reading:law.reading,added:extra.map(t=>t.id),proposals:initial.proposals.concat(extra)};
  }
  function observe({before,initial,after,predictions}){
    const {paint,points}=initial.facts;
    const closing=after.packet[0];
    const next=locate(closing,field,state,paint,before.command,after.credit);
    assert(next,'Unbound pose at observation '+before.index);
    const actual=positions(field,next);
    const reports=new Map();
    const report=(id,value)=>reports.set(id,value);
    const view=arrangement(actual);
    report('joint-poses',view);report('issued-poses',view);
    report('credit',after.credit);report('issued-credit',after.credit);
    report('selection',next.changed);
    const rights=readLinks(closing,field,next);
    rights.forEach((v,i)=>report('maintained/'+i,v));
    // A fork which already crossed a boundary exposes only credit.
    const rivals=[];
    for(const [i,trial] of after.alternatives.entries()){
      const q=!trial.credit&&locate(trial.frame,field,state,paint,trial.command,false);
      report('fork-credit/'+i,trial.credit);
      if(q){
        report('fork-poses/'+i,arrangement(positions(field,q)));
        readLinks(trial.frame,field,q).forEach((v,j)=>report('fork-maintained/'+i+'/'+j,v));
      }
      rivals.push({index:i,observable:!!q,ambiguity:q?.assignments});
    }
    const correction=[];
    const d=before.command[0];
    if(move(d)&&next.assignments===1){
      const axis=Number(unit[d][1]!==0);
      for(const i of field.groups[state.mode]){
        const dx=actual[i][axis]-points[i][axis];
        if(dx){
          const v=Math.sign(dx)*unit[d][axis];
          if(v!==signs[i][axis]){
            correction.push({role:i,axis,from:signs[i][axis],to:v});
            signs[i][axis]=v;
          }
        }else if(key(initial.facts.forecast.poses[i])!==key(points[i])){
          correction.push({role:i,refused:d,from:state.places[i]});
          if(!field.linked.length||field.linked.some(t=>t.sources.includes(field.site(initial.facts.forecast.poses[i]))))
            forbidden.add(i+'/'+state.places[i]+'/'+d);
        }
      }
    }
    const priorMode=state.mode;
    state={mode:next.mode,places:next.places};
    if(after.credit)prior=signs.slice(0,field.subjects).map(t=>t.slice());
    const returns=predictions.map(t=>({id:t.id,actual:reports.get(t.id)??null}));
    return {returns,poses:actual,colours:sample(closing,field,next),mode:next.mode,
      priorMode,correction,rights,assignments:next.assignments,rivals,
      images:after.packet.map((f,i)=>({hash:digest(f),role:i===0?'response':'transition'})),
      projected:initial.facts.forecast.poses};
  }
  return {propose,revise,observe};
}
