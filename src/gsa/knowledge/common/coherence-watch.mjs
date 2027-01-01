// Conditional forecasts for a fixed public test. No proposal, preference,
// plan or hidden result enters the question. The later review is separate.
import {unit,move,at,contains} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {relocate,parallel,coincide,contour,feature,footprint,translate} from './effect-observation.mjs';

const contact=(box,p)=>p&&box&&contains(box,p);
const equal=(a,b)=>a.every((v,i)=>v===b[i]);
const status=(test,possible=true)=>!possible?'unknown':test?'consistent':'contradicted';
const risk={lag:1,price:1,recovery:'unknown',failure:'retain-delay-or-occlusion',
  recheck:['new-surface','observable-difference','reanchored-control']};

function anchors(scene,command,windows,g){
  if(command.p){
    const cue=contour(scene,command.p,g);
    return cue?[cue]:[];
  }
  if(!move(command.d)||!g.spend('comparisons',windows.length*scene.objects.length))return [];
  const cues=[];
  for(const b of windows){
    const matches=scene.objects.filter(t=>t.copies===1&&equal(b,t.bbox));
    if(matches.length===1)cues.push(feature(matches[0]));
  }
  return cues;
}
export function constraint(history,cue,cmd,scene,g){
  const h=history?.moved;
  if(!h||h.kind!==cue.kind||!coincide(h.to,cue.at))return;
  if(move(cmd.d)&&h.parallel){
    const step=Math.max(...h.delta.map(Math.abs));
    const box=translate(cue.box,unit[cmd.d],step);
    const ground=footprint(scene,box,g);
    if(ground===undefined)return;
    return {type:'same-step',scale:step,site:at(cue.at,unit[cmd.d],step),
      support:ground,axisChanged:cmd.d!==history.direction,
      contrasted:!ground?.uniform||ground.tones[0]!==h.revealed};
  }
  if(cmd.p&&contact(cue.box,cmd.p)&&h.addressed)
    return {type:'addressed-recurrence',site:cue.at};
}
export function expectEffect(scene,menu,cmd,windows,history,cost){
  const g=generation(cost,'anticipate');
  const envelope={work:g.stats};
  if(!menu.includes(cmd.d))return {...envelope,stop:'not-in-menu'};
  const cues=anchors(scene,cmd,windows,g);
  if(!cues.length)return {...envelope,stop:g.stats.cuts.length?'capacity':'unbound-feature'};
  const direction=move(cmd.d);
  const cue=cues.find(t=>history?.moved?.kind===t.kind&&coincide(history.moved.to,t.at))??cues[0];
  const context=constraint(history,cue,cmd,scene,g);
  const derived=!!context;
  const displaced=direction||cue.copies===1;
  const target=context?.type??(direction?'moves-on-axis':displaced?'addressed-recurrence':'same-location-change');
  const competing=direction?['still','turn-or-linked','identity-lost']:
    displaced?['rewritten-in-place','selection','occlusion']:['unchanged','different-site','delay'];
  if(g.stats.cuts.length||!g.spend('formed',1,1))return {...envelope,stop:'capacity'};
  const issue=target==='same-step'?'scope-of-motion':
    direction?'source-of-motion':displaced?'scope-of-control':'effect-of-local-contact';
  const comparison=history&&{past:history.outcome,
    sameContour:cue.kind===history.cue?.kind,
    sameExtent:cue.box[2]-cue.box[0]===history.cue?.box[2]-history.cue?.box[0]&&
      cue.box[3]-cue.box[1]===history.cue?.box[3]-history.cue?.box[1],
    sameRole:'untested'};
  g.held(cues.length+1);
  return {...envelope,version:1,source:derived?'local-and-prior':'prior',
    target,cue,scope:cues,context,comparison,rival:competing,cmd,risk,
    question:{missing:issue,ifAgrees:direction?'project-contact':'rebind-operation',
      ifDisagrees:direction?'check-support-or-other-role':'reconsider-locality',
      defer:'if-all-remaining-uses-agree',confounders:['mask','time','other-role']}};
}

function changed(scene,next,box,g){
  const [x,y,u,v]=box;
  if(!g.spend('comparisons',(u-x+1)*(v-y+1)))return;
  let n=0;
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)if(scene.rows[j][i]!==next.rows[j][i])n++;
  return n;
}
export function reviewEffect(test,s,z,cost){
  const g=generation(cost,'reconsider');
  const unknown=reason=>({work:g.stats,status:'unknown',reason});
  if(test.stop)return unknown(test.stop);
  if(!z||s.w!==z.w||s.h!==z.h)return unknown('unmeasured');
  const {cue,cmd,target,context}=test;
  const vectors=[];
  for(const t of test.scope){
    const m=relocate(t,z,g);
    if(m&&!coincide(t.at,m.to)){
      const aligned=parallel(cmd.d,m.delta);
      const f=footprint(z,t.box,g);
      vectors.push({...m,kind:t.kind,at:t.at,parallel:aligned,
        addressed:!!contact(t.box,cmd.p),revealed:f?.uniform?f.tones[0]:null});
    }
  }
  const own=vectors.find(t=>t.kind===cue.kind);
  const moved=target==='moves-on-axis'?vectors.find(v=>v.parallel)??own:own;
  const local=changed(s,z,cue.box,g),total=changed(s,z,[0,0,s.w-1,s.h-1],g);
  if(g.stats.cuts.length)return unknown('capacity');
  const continuation=moved?.to;
  const outcome=moved?'relocation':local?'rewritten':total?'distant':'silent';
  const retained=!!z.kinds.get(cue.kind)?.some(t=>coincide(t.p,cue.at));
  const result=target==='same-step'?status(coincide(context.site,continuation)):
    target==='moves-on-axis'?status(moved?.parallel):
    target==='addressed-recurrence'?status(moved?.addressed):
    status(local>0);
  // A one-frame negative is evidence about the visible prediction only.
  // Alternatives (delay, substitution or masking) remain live.
  const next=outcome==='silent'?'responsiveness-or-delay':outcome==='distant'?'source-of-linked-change':
    result==='contradicted'?'which-premise-changed':
    moved?moved.parallel?'where-motion-stops':'what-delimited-the-control':'what-persists-on-another-contact';
  const history={outcome,cue,moved,direction:cmd.d};
  return {work:g.stats,status:result,outcome,history,local,total,retained,
    next,unsettled:['incidental-correlation','goal','agency','later-effect']};
}
