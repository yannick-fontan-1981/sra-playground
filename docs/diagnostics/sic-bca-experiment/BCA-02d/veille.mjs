// One public episode. No scorer, archived rank, game, rule or policy input.
import {analyse,bindings,id} from '../BCA-02b/indices.mjs';
import {observer} from '../BCA-02c/observateur.mjs';
import {probe} from '../BCA-02c/contrepreuve.mjs';

const hit=([l,t,r,b],[x,y])=>l<=x&&x<=r&&t<=y&&y<=b;
const apart=([l,t,r,b],[x,y,u,v])=>r<x||u<l||b<y||v<t;
const inside=(a,[x,y,u,v])=>hit(a,[x,y])&&hit(a,[u,v]);
const crop=(rows,[l,t,r,b])=>rows.slice(t,b+1).map(row=>row.slice(l,r+1));
const unique=list=>list.length===1?list[0]:null;
const signature=board=>id(board.subjects.map(s=>s.source).sort());

// The bounding boxes of paths can enclose other objects. Remove regions
// occupied by the perceptual explanation before retaining outer enclosures.
function residual(view,board,sources) {
  const used=[...view.patches.map(p=>p.bbox),
    ...view.objects.filter(o=>sources.has(o.key)).map(o=>o.bbox),
    ...board?.subjects.map(s=>s.bbox)??[],...board?.ports.flatMap(p=>p.hits)??[]];
  const boxes=view.boxes.filter(p=>used.every(b=>apart(p.bbox,b)));
  return boxes.filter(p=>!boxes.some(q=>p!==q&&inside(q.bbox,p.bbox))).map(p=>({
    control:String(p.centre),box:p.bbox,appearance:id(crop(view.rows,p.bbox))
  }));
}

// Predict the contact envelope separately from the choice of a centre.
// A relief can overlap an edge while having exactly its transverse span.
function reach(v,box) {
  const [l,t,r,b]=box;
  const parts=v.objects.map(p=>p.bbox).filter(q=>{
    const [x,y,u,w]=q;
    return !apart(box,q) && !inside(box,q) && (
      (x===l && u===r && w-y<b-t) || (y===t && w===b && u-x<r-l));
  });
  return [box,...parts];
}
export function surfaces(v,phase,candidates,bank) {
  const regions=candidates.map(c=>({kind:phase==='receipt'?'back':phase==='bank'?'exit':'open',
    control:c.control,strict:c.box,wide:reach(v,c.box)}));
  for(const choice of bank?.choices??[]) {
    const boxes=v.boxes.map(p=>p.bbox).filter(b=>inside(b,choice.bbox) &&
      bank.choices.every(c=>c===choice || apart(b,c.bbox)));
    const outer=unique(boxes.filter(b=>!boxes.some(q=>q!==b&&inside(q,b))));
    regions.push({kind:'deposit',control:choice.control,strict:choice.bbox,wide:reach(v,outer??choice.bbox)});
  }
  return regions;
}
export function touched(regions,xy,broad=true) {
  return unique(regions.filter(r=>(broad?r.wide:[r.strict]).some(box=>hit(box,xy))));
}

const hold=why=>({kind:'hold',control:null,cost:0,why});
const tryAt=(kind,p,why)=>({kind,control:p.control,cost:1,why});
function decide(snapshot,omit='') {
  const {phase,plan,candidates,visited,probe:contrast}=snapshot;
  const active=candidates.filter(c=>!c.suspended);
  const changed=active.filter(c=>c.openedBefore || (omit!=='contrast' && c.changed));
  const gate=unique(changed);
  if(phase==='receipt') {
    const back=unique(active.filter(c=>c.returnedBefore))??unique(active);
    return back ? tryAt('back',back,back.returnedBefore?'same_receipt_control_restored_board':'isolated_from_sample_and_emblem')
      : hold(active.length?'rival_enclosures':'no_available_return');
  }
  if(phase==='bank') return hold(plan.answer.focus?'copy_exclude_or_passive':
    plan.answer.why==='missing_provenance'?'no_proof_exit_may_submit':plan.answer.why);
  if(phase!=='board') return hold('unidentified_view');
  const cue=unique(plan.cues);
  const known=plan.facts.some(f=>f.source===cue);
  if(omit==='requestRisk' && gate && known)
    return tryAt('open',gate,'if_header_will_hold');
  if(plan.read) return tryAt('read',plan.read,known?'preserve_another_possible_request':plan.purpose);
  if(plan.missing.length) return hold('unresolved_source_or_conflict');
  if(omit==='requireStableSample' && contrast?.proposal)
    return tryAt('read',{control:contrast.proposal},'distinct_read_may_have_changed_sample');
  if(!visited.length) return hold('no_witnessed_visit');
  if(!gate) return hold(changed.length?'rival_changes':'no_access_evidence');
  return tryAt('open',gate,gate.openedBefore?'same_control_previously_opened':'isolated_change_after_visit');
}

