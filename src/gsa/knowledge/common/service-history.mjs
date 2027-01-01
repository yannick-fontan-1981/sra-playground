// Episode-local method induction. The source is a failed unranked
// placement and a successful, observed delivery on the same opening.
// The separate anticipatory control only needs compatible observations.
// No incumbent proposal or execution trace is consulted.
import {axial,access,conversion} from './access-effects.mjs';
import {passageUse,materialUse} from './access-checks.mjs';
import {buildLineage,applies} from './lineage.mjs';
import {canonical,immutable} from './knowledge.mjs';

const roles={role:'contact-effect',need:'continuing-passage',contrast:'measured-comparison'};
const demand='establish-a-continuing-passage';
const action='prioritize-bounded-decomposition';
const baseGuards=[['need','simultaneous',true],['role','translation',true]];
const avoid=[['contrast','disputed',true]];
const op=(effect,terms)=>({form:'project',effect,input:Object.values(roles),output:[demand],
  limit:1,interrupt:'unsupported-transfer',terms});
export const parent=immutable({
  key:'continuous-delivery',revision:1,origin:'declared',category:'metacognition',
  functions:['reasoning','mobilization'],roles,effect:demand,status:'admitted',links:[],
  conditions:{necessary:baseGuards,exclude:avoid,sufficient:[],supposed:[],unknown:[]},
  invariants:['confirm-final-route','respect-search-budget'],forecast:'maintained-access',
  failures:['apparent-support','late-barrier'],resources:['placement-search'],
  holds:['same-participant-law'],sideEffects:['misallocated-search'],
  time:'one-world',release:'different-obligation',operation:op(demand,['unranked-before-ranked']),
  scope:{verified:[],assumed:['stable-contact'],open:['cross-world-use'],exceptions:[]},
  evidence:[],revisionRule:'suspend-on-contradiction'
});

// Create a tested specialization, never an automatically admitted rule.
// Scope is a correspondence of roles. Count, layout and positions may vary.
export function restriction(e,anticipate=false){
  if(!(Math.abs(e?.motion)===1&&e.passage&&e.conversion&&e.completed&&(e.lost>0||anticipate)))return;
  const tested=e.lost>0;
  const basis=tested?'earlier-cut':'early-analogy';
  return immutable({...parent,key:'observed-order-of-delivery',origin:'induced',status:'tested',
    effect:action,links:[{kind:'specializes',key:parent.key,revision:1,
      roles:{role:'role',need:'need',contrast:'contrast'}}],
    conditions:{...parent.conditions,necessary:[...baseGuards,['role','appearance',true],
      ['role','direction',e.motion],['contrast','measured',true]]},
    operation:op(action,['decompose-before-unranked']),
    scope:{...parent.scope,verified:['contact-then-use','occupation-then-entry',...(tested?[basis]:[])],
      assumed:[...parent.scope.assumed,...(tested?[]:[basis])]},
    evidence:[{group:'confirmed-episode',kind:'for',before:tested?'unranked-cut':'public-conversion',
      after:'placement-and-passage',cost:e.lost??0}]});
}

function direction(x){
  const d=x?.laws?.[0];
  if(d?.length!==1||x.laws.length!==1)return;
  const r=d[0],p=r.from?.[0];
  return r.translation&&r.axial&&!r.area&&Math.abs(p)===1&&r.to?.[0]===p+1?p:undefined;
}
function tag(g,s,c,gate){
  const sample=a=>{
    const field=new Set(a.map(i=>g.m.cells[i].code));
    return field.size===1?[...field][0]:null;
  };
  const signs=[sample(s.agents),sample(s.crates),sample(c.plates),sample([gate])];
  if(signs.some(t=>!t)||new Set(signs).size!==signs.length)return;
  return canonical([g.m.stride,signs]);
}

