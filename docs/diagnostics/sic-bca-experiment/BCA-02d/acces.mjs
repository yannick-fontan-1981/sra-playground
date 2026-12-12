// One episode. The only inputs are public stable grids and dispatched points.
import {analyse,bindings,id} from '../BCA-02b/indices.mjs';
import {observer} from '../BCA-02c/observateur.mjs';
import {probe} from '../BCA-02c/contrepreuve.mjs';

const inside=([l,t,r,b],[x,y])=>x>=l && x<=r && y>=t && y<=b;
const overlaps=([l,t,r,b],[x,y,u,v])=>l<=u && r>=x && t<=v && b>=y;
const contains=(a,[l,t,r,b])=>inside(a,[l,t]) && inside(a,[r,b]);
const signature=(rows,[l,t,r,b])=>id(rows.slice(t,b+1).map(row=>row.slice(l,r+1)));
const identity=b=>b && id([b.subjects.map(s=>s.source).sort(),b.links.map(l=>l.source).sort(),b.ports.length]);
const hit=(c,xy)=>c.hits.some(a=>inside(a,xy));

// Keep even the vetoed outer panels. Treat relief spanning the same width
// as a possible hit. The support is a prediction, not an exact hit mask.
function panels(view,board,subjects) {
  const {objects,boxes,patches,rows}=view;
  const fields=board?.subjects.map(s=>s.bbox)??[];
  const ports=board?.ports.flatMap(p=>p.hits)??[];
  const emblems=objects.filter(o=>subjects.includes(o.key));
  return boxes.filter(p=>!boxes.some(q=>q!==p && contains(q.bbox,p.bbox) &&
    !contains(p.bbox,q.bbox))).map(p=>{
    const [l,t,r,b]=p.bbox;
    const relief=objects.filter(q=>q!==p && q.bbox[0]===l && q.bbox[2]===r &&
      overlaps(p.bbox,q.bbox) && q.bbox[3]-q.bbox[1]<b-t && !contains(p.bbox,q.bbox));
    const veto=fields.some(a=>overlaps(a,p.bbox))?'subject':
      ports.some(a=>overlaps(a,p.bbox))?'linked_reader':
      patches.some(a=>overlaps(a.bbox,p.bbox))?'sample_or_choice':
      emblems.some(o=>overlaps(o.bbox,p.bbox))?'emblem_or_header':null;
    return {control:String(p.centre),box:p.bbox,hits:[p.bbox,...relief.map(q=>q.bbox)],
      pattern:signature(rows,p.bbox),veto};
  });
}

const why={
  back:'Un cadre hors du reçu peut rendre les lecteurs. Conserver le motif avant de quitter la vue.',
  reuse:'Ce motif a déjà rendu les lecteurs depuis un reçu. Vérifier les mêmes sujets.',
  open:'Le cadre indépendant a changé après une visite. Chercher les choix et relire la demande.',
  retry:'Ce centre était sans effet. Un autre sujet a été visité depuis. Tester une seule fois si cette visite a levé le verrou.',
  missing:'Le sujet annoncé manque ou la demande est ambiguë. Chercher un nouveau témoin.',
  protect:'La demande peut changer et le retour depuis les choix est incertain. Préserver une autre lecture.',
  lock:'Aucun changement local du cadre. Tester une autre visite avant de risquer une ouverture.',
  bank:'Une soumission peut être définitive. Reproduction, exclusion et affichage restent à distinguer.',
  uncertain:'Aucune commande unique suffisamment étayée.',
  probe:'La visite intermédiaire sépare les prédictions. Vérifier le premier motif avant de perdre son accès.',
  budget:'Le détour et la tentative d’ouverture dépassent le budget comparé.'
};
const checks={
  back:['same_subjects_and_readers','inert_or_other_page','terminal'],
  open:['visible_choices_and_request','locked_or_display','terminal'],
  read:['matching_emblem_and_patch','other_subject_or_no_patch'],
  probe:['same_patch','different_patch','unreadable'],
  deposit:['credit','rejection','no_change']
};
export const idea=(kind,control,reason)=>({kind,control,cost:control?1:0,
  why:why[reason],check:checks[kind]??[]});
const stop=reason=>idea('hold',null,reason);

// A sensitivity analysis can remove one premise from an immutable summary.
// No flag here describes the actual world or the correct move.
export function decide(p,omit=null) {
  const {phase,candidates,read,cues,facts}=p;
  if(phase==='bank') return stop('bank');
  if(phase==='receipt') {
    const unique=candidates.filter(c=>c.reused && omit!=='reuse');
    const options=unique.length?unique:candidates;
    return options.length===1?idea('back',options[0].control,unique.length?'reuse':'back'):stop('uncertain');
  }
  if(phase!=='board') return stop('uncertain');
  const active=candidates.filter(c=>c.changed && omit!=='change' && !(c.resume && omit==='visit'));
  const gate=active.length===1?active[0]:null;
  const served=cues.length===1 && facts.some(f=>f.source===cues[0]);
  if(read && !served) return idea('read',read.control,'missing');
  if(read && !gate) return idea('read',read.control,'lock');
  if(read && omit!=='loss') return idea('read',read.control,'protect');
  if(p.missing.length && !read) return stop('uncertain');
  return gate?idea('open',gate.control,gate.resume?'retry':'open'):stop('uncertain');
}