export function veille(initial) {
  let rows=structuredClone(initial);
  const core=observer(rows),trace=[],visits=new Set(),stops=new Set();
  const returns=new Set(),openings=new Set(),signals=new Map();
  let boardId,sources=new Set(),lastBoard,current,pending,receipt=false;
  function refresh() {
    const plan=core.before(),v=analyse(rows),b=bindings(v);
    if(b && boardId!==signature(b)) {
      boardId=signature(b);
      sources=new Set(b.subjects.map(s=>s.source));
      visits.clear(); stops.clear(); returns.clear(); openings.clear(); signals.clear();
      lastBoard=null; trace.length=0;
    }
    const phase=b?'board':plan.bank?'bank':receipt?'receipt':'other';
    const visited=[...visits];
    const scope=id([phase,plan.frame,visited.slice().sort()]);
    const boxes=phase==='other'?[]:residual(v,b,sources);
    const candidates=boxes.map(p=>{
      const key=String(p.box);
      const previous=lastBoard?.boxes.find(x=>String(x.box)===key);
      if(b && previous && previous.appearance!==p.appearance && visits.size)
        signals.set(key,{prior:lastBoard.frame,after:plan.frame,appearance:p.appearance});
      const signal=b?signals.get(key):null;
      const changed=signal?.appearance===p.appearance;
      return {...p,changed,signal:changed?signal:null,returnedBefore:returns.has(p.appearance),
        openedBefore:openings.has(p.appearance),suspended:stops.has(scope+'@'+p.control)};
    });
    if(b) lastBoard={boxes,frame:plan.frame};
    const contrast=b?probe(rows,plan,trace):null;
    const regions=surfaces(v,phase,candidates,plan.bank);
    const snapshot={plan,phase,scope,visited,candidates,probe:contrast,regions};
    const action=decide(snapshot);
    current={...snapshot,action,withoutContrast:decide(snapshot,'contrast'),
      assumingStableRequest:decide(snapshot,'requestRisk'),
      checkingSample:decide(snapshot,'requireStableSample'),
      conditionalCopy:plan.answer.focus,
      risks:phase==='bank'?['irreversible_submission','passive_display','unknown_convention']:
        phase==='board'?['locked_or_passive','request_may_change','readers_may_be_lost']:
        phase==='receipt'?['passive_display','different_destination','sample_disappears']:[]};
  }
  refresh();
  function before() {
    if(pending) throw Error('Missing return');
    return structuredClone(current);
  }
  function sent(xy) {
    if(pending) throw Error('Missing return');
    const {phase,candidates,plan,regions}=current;
    const forecast=core.sent(xy);
    const region=touched(regions,xy);
    const target=candidates.find(c=>c.control===region?.control);
    const reading=forecast.prediction.links.length>0;
    const strict=reading?'read':touched(regions,xy,false)?.kind??'unknown';
    const kind=reading?'read':region?.kind??'unknown';
    const predictions={
      read:['matching_subject_and_sample','other_or_missing_subject','inert'],
      back:['same_board','other_view','inert'],
      open:['bank_check_request_again','locked_or_display','other_view'],
      exit:['board_then_check_reader','inert','terminal_submission'],
      deposit:['credit','terminal_error','inert'],
      unknown:phase==='bank'?['inert','terminal_submission','other_view']:['inert','other_view']
    };
    const report={xy:[...xy],prior:plan.frame,kind,strict,predictions:predictions[kind],
      deadline:'next_grid',forecast};
    pending={target,report};
    return structuredClone(report);
  }
  function returned(after) {
    if(!pending) throw Error('Missing command');
    const {target,report}=pending;
    const old=current,priorBoard=boardId;
    const {xy,kind,forecast}=report;
    rows=structuredClone(after);
    const outcome=core.returned(rows);
    const b=bindings(analyse(rows)),restored=!!b && signature(b)===priorBoard;
    const bank=!!core.before().bank;
    if(outcome.link==='supported') visits.add(forecast.prediction.link.source);
    if(!outcome.changed && target && String(xy)===target.control) stops.add(old.scope+'@'+xy);
    if(kind==='back' && restored) returns.add(target.appearance);
    if(kind==='open' && bank) openings.add(target.appearance);
    receipt=!b&&!bank&&(outcome.link==='supported'||(receipt&&!outcome.changed));
    trace.push({pre:old.plan,xy,forecast,outcome});
    pending=null;
    refresh();
    const effect=!outcome.changed?'inert':restored?'board':bank?'bank':receipt?'receipt':'unclassified_change';
    const cue=unique(old.plan.cues),question=current.plan.answer.target;
    const request=kind!=='open'||!bank||!cue||!question?'unknown':question===cue?'same':'changed';
    return structuredClone({effect,request,outcome});
  }
  return {before,sent,returned};
}
