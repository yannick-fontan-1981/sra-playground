// A measured change can ground an action beyond its original experiment.
// Only facts from the prefix survive. No destination, direction of travel
// or choice of operator is published by the measurement.
import {materialize,checkAssembly,narrow,rejectPassage,settlePassage} from './continuity-window.mjs';
import {layerMotion} from './overlap-motion.mjs';
import {confirmLayers} from './transfer-review.mjs';
import {inspectOperation} from './response-operations.mjs';
import {inferRole} from './carried-role.mjs';
import {restoreQuestion} from './role-expectations.mjs';
import {move,vector,midpoint} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {feature,contour,relocate,coincide,parallel,footprint,aperture,translate} from './effect-observation.mjs';

function findCue(before,after,c,sites,g){
  if(c.p){
    const cue=contour(before,c.p,g);
    if(cue?.copies!==1)return;
    const m=relocate(cue,after,g);
    if(m&&!coincide(cue.at,m.to))return {cue,m};
    return;
  }
  if(!move(c.d))return;
  for(const s of sites){
    const t=before.label(s.at);
    if(t?.copies!==1)continue;
    const cue=feature(t),m=relocate(cue,after,g);
    if(m&&parallel(c.d,m.delta))return {cue,m};
  }
}
function packet(scene,next,cue,delta,g){
  const root=scene.label(cue.point),queue=[root],seen=new Set(queue);
  for(let i=0;i<queue.length;i++){
    if(!g.spend('inspected',queue[i].neighbors.size))return;
    for(const id of queue[i].neighbors){
      const o=scene.all[id];
      if(!o?.bounded||seen.has(o)||o.copies!==1)continue;
      seen.add(o);
      const n=relocate(feature(o),next,g);
      if(n&&coincide(n.delta,delta))queue.push(o);
    }
  }
  g.held(queue.length+seen.size);
  return queue.map(feature);
}
function convert(t){
  return {at:t.point,center:t.at,box:t.box,area:t.area,
    extent:[t.box[2]-t.box[0]+1,t.box[3]-t.box[1]+1],unique:true,
    equals:t.equivalents,peers:t.copies,prominence:1};
}
function update(x,after,ref){
  const h=x.law,t=convert(ref);
  x.report={relation:'response',width:after.w,height:after.h,sites:[t],
    observed:h.mode==='move'?'shift':'local-rewrite',previous:h.from,
    location:ref.at,extent:t.extent,vector:null,question:'reuse-measured-change',partial:false,
    witness:{mode:h.mode,frame:h.box,scale:h.pitch,material:h.floor,parts:h.parts,
      ...h.layers&&{other:h.layers.front.at},
      observations:h.observations,failures:h.failures,sites:h.seen,...h.transmission&&{continuity:{
        examples:h.transmission.matches,attempts:h.transmission.opportunities,substitute:!!h.borrowed}}}};
}
export function bindEffect(x,before,after,c,sites,cost){
  if(!x.options?.persist||x.options.simple||x.options.one)return;
  const g=generation(cost,'track');
  const hit=findCue(before,after,c,sites,g);
  if(!hit||g.stats.cuts.length)return {work:g.stats};
  const {cue,m}=hit;
  const touch=!!c.p;
  const group=touch||x.options.single?[cue]:packet(before,after,cue,m.delta,g);
  if(!group)return {work:g.stats};
  const box=aperture(group),base=footprint(after,box,g);
  if(!base||!g.spend('formed',1,1))return {work:g.stats};
  const pitch=touch?0:Math.max(...m.delta.map(Math.abs));
  const t=feature(after.label(m.point));
  if(!touch&&!base.uniform){
    const layers=x.options.layers&&layerMotion(before,after,cue,m.delta,g,x.options);
    if(!layers)return {work:g.stats,refused:'mixed-source'};
    const ref=layers.rear;
    x.law={mode:'move',pitch,floor:null,parts:2,box:ref.box,mark:ref,
      focus:ref,from:layers.observation.rear[0],observations:1,failures:0,
      seen:layers.observation.rear,layers};
    x.generated=g.stats;
    update(x,after,ref);
    return {work:g.stats,witness:x.report.witness,layers:layers.observation};
  }
  const frame=translate(box,m.delta);
  const h=x.law={mode:touch?'touch':'move',pitch,floor:base.uniform?base.tones[0]:null,
    parts:group.length,box:frame,template:frame,mark:t,from:cue.at,focus:t,origin:c.p??midpoint(box),
    observations:1,failures:0,blocked:[],visits:[],rejected:[],
    seen:[cue.at,t.at],directions:[c.d],offset:touch?vector(cue.at,c.p):null};
  if(x.options.validity&&!touch&&group.length>1){
    h.coherence=materialize(group,cue,before,g);
    if(!h.coherence){delete x.law;return {work:g.stats,refused:'unpaid-members'}}
  }
  x.history={outcome:touch?'local-rewrite':'shift',at:m.to,point:c.p??cue.at};
  x.generated=g.stats;
  update(x,after,t);
  return {work:g.stats,witness:x.report.witness,from:cue.at,to:t.at,
    alternatives:['substitution','movement','signal-away-from-target']};
}
function reportHit(x,before,after,a,c,cost){
  const g=generation(cost,'update-responsive-site'),h=x.law;
  const out={work:g.stats,revision:{effect:h.mode,from:h.focus.at,expected:a.expected,
    destination:a.destination,scope:'within-current-scene'}};
  const unknown=stop=>({...out,status:'unmeasured',stop});
  if(!g.spend('inspected',h.seen.length+h.blocked.length+h.visits.length+1))return unknown('capacity');
  const look=relocate(h.mark,after,g);
  let m=look;
  if(look&&h.borrowed&&x.options.fresh){
    const active=relocate(h.mark,before,g);
    out.revision.revival={last:h.mark.at,new:look.to,current:active?.to??null};
    if(!active||!coincide(active.to,h.mark.at))m=null;
  }
  if(h.mode==='touch'&&x.options.inherit){
    const item=inferRole(h,before,after,m,g,x.options.loose,
      x.options.reason&&!x.options.suppressTransfer?row=>restoreQuestion(x,row,cost,x.remaining-1):undefined);
    out.revision.continuity=item;
    if(item.proposal&&item.inference?.emphasis&&
        (x.options.watch||x.options.cutRecall||x.options.cutAssembly&&item.inference?.answer?.way==='joined'))
      return unknown('role-influence-withheld');
    if(item.proposal){
      const {site,focus}=item.proposal;
      const start=h.focus.at,prior=!!h.borrowed;
      h.from=start;
      h.observations++;
      if(prior&&x.options.reason)h.confirmed=(h.confirmed??0)+1;
      h.borrowed=true;
      h.box=focus.box;
      h.focus=focus;
      h.offset=[0,0];
      h.seen.push(site);
      x.generated=g.stats;
      update(x,after,focus);
      out.actual={to:site,from:start,substitution:true};
      out.status=prior?'confirmed':'contradicted';
      out.revision.next='reassign-control';
      return out;
    }
  }
  if(!m)return unknown(g.stats.cuts.length?'capacity':'identity-not-recovered');
  const did=!coincide(h.focus.at,m.to),touch=h.mode==='touch';
  const supported=touch?did:coincide(m.to,a.expected);
  const union=checkAssembly(h,before,after,m,a,x.options,cost);
  if(union)out.revision.assembly=union;
  if(union?.stop)return unknown(union.stop);
  if(a.renewal)out.revision.renewal={before:a.renewal,passed:!!supported};
  out.actual={to:m.to,from:h.focus.at,displacement:m.delta};
  out.status=supported?'confirmed':'contradicted';
  if(!supported){
    h.failures++;
    if(touch||did)return {...out,stop:'unexpected-displacement'};
    if(x.options.validity)out.revision.refusal=rejectPassage(h,before,c.d,g,x.options);
    else h.blocked.push({from:h.focus.at,d:c.d});
    h.route=null;
    out.revision.next='look-for-another-approach';
  }else{
    if(a.renewal)out.revision.renewal.applied=settlePassage(h,c.d);
    h.from=h.focus.at;
    h.observations++;
    if(!h.directions.includes(c.d))h.directions.push(c.d);
    h.box=touch?after.label(m.point).bbox:translate(h.box,m.delta);
    h.seen.push(m.to);
    h.focus=feature(after.label(m.point));
    h.mark=h.focus;
    if(h.borrowed)out.status='contradicted';
    h.borrowed=false;
    h.route=a.rest;
    if(!touch&&!a.rest?.commands.length){
      h.visits.push(a.destination);
      out.revision.next='contact-without-credit';
    }else out.revision.next=touch?'reanchor':'verify-remainder';
  }
  if(union?.apply){
    narrow(h,union);
    out.revision.primary=out.status;
    out.revision.next='recompute-on-surviving-members';
    if(out.status==='confirmed')out.status=union.verdict;
  }
  x.generated=g.stats;
  update(x,after,h.focus);
  return out;
}
export function readEffect(x,before,after,t,cost){
  if(before.w!==after.w||before.h!==after.h)return {status:'unmeasured',stop:'changed-frame'};
  if(x.law.matrix)return inspectOperation(x,after,t,cost,generation(cost,'read-influence'));
  if(x.law.layers){
    const out=confirmLayers(x.law,after,t.prediction,cost);
    if(out.status==='confirmed')update(x,after,x.law.focus);
    return out;
  }
  return reportHit(x,before,after,t.prediction,t.command,cost);
}