export function watch(initial) {
  let rows=structuredClone(initial),core=observer(rows),subjects=[],home,lastBoard=[],pending;
  const trace=[],seen=new Set(),paused=new Map(),learned=new Map();
  let current,visit=null;
  function refresh(arrival=null) {
    const p=core.before(),v=analyse(rows),b=bindings(v);
    if(b) {
      if(identity(b)!==home) {
        lastBoard=[]; seen.clear(); learned.clear(); paused.clear(); trace.length=0;
      }
      home=identity(b);
      subjects=b.subjects.map(s=>s.source);
    }
    const phase=b?'board':p.bank?'bank':home && (v.patches.length || visit?.receipt===p.frame)?'receipt':'unknown';
    const panelsNow=panels(v,b,subjects);
    const candidates=panelsNow.filter(c=>!c.veto).map(c=>{
      const old=lastBoard.find(a=>String(a.box)===String(c.box));
      const initial=old?.initial??c.pattern;
      const activation=b && old && c.pattern!==initial ?
        (old.pattern===c.pattern?old.activation:arrival):null;
      const denied=paused.get(p.frame+'@'+c.control);
      // A negative result can belong to the old visit set, even when
      // the visible frame is identical. Only relax a board-opening veto.
      const extra=denied && b && activation && denied.kind==='open'?
        [...seen].filter(s=>!denied.visits.includes(s)):[];
      const resume=extra.length?{denied,extra}:null;
      return {...c,initial,changed:!!activation,activation,...(resume?{resume}:{}),
        reused:learned.get(c.pattern)??null,paused:!!denied && !resume};
    });
    if(b) lastBoard=candidates;
    const test=b?probe(rows,p,trace):null;
    const raw={phase,frame:p.frame,panels:panelsNow,options:candidates,subjects:[...subjects],
      visits:[...seen],facts:p.facts,cues:p.cues,missing:p.missing,read:p.read,original:p.raw,
      bank:p.bank,answer:p.answer,contrast:test,candidates:candidates.filter(c=>!c.paused)};
    current={...raw,advice:decide(raw)};
  }
  refresh();
  function before() {
    if(pending) throw Error('Missing return');
    return structuredClone(current);
  }
  function sent(point) {
    if(pending) throw Error('Missing return');
    const xy=[...point],forecast=core.sent(xy),p=current;
    const matches=p.options.filter(c=>hit(c,xy));
    const panel=matches.length===1?matches[0]:null;
    const possibleDeposit=p.phase==='bank' && p.panels.some(c=>c.veto==='sample_or_choice' && hit(c,xy));
    const kind=possibleDeposit?'deposit':forecast.prediction.link?'read':!panel?null:
      p.phase==='board'?'open':['receipt','bank'].includes(p.phase)?'back':null;
    const prediction={frame:p.frame,xy,kind,panel:panel?.control??null,forecast,
      expected:checks[kind]??[],deadline:'next_visible_return',cost:1};
    pending={prediction,panel};
    return structuredClone(prediction);
  }
  function returned(next) {
    if(!pending) throw Error('Missing command');
    const {prediction,panel}=pending,{kind,xy,forecast}=prediction;
    const outcome=core.returned(rows=structuredClone(next));
    const b=bindings(analyse(rows)),sameHome=!!b && identity(b)===home;
    const back=kind==='back' && sameHome && outcome.changed;
    const bank=core.before().bank;
    const opened=kind==='open' && !!bank && outcome.changed;
    const requestSeen=opened && bank.requests.length===1;
    if(back) learned.set(panel.pattern,{from:current.frame,xy,to:outcome.after,origin:current.phase});
    if(panel && !outcome.changed && String(xy)===panel.control) {
      paused.set(current.frame+'@'+panel.control,{kind,visits:[...seen],from:current.frame,xy});
    }
    if(outcome.link==='supported') {
      seen.add(forecast.prediction.link.source);
      visit={source:forecast.prediction.link.source,from:current.frame,xy,receipt:outcome.after};
    } else if(outcome.changed && !back) visit=null;
    trace.push({xy,pre:{frame:current.frame},forecast,outcome});
    pending=null;
    refresh(back && visit && current.phase==='receipt'?{visit,back:xy,to:outcome.after}:null);
    if(back) visit=null;
    return structuredClone({outcome,back,opened,requestSeen,after:current.phase,
      result:back?'readers_restored':opened?'bank_visible':!outcome.changed?'no_visible_effect':
        kind==='deposit'?'change_only':kind==='read'?outcome.link:'other_change'});
  }
  return {before,sent,returned};
}