export function induction(options={}){
  let saved,trial,annotation;
  function begin(x,cost){
    trial=annotation=undefined;
    const g=x.m.g,s=x.report.state;
    if(s.agents.length!==1||s.threats.length||s.mirrors.length||!s.crates.length||
        g.gates.length!==1||g.conditions.length!==1)return;
    const c=g.conditions[0],barrier=g.gates[0];
    if(barrier.open||barrier.reversed||!c.plates.length||c.linked.length!==1||c.linked[0].i!==barrier.i)return;
    const stride=g.m.stride;
    if(stride>24||cost.available<10||!cost.assess(2,(s.crates.length+c.plates.length+2)*stride*stride))return;
    const form=tag(g,s,c,barrier.i);
    if(!form)return;
    const motion=direction(x.report);
    trial={g,form,motion,sites:c.plates.slice(),gate:barrier.i,rows:[],step:0};
    const same=saved?.form===form;
    const values={role:{translation:!!motion,appearance:same,direction:motion??0},
      need:{simultaneous:c.op==='all'},contrast:{measured:!!saved,disputed:!!saved?.disputed}};
    if(options.exactGeometry){
      const layout=canonical([x.report.pool,s.agents,s.crates,x.report.marks]);
      trial.layout=layout;
      if(saved?.layout!==layout)values.role.appearance=false;
    }
    let prefer=false;
    if(saved&&cost.available>=10&&cost.assess(2,12)){
      prefer=options.direct?applies(saved.rule,values).status==='true':
        saved.graph.request({effect:demand,roles:Object.values(roles),values},{admit:true,flat:!!options.flatStudy})
          .offers.some(t=>t.effect===action);
    }
    const applicable=values.need.simultaneous&&values.role.translation;
    const use=applicable&&(options.forcedOrder||prefer&&!options.observeOrder);
    trial.use=!!use;
    annotation={available:!!saved,same:!!same,prefer,use:!!use};
    if(saved)annotation.basis=saved.rule.evidence[0].before;
    trial.start=annotation;
  }
  function observe(x,before,after,receipt,r,cost){
    if(!trial||trial.g!==x.m.g||trial.stopped)return;
    const {g,rows}=trial;
    if(!r.actual||r.status!=='confirmed'||r.obscured?.some(t=>t.used)||rows.length>=160){
      trial.stopped='unmeasured';
      return;
    }
    const a=receipt.view.from,b=r.actual;
    const units=(7+b.bridges.length+2*Number(a.crates.length!==b.crates.length))*g.m.stride**2;
    if(!cost.assess(0,units+2*(a.crates.length+b.crates.length))){trial.stopped='cost';return}
    const shift=axial(g,a,b);
    if(shift){
      if(shift.final!==shift.initial+1||trial.motion&&trial.motion!==shift.initial)trial.stopped='different-law';
      else {trial.motion=shift.initial;trial.translation=true}
    }
    rows.push({before:before.rows,after:after.rows,a,b,supports:r.supports?.map(t=>t.site)??[]});
  }
  function choice(p){
    if(!trial)return;
    if(trial.step)annotation=undefined;
    if(!p?.project||p.lack){trial.stopped='missing-project';return}
    if(trial.step){
      if(!p.project.revalidated)trial.stopped='revised';
      return;
    }
    const match=p.attempts?.find(a=>a.services?.length===p.project.steps.length)?.services;
    const first=match?.stages[0];
    if(!first){
      if(options.priorEvidence&&p.forecasts.some(f=>f.change==='pooled-contact'))
        trial.span=p.project.steps.length;
      return;
    }
    trial.motion??=first.approach?.binding?.polarity;
    trial.span=p.project.steps.length;
    trial.lost=first.cut?first.expanded:0;
    trial.decomposed=!!(first.approach?.found||first.dependencies?.found||first.joint?.found);
    trial.prioritized=first.priority==='decomposed';
    trial.recovered=!!first.recovered;
  }
  function feedback(r){
    if(!trial)return;
    const t=trial;
    t.step++;
    if(!r.credit){
      if(r.outcome!=='confirmed'||!r.continued)t.stopped='broken-continuation';
      return;
    }
    const completed=!t.stopped&&(t.decomposed||options.priorEvidence)&&
      t.step===t.span&&t.step===t.rows.length+1;
    const conclusion={completed:!!completed,measurements:t.rows.length,lost:t.lost??0};
    if(t.stopped)conclusion.reason=t.stopped;
    if(completed){
      const change=(options.direct?materialUse:conversion)(t.g,t.rows).live;
      const evaluate=options.direct?passageUse:access;
      const held=evaluate(t.g,t.rows,t.sites,t.gate);
      const temporary=!options.onlyCargo&&evaluate(t.g,t.rows,t.sites,t.gate,true);
      const opening=held??temporary;
      if(opening)conclusion.occupancy=held&&temporary?'underdetermined':held?'cargo':'including-actor';
      if(t.translation)conclusion.observedMotion=t.motion;
      if(change)conclusion.conversion=[change.changed,change.enter,change.leave];
      if(opening)conclusion.passage=[opening.changed,opening.entered];
      const rule=restriction({...conclusion,motion:t.translation?t.motion:null,
        conversion:!options.ignorePayment&&conclusion.conversion,
        passage:!options.ignorePassage&&conclusion.passage},options.priorEvidence);
      if(rule&&!options.forgetStudy&&(!saved||conclusion.lost>0)){
        const graph=options.direct?undefined:buildLineage([parent,rule]);
        saved={form:t.form,rule,graph,...options.exactGeometry&&{layout:t.layout}};
        conclusion.learned=true;
      }
    }
    if(t.use&&t.prioritized&&saved&&(!completed||t.recovered||!conclusion.passage)){
      saved.disputed=true;
      conclusion.suspended=true;
    }
    annotation={...t.start,conclusion};
    trial=undefined;
  }
  return Object.freeze({begin,observe,choice,feedback,
    boundary(){trial=annotation=undefined},
    commit(aligned){if(trial&&!aligned)trial.stopped='external-choice'},
    preferred:()=>!!options.plainOrder||!!trial?.use&&!trial.stopped,
    receipt:()=>annotation&&structuredClone(annotation)});
}
