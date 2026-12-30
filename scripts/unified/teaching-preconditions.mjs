// Retrospective, public image review for a controller with preparatory
// actions. The rulebook and citations live exclusively on the review side.
// No future image is accepted by propose or revise.
import {scan,unit,move,at,key,displacements} from '../../src/gsa/factors/scene.mjs';
import {digest} from './harness.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const address=c=>c.length===3?c.slice(1):undefined;
const shape=t=>({kind:t.kind,ink:t.color,p:t.p,area:t.area,offset:[t.x-t.p[0],t.y-t.p[1]],mask:t.mask});
const cells=(t,p)=>t.mask.map(([x,y])=>[x+t.offset[0]+p[0],y+t.offset[1]+p[1]]);
const point=v=>Array.isArray(v)?v:typeof v==='string'&&/^-?\d+,-?\d+$/.test(v)?v.split(',').map(Number):undefined;
function locate(s,reference,position){
  if(!reference)return;
  const sameShape=s.kinds.get(reference.kind);
  if(sameShape?.length===1)return {point:sameShape[0].p,visible:reference.area};
  if(!position)return;
  const pixels=cells(reference,position);
  const visible=pixels.filter(([i,j])=>s.rows[j]?.[i]===reference.ink).length;
  // A partial display is not an independently verified full identity.
  return {visible,point:visible===reference.area&&!sameShape?.length?position:undefined};
}
function actorAt(scene,position,previous){
  if(!position)return;
  const parts=scene.objects.filter(t=>same(t.p,position));
  const member=previous&&parts.find(t=>t.kind===previous.kind);
  if(member)return shape(member);
  if(previous)return {...previous,p:position};
  if(parts.length===1)return shape(parts[0]);
}
function directional(actor,input,step){
  return move(input)&&actor&&step?at(actor.p,unit[input],step):undefined;
}
export function publicChange(frame,next,contact){
  let different=0,local=0,remote=0;
  const {bbox}=contact??{};
  for(const [y,row]of frame.entries())for(let x=0;x<row.length;x++){
    if(row[x]===next[y]?.[x])continue;
    different++;
    if(!bbox)continue;
    if(x>=bbox[0]&&x<=bbox[2]&&y>=bbox[1]&&y<=bbox[3])local++;
    else if(x>0&&y>0&&x<row.length-1&&y<frame.length-1)remote++;
  }
  return {different,remote,local};
}
export function conditionalReview(){
  let actor,stride,documented,secondary;
  function propose({before,law,local,goal,role}){
    if(!local.length)actor=stride=documented=secondary=undefined;
    const scene=scan(before.frame),c=before.command,q=before.message.plan?.precondition;
    const click=address(c),contact=click&&scene.label(click);
    if(q?.actor)actor=actorAt(scene,q.actor,actor);
    if(q?.stride)stride=q.stride;
    if(q?.target)documented=q.target;
    const f=q?.forecast;
    const position=point(f?.position),carrier=point(f?.body??f?.driver??f?.center)??
      (f?.subject&&f.displacement?at(f.subject,f.displacement):undefined);
    // Identify the secondary object from the prefix, never from its forecast endpoint.
    if(f?.subject){
      const parts=scene.objects.filter(t=>same(t.p,f.subject));
      if(parts.length===1)secondary=shape(parts[0]);
    }
    const joint=f?.other&&f?.displacement&&f.shared;
    const participant=f?.other&&scene.objects.filter(t=>same(t.p,f.other));
    const carried=participant?.length===1?shape(participant[0]):undefined;
    const projected=directional(actor,c[0],stride)??actor?.p;
    const expectedJump=position&&actor&&click&&!same(position,actor.p);
    const facts={role,request:q?.question??before.message.role,stage:q?.stage,
      goal,aim:law.aim,actor,stride,target:documented,contact:contact&&{kind:contact.kind,bbox:contact.bbox},
      proposed:projected,issued:position,carrier,secondary,carried,initial:q?.initial,forecast:f,
      proposedCost:q?.cost,terminal:q?.terminal,turn:q?.turn,
      conditions:q?.periods,uses:q?.uses?.filter(t=>t.after===0),
      destination:q?.visit??q?.interest,command:c,alternatives:before.alternatives.length};
    const proposals=[];
    const add=(id,expected)=>{if(expected!=null)proposals.push({id,expected})};
    if(position)add('issued-poses',position);
    if(carrier)add('secondary',carrier);
    if(carried&&f?.subject&&f?.displacement)add('participant',joint?at(f.other,f.displacement):f.other);
    if(f?.contrast==='active'||f?.contrast==='baseline')add('contrast',f.contrast==='active');
    if(law.temporary!=null)add('transient',law.temporary);
    if(q)add('issued-credit',q.terminal);
    if(projected&&!expectedJump)add('simple-displacement',projected);
    if(move(c[0]))add('displacement',true);
    if(click){
      add('remote',law.remote??true);
      add('remote-any-frame',law.remote??true);
      if(law.controlled!=null)add('moved-object',law.controlled);
    }
    if(q?.forecast?.rivals?.length)
      proposals.push({id:'motion-axis',expected:q.forecast.rivals,compare:'includes'});
    return {facts,proposals,expectation:law.model,alternative:law.rival};
  }
  function revise({before,law,initial}){
    const {issued,proposed,target,contact}=initial.facts;
    const extra=[{id:'credit',expected:!!target&&same(issued??proposed,target)}];
    if(issued&&actor&&target)extra.push({id:'visible-at-destination',expected:actor.area});
    for(const [i,option]of before.alternatives.entries()){
      const at=directional(actor,option.command[0],stride);
      if(at){
        extra.push({id:'fork-poses/'+i,expected:at},{id:'fork-credit/'+i,expected:same(at,target)});
      }
      if(contact&&address(option.command)){
        const other=scan(before.frame).label(address(option.command));
        extra.push({id:'fork-equivalence/'+i,expected:!!other&&same(other.bbox,contact.bbox)});
      }
    }
    return {reading:law.reading,added:extra.map(t=>t.id),proposals:initial.proposals.concat(extra)};
  }
  function observe({before,initial,after,predictions}){
    const {contact,issued,carrier,carried,request}=initial.facts;
    const values=new Map();
    const first=after.packet[0],last=after.packet.at(-1),boundary=after.credit&&after.packet.length===1;
    // A signal in the middle of an animation can disappear by the last frame.
    const transitory=!after.credit&&after.packet.some(frame=>!same(frame,last));
    const s=scan(before.frame),next=scan(first);
    const report=(id,x)=>values.set(id,x??null);
    report('credit',after.credit);report('issued-credit',after.credit);
    const diff=publicChange(before.frame,first,contact);
    const changes=displacements(s,next).pairs;
    const actorMotion=changes.filter(t=>actor?t.old.kind===actor.kind:
      move(before.command[0])&&same(unit[before.command[0]],t.d.map(v=>Math.sign(v))));
    const others=changes.filter(t=>t.old.kind!==actor?.kind);
    const where=!boundary&&locate(next,actor,issued);
    if(!boundary){
      report('issued-poses',where?.point);report('simple-displacement',where?.point);
      if(issued&&actor)report('visible-at-destination',cells(actor,issued)
        .filter(([x,y])=>next.rows[y]?.[x]===actor.ink).length);
      if(carried)report('participant',locate(next,carried)?.point);
      report('transient',transitory);
      report('remote-any-frame',after.packet.some(frame=>publicChange(before.frame,frame,contact).remote>0));
      if(actor&&where?.point)report('displacement',!same(actor.p,where.point));
      else if(!actor)report('displacement',actorMotion.length>0);
      report('remote',diff.remote>0);
      report('moved-object',!!others.length);
      report('contrast',!!others.length);
      if(others.length===1)report('motion-axis',key(others[0].d));
      if(carrier&&secondary)report('secondary',locate(next,secondary,carrier)?.point);
    }
    const forks=[];
    for(const [i,trial] of after.alternatives.entries()){
      const other=!trial.credit&&actor&&locate(scan(trial.frame),actor)?.point;
      report('fork-poses/'+i,other||null);
      report('fork-credit/'+i,trial.credit);
      report('fork-equivalence/'+i,trial.same);
      forks.push({kind:trial.kind,credit:trial.credit,poses:other||null,change:!trial.idle});
    }
    const images=after.packet.map((f,i)=>({hash:digest(f),role:i?'transition':'response',
      ...publicChange(i?after.packet[i-1]:before.frame,f,contact)}));
    if(!boundary){
      if(move(before.command[0])&&actorMotion.length===1){
        const a=actorMotion[0];
        if(!actor)actor=shape(a.now);
        if(same(unit[before.command[0]],a.d.map(v=>Math.sign(v))))stride=Math.abs(a.d[0])+Math.abs(a.d[1]);
      }
      if(actor&&where?.point)actor={...actor,p:where.point};
      const observed=secondary&&locate(next,secondary)?.point;
      if(observed)secondary={...secondary,p:observed};
      if(contact&&others.length===1&&(!secondary||request==='contactEffect'))secondary=shape(others[0].now);
      if(contact&&initial.facts.stage==='modify'&&secondary){
        const candidates=next.objects.filter(t=>t.color===secondary.ink&&same(t.p,secondary.p));
        if(candidates.length===1)secondary=shape(candidates[0]);
      }
    }
    return {returns:predictions.map(({id})=>({id,actual:values.get(id)??null})),images,
      detailOf:request,first:diff,restored:!after.credit&&same(before.frame,last),
      transitory,forks};
  }
  return {propose,revise,observe};
}
