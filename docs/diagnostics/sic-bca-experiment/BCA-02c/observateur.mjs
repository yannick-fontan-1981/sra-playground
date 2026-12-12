// No game, session, target, rank, correct answer or scenario metadata.
import {observe} from '../BCA-02b/observateur.mjs';
import {analyse} from '../BCA-02b/indices.mjs';
import {compareExpectations} from '../../../../src/sic/expected-coherence.ts';

function outsideCopies(rows,board) {
  if(!board) return [];
  const {objects}=analyse(rows);
  return objects.filter(o=>board.subjects.some(s=>o.key===s.source) &&
    board.subjects.every(({bbox:[l,t,r,b]})=>{
      const [x,y,u,v]=o.bbox;
      return u<l || v<t || r<x || b<y;
    })).map(o=>({source:o.key,emblem:o.bbox}));
}

// A conditional recommendation is not authority to submit. Neither a physical
// opening nor the semantics of the header can be inferred from equality.
export function contrast(plan,blocked) {
  const {bank,facts}=plan;
  const target=bank?.requests.length===1 ? bank.requests[0] : null;
  const raw=plan.decision?.kind==='reply' ? plan.decision.control : null;
  const usable=facts.filter(f=>bank?.choices.some(c=>c.format===f.format && c.value===f.value));
  const all=facts.map(f=>f.source);
  const requested=usable.filter(f=>f.source===target);
  const other=usable.filter(f=>f.source!==target);
  const scene={links:[],requests:bank?.requests??[],choices:bank?.choices??[]};
  function choose(sources,known,mask='all') {
    if(!bank || !target) return null;
    const trial=compareExpectations({...scene,sources},known,blocked,mask);
    return trial?.kind==='reply' ? trial.control : null;
  }
  const only=[target];
  const focus=choose(only,usable);
  const existing=facts.find(f=>f.source===target);
  const matches=bank && existing?bank.choices.filter(c=>
    c.format===existing.format && c.value===existing.value).map(c=>c.control):[];
  const why=!bank?'no_bank':!target?'unclear_request':!existing?'missing_provenance':
    !matches.length?'unmatched_patch':matches.length!==1?'ambiguous_choice':
    blocked.has(matches[0])?'suspended_point':'unique_match_under_copy_convention';
  return {target,raw,focus,why,matches,
    proof:focus?structuredClone(requested[0]):null,
    // Keep the same scene and the same list of subjects when deleting facts.
    // The strict projection needs the full cohort, including unmeasured subjects.
    withoutTarget:choose(only,other),withoutOthers:choose(only,requested),
    withoutComparison:choose(only,facts,'without-value'),
    stored:all,represented:usable.map(f=>f.source)};
}

export function observer(initial) {
  const core=observe(initial),paused=new Map();
  let rows=initial,waiting=null,subjects=[],current;
  let reports=new Set();
  function refresh(witnesses=[],attempted=false) {
    const plan=core.consider();
    if(plan.board) {
      const next=plan.board.subjects.map(s=>s.source).sort();
      if(String(subjects)!==String(next)) { paused.clear(); reports.clear(); }
      subjects=next;
    }
    const blocked=paused.get(plan.frame)??new Set();
    const advice=contrast(plan,blocked);
    // A newly displayed subject can be the receipt of a read. Avoid
    // turning it into an instruction, even on a repeated identical view.
    const copies=outsideCopies(rows,plan.board);
    const key=o=>o.source+'@'+o.emblem;
    const fresh=new Set(witnesses.map(key));
    if(attempted) {
      const previous=new Set(current.copies.map(key));
      for(const copy of copies) if(!previous.has(key(copy))) fresh.add(key(copy));
    }
    reports=new Set(copies.map(key).filter(k=>fresh.has(k) || reports.has(k)));
    const cues=copies.filter(o=>!reports.has(key(o))).map(o=>o.source);
    const missing=subjects.filter(s=>!advice.stored.includes(s));
    const measure=plan.decision?.kind==='measure'?plan.decision:null;
    const goal=cues.length===1 ? cues[0] : null;
    // Preserve the raw order and gains. Only break ties if the header
    // already designates one of the missing sources.
    const best=measure?.alternatives.filter(a=>a.gain>0)??[];
    const next=best.find(a=>a.source===goal)??best[0]??null;
    const purpose=!next?null:!goal?'unmeasured_subject':next.source===goal?
      'possible_requested_value':'test_access_or_extend_coverage';
    const strictWithoutOthers=plan.bank && advice.target?compareExpectations(
      {...plan.bank,links:[],sources:subjects},
      plan.facts.filter(f=>f.source===advice.target && advice.represented.includes(f.source)),blocked):null;
    current={frame:plan.frame,bank:plan.bank,copies,cues,missing,facts:plan.facts,
      raw:plan.decision,read:next,purpose,
      answer:{...advice,strictWithoutOthers:strictWithoutOthers?.control??null},
      check:advice.focus?'request advances or credit, rival display or different convention':
        next?'new matching emblem, then check for a separate sample':'no action proposed'};
  }
  refresh();
  function before() {
    if(waiting) throw Error('Missing return');
    return structuredClone(current);
  }
  function sent(xy) {
    if(waiting) throw Error('Missing return');
    const prediction=core.predict(xy);
    const reply=current.answer.focus===String(xy);
    waiting={prediction,reply};
    return structuredClone({prediction,reply,deadline:reply || prediction.link?'next_visible_return':null});
  }
  function returned(after) {
    if(!waiting) throw Error('Missing command');
    const {reply,prediction:p}=waiting;
    const out=core.update(after);
    if(reply && !out.changed) {
      if(!paused.has(p.prior)) paused.set(p.prior,new Set());
      paused.get(p.prior).add(String(p.xy));
    }
    const local=out.measurement==='confirmed'?'provisional':out.measurement;
    const report={before:p.prior,after:out.after,changed:out.changed,link:out.link,
      local,patch:out.evidence?.pair?.value??null,reply:reply?(out.changed?'changed_only':'no_immediate_effect'):'untested',
      rejected:out.rejected,disputed:out.disputed,facts:out.facts};
    rows=after; waiting=null;
    refresh(out.evidence?.witnesses,p.links.length>0);
    return structuredClone(report);
  }
  return {before,sent,returned};
}
