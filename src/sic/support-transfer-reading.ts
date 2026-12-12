import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { actorChoiceRationale, type ActorCell as Cell, type ActorChoiceFacts } from './choice-actor-rationales.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, input, noun, renderTerm, sentences, site, type Clause } from './reasoning-english.ts';

type Actor = {ink:number;cell:Cell};
type Gate = {cell:Cell;before:boolean;after:boolean};
type Plan = {
  actor:number; partner:number; from:Cell; to:Cell; command:number; target:Cell;
  kind:'support'|'transfer'|'exchange'|'landing'|'link';
  source?:Cell; control?:Cell; opening?:Cell; visible?:boolean;
};
const equal = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n:number) => Number.isSafeInteger(n) && n >= 0;
const cell = (v:unknown):v is Cell => Array.isArray(v) && v.length === 2 && v.every(natural);
const unique = (ps:readonly Cell[]) => Array.isArray(ps) && ps.every(cell) && new Set(ps.map(p=>p.join())).size === ps.length;
const at = ([x,y]:Cell) => site(x+1,y+1);
const place = (p:Cell) => renderTerm(at(p));
const parse = (s:string) => /^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
const hash = (rows:Rows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);

// A continued leg starts at f.from. The roster still refers to the beginning
// of the plan. It can name the participants but need not locate them anymore.
function plan(c:Choice):Plan|undefined {
  if (!['actors.prepare_support_for_access','actors.test_control_link','actors.test_supported_landing'].includes(c.criterion)
    || c.invalid || c.expected || !c.capturedAt || !Array.isArray(c.evidence)) return;
  const f=c.facts as unknown as ActorChoiceFacts, here=parse(c.capturedAt.observationRef), prev=c.continuation;
  const relay=f?.relay, e=relay?.future, leg=f?.routeLeg;
  if (!here || Number(here[2])!==c.capturedAt.level || typeof f?.command!=='string' || !relay || relay.swap || relay.held || relay.passage
    || !e || e.remaining!==0 || e.command!==f.command || !cell(f.from) || !cell(f.to) || !cell(e.at) || !equal(e.target,f.to)
    || f.select!==undefined || f.contact || f.objectMove || f.alignment || f.revision || f.unsupported
    || !leg?.event || leg.actor!==f.actor || !equal(leg.from,f.from) || !cell(leg.end) || !Array.isArray(leg.gates)
    || !natural(f.index) || f.index!==c.capturedAt.stepIndex || !natural(f.planned) || f.index>=f.planned
    || !Array.isArray(f.actors) || f.actors.length!==2 || !f.actors.every(a=>a && natural(a.ink) && cell(a.cell))
    || !unique(f.actors.map(a=>a.cell)) || f.actors[0]!.ink===f.actors[1]!.ink
    || !f.actors.some(a=>a.ink===f.actor && (f.index>0 || equal(f.from,a.cell)))
    || !c.evidence.every(v=>{const t=parse(v);return t && t[1]===here[1] && Number(t[2])<=Number(here[2])
      && Number(t[3])<=Number(here[3]);})) return;
  if (f.index ? prev?.matched!==true || prev.reason!=='actor_outcome_observed' || !prev.guard
    || prev.action!==c.capturedAt.sequence || prev.observationRef!==c.capturedAt.observationRef
    : prev || !c.evidence.includes(c.capturedAt.observationRef) || !f.knownSelection || !c.evidence.includes(f.knownSelection)) return;
  const measured = (v?:string) => !!v && c.evidence.includes(v) && Number(parse(v)?.[3])<Number(here[3]);
  const common={from:f.from,to:f.to,actor:f.actor,partner:f.actors.find(a=>a.ink!==f.actor)!.ink,
    command:Number(f.command.slice(6))};
  // Bind the reading to the rationale actually selected, including its
  // earlier witness. Do not infer a missing reason from a subsequent pose.
  if (!unique(f.goals) || !unique(f.unoccupied) || !unique(relay.finalActors) || !equal(f.goals,relay.goals)
    || (f.selection && !Array.isArray(f.selection.alternatives))
    || !unique(relay.addedSupports) || !unique(relay.movedLoads) || !Array.isArray(f.directions)) return;
  const verified = (p:Plan) => {
    const original=actorChoiceRationale(f,c.evidence);
    if (original?.criterion===c.criterion && equal(original.clause,c.clause)) return p;
  };
  if (e.kind==='support') {
    // The next planned move may turn away. The immediate destination of
    // the weight comes from the push axis, independently of that next move.
    const axes=f.directions.filter(d=>d?.action===f.command), axis=axes[0]?.axis;
    if (!/^ACTION[1-4]$/.test(f.command) || axes.length!==1 || !axis || axis.length!==2
      || !measured(axes[0]?.evidence) || !measured(relay.supportKnown) || f.reflection || leg.gates.length
      || Math.abs(axis[0]!)+Math.abs(axis[1]!)!==1 || !axis.every((v:number,i:number)=>f.to![i]!-f.from[i]! === v && e.at[i]!-f.to![i]! === v)
      || !equal(e.objectFrom,[f.to]) || !equal(e.objectTo,[]) || !equal(relay.addedSupports,[e.at]) || relay.movedLoads.length) return;
    const ctrl=f.control;
    if (ctrl ? c.criterion!=='actors.test_control_link' || !ctrl.matchingAppearance || ctrl.release || ctrl.heldByObject
      || ctrl.evidence?.length!==0 || !ctrl.passages?.length || !unique(ctrl.passages) || !unique([f.from,f.to,e.at,ctrl.at])
      : c.criterion!=='actors.prepare_support_for_access') return;
    return verified({...common,kind:'support',target:e.at,control:ctrl?.at});
  }
  const reflection=f.reflection;
  if (e.kind!=='transfer' || c.criterion!=='actors.test_supported_landing' || !reflection || f.control
    || !equal(f.from,f.to) || !equal(e.at,f.from) || relay.addedSupports.length
    || !/^ACTION5$/.test(f.command) || !measured(e.evidence) || reflection.knownCommand!==e.command
    || reflection.evidence!==e.evidence || typeof reflection.visible!=='boolean'
    || !unique(reflection.landings) || !reflection.landings.length || reflection.landings.some(p=>equal(p,f.from))
    || !e.objectFrom || !e.objectTo || !unique(e.objectFrom) || !equal(e.objectTo,relay.movedLoads)
    || e.objectFrom.length!==e.objectTo.length || e.objectFrom.length>1) return;
  const target=reflection.landings[0]!, source=e.objectFrom[0], visible=reflection.visible;
  if (f.kind!=='compose_subject_with_linked_control' && (f.kind!=='compose_group_destination_after_access'
    || f.goals.length!==2 || !f.goals.every(pt=>relay.finalActors.some(a=>equal(a,pt))))) return;
  if (source) {
    if (f.kind!=='compose_group_destination_after_access') return;
    if (leg.gates.length || !unique([source,target,f.from]) || !equal(e.objectTo,[target])) return;
    if (equal(reflection.landings,[target,source])) return verified({...common,kind:'exchange',target,source,visible});
    if (reflection.landings.length===1) return verified({...common,kind:'transfer',target,source,visible});
    return;
  }
  if (reflection.landings.length!==1 || leg.gates.length>1) return;
  const gate=leg.gates[0];
  if (leg.gates.length && (!gate || !gate.open || !unique([target,f.from,gate.cell]))) return;
  if (f.kind==='compose_subject_with_linked_control') return verified({...common,kind:'link',target,opening:gate?.cell,visible});
  if (!gate && f.kind==='compose_group_destination_after_access') return verified({...common,kind:'landing',target,visible});
}

export function supportReading(c:Choice,field:'reason'|'expectation',palette:readonly string[]):string|undefined {
  const p=plan(c);
  if (!p || !palette[p.actor] || (field!=='reason' && field!=='expectation')) return;
  const actor=renderTerm(color(p.actor),palette)+' piece', key=renderTerm(input(p.command));
  const target=place(p.target), from=place(p.from);
  if (p.kind==='support') {
    const purpose=p.control ? 'to build a foothold on the way to the control at '+place(p.control)+'. Its color matches the passage markers'
      : 'to extend the crossing';
    return field==='reason'
      ? `The ${actor} is next to the weight at ${place(p.to)}. A similar push made a foothold earlier. Push ${key.toLowerCase()} now ${purpose}.`
      : `Does the ${actor} take the weight’s place at ${place(p.to)}? Look one square farther ${key.toLowerCase()}, at ${target}, for a new foothold.`;
  }
  const destination=p.kind==='exchange' ? target+' and '+place(p.source!) : target;
  const feature=p.visible ? 'The outline marks the predicted landing.' : key+' has triggered a reflection before.';
  const purpose=p.kind==='link' ? 'to test access through the passage' : 'so both pieces can reach their marked squares';
  const step=p.source ? (p.visible?'Try '+key:'Try it here')+' to move the object at '+place(p.source) : 'Try '+(p.visible?key:'it')+' here for a landing at '+target;
  if (field==='reason') return `The ${actor} is now at ${from}. ${feature} ${step} ${purpose}.`;
  const test=p.kind==='exchange' ? `Do the occupants of ${destination} swap places?`
    : p.source ? `Does the pattern at ${place(p.source)} reappear at ${target}?`
    : `What appears at ${target}?`;
  return `The ${actor} should stay at ${from}. ${test}`+(p.opening ? ` Does the passage at ${place(p.opening)} open?` : '');
}

// These visual tests require an unambiguous three-by-three tile lattice.
// Infer the offset from both actor poses, including the off-centre selector.
// A solitary pixel of the right colour does not locate a piece.
function tiles(before:Rows,after:Rows,prior:Actor[],pieces:Actor[],gates:Gate[]) {
  const w=before[0]?.length;
  if (!w || before.length!==after.length || [...before,...after].some(row=>row.length!==w || !row.every(natural))) return;
  let grid:((frame:Rows,cell:Cell)=>number[])|undefined;
  for (let l=0;l<3;l++) for (let t=0;t<3;t++) {
    const read=(frame:Rows,[x,y]:Cell)=>{
      const left=l+3*x, top=t+3*y;
      if (left+3>w || top+3>frame.length) return [];
      return [0,1,2].flatMap(j=>frame[top+j]!.slice(left,left+3));
    };
    const centred = (board:Rows,p:Actor) => {
      const tile=read(board,p.cell);
      return tile[4]===p.ink && [1,3,5,7].filter(i=>tile[i]===p.ink).length>=3
        && [0,2,6,8].every(i=>tile[i]!==p.ink);
    };
    if (!prior.every(a=>centred(before,a)) || !pieces.every(a=>centred(after,a))
      || gates.some(g=>{
        const b=read(before,g.cell), a=read(after,g.cell);
        return !a.length || (g.before===g.after ? !equal(a,b) : a[4]===b[4]);
      })) continue;
    if (grid) return;
    grid=read;
  }
  return grid;
}

type Detail = {origin?:Cell;gate?:Cell};
function observed(p:Plan,{origin,gate}:Detail):Clause {
  const piece=(ink:number)=>noun('piece',{ink});
  const moved=(ink:number,from:Cell,to:Cell)=>action('move',{subject:piece(ink),origin:at(from),
    destination:{preposition:'to',term:at(to)},tense:'past'});
  const effect:Clause[]=[p.kind==='support'?moved(p.actor,p.from,p.to)
    :action('stay',{subject:piece(p.actor),location:at(p.from),tense:'past'})];
  if (origin) effect.push(moved(p.partner,origin,p.kind==='exchange'?p.source!:p.target));
  else effect.push(action('stay',{subject:piece(p.partner),manner:'in place',tense:'past'}));
  if (p.kind==='support') {
    effect.push(action('appear',{subject:noun('pattern',{modifier:'alternating'}),location:at(p.target),tense:'past'}),
      action('remain',{subject:noun('foothold'),state:'unconfirmed'}));
  } else if (p.kind==='transfer') {
    effect.push(action('appear',{subject:noun('pattern',{location:at(p.source!)}),location:at(p.target),tense:'past'}));
  } else if (p.kind!=='landing') {
    effect.push(action('change',{subject:noun('pattern',{location:at(p.target)}),tense:'past'}));
  }
  if (gate) {
    const subject=noun('passage',{location:at(gate)});
    effect.push(p.opening?action('open',{subject,tense:'past'})
      :action('stay',{subject,state:p.kind==='link'?'closed':'open',tense:'past'}));
  }
  if (p.control) effect.push(action('remain',{subject:noun('effect',{of:noun('control',{location:at(p.control)})}),state:'unconfirmed'}));
  return sentences(...effect);
}

export function supportReturn(c:Choice,r:DirectionalReturn,
  {before,after,frames}:{before:Rows;after:Rows;frames?:readonly Rows[]}):Clause|undefined {
  const p=plan(c), g=r.nativeCheck, m=g?.observationFacts;
  if (!p || !g?.observationRef || g.family!=='sic_observed_actor_composition' || g.matched!==true
    || g.reason!=='actor_outcome_observed' || m?.kind!=='relay_pair' || r.gameOver || r.restart || r.clickPosition
    || r.command!==p.command || r.sequence!==c.capturedAt.sequence+1
    || r.fromLevel!==c.capturedAt.level || r.toLevel!==r.fromLevel
    || m.beforeRef!==c.capturedAt.observationRef || m.afterRef!==g.observationRef
    || !Array.isArray(m.prior) || !Array.isArray(m.pieces) || !Array.isArray(m.gates)
    || !before?.length || !after?.length || !frames?.length || frames.length!==r.frameCount || !equal(frames.at(-1),after)) return;
  const b=parse(c.capturedAt.observationRef)!, a=parse(g.observationRef);
  if (!a || a[1]!==r.sessionId || b[1]!==r.sessionId || a[2]!==b[2] || Number(a[3])!==Number(b[3])+1
    || b[4]!==hash(before) || a[4]!==hash(after) || b[4]===a[4]) return;
  const prior=m.prior as Actor[], pieces=m.pieces as Actor[], gates=m.gates as Gate[];
  if (![prior,pieces].every(list=>list.length===2 && list.some(v=>v?.ink===p.actor) && list.some(v=>v?.ink===p.partner)
      && unique(list.map(v=>v.cell))) || !gates.every(v=>v && typeof v.before==='boolean' && typeof v.after==='boolean')
    || !unique(gates.map(v=>v.cell)) || gates.some(v=>v.before!==v.after && (!v.after || !equal(v.cell,p.opening)))) return;
  const first=(ink:number)=>prior.find(v=>v.ink===ink)!.cell, last=(ink:number)=>pieces.find(v=>v.ink===ink)!.cell;
  if (!equal(first(p.actor),p.from) || !equal(last(p.actor),p.to)) return;
  const read=tiles(before,after,prior,pieces,gates);
  if (!read) return;
  const old=read(before,p.target), now=read(after,p.target);
  if (!now.length || equal(old,now)) return;
  const start=first(p.partner), end=last(p.partner);
  if (p.kind==='transfer' ? !equal(m.shift,{from:p.source,to:p.target}) : !!m.shift) return;
  if (p.kind==='landing' || p.kind==='exchange') {
    if (equal(start,end) || !equal(end,p.kind==='exchange'?p.source:p.target)) return;
    if (p.kind==='exchange') {
      // The destination is partly hidden under the departing piece.
      // Confirm a change there without naming the obscured object.
      if (!equal(start,p.target) || now[4]===p.partner || read(before,end)[4]===p.partner) return;
    } else if (read(after,start)[4]===p.partner || old[4]===p.partner) return;
    return observed(p,{origin:start});
  }
  if (!equal(start,end) || equal(start,p.target)) return;
  if (p.kind==='support') {
    const weight=read(before,p.to);
    if (weight[4]===weight[0] || !weight.every((v,i)=>i===4 || v===weight[0])
      || !old.every(v=>v===old[0]) || now[0]===now[1] || now[1]!==weight[0]
      || !now.every((v,i)=>v===now[i%2]) || read(after,p.from)[4]===p.actor) return;
    if (p.control) {
      const ctrl=(c.facts as unknown as ActorChoiceFacts).control!;
      if (!ctrl.passages.every(pt=>gates.some(g=>equal(g.cell,pt) && !g.before && !g.after))) return;
    }
    return observed(p,{gate:gates.length===1 && gates[0]!.after ? gates[0]!.cell : undefined});
  }
  if (p.kind==='transfer') {
    if (!equal(read(before,p.source!),now) || equal(read(after,p.source!),now)) return;
    return observed(p,{});
  }
  // The payload has no individual track. Only report the changed pattern
  // and the independently observed gate. A predicted opening alone is weak.
  const gate=gates[0];
  if (gates.length!==1 || !gate || gate.before || gate.after!==!!p.opening
    || (p.opening && !equal(gate.cell,p.opening)) || old[4]===now[4]) return;
  return observed(p,{gate:gate.cell});
}

export function supportResultText(c:Choice,clause:Clause,palette:readonly string[]):string|undefined {
  if (clause?.kind!=='sentences') return;
  const p=plan(c);
  if (!p || !palette[p.actor] || !palette[p.partner]) return;
  const peer=clause.clauses[1], last=clause.clauses.at(-1);
  const pos=peer?.kind==='action' && peer.origin;
  const entry=last?.kind==='action' && last.subject?.kind==='noun' && last.subject.head==='passage' && last.subject.location;
  const origin:Cell|undefined=pos && pos.kind==='site' ? [pos.column-1,pos.row-1] : undefined;
  const gate:Cell|undefined=entry && entry.kind==='site' ? [entry.column-1,entry.row-1] : undefined;
  if (!!origin!==(p.kind==='exchange'||p.kind==='landing') || (origin && !unique([origin,p.from]))
    || (p.kind==='exchange' && !equal(origin,p.target)) || (p.kind==='landing' && equal(origin,p.target))
    || (p.kind==='link' && (!gate || (p.opening && !equal(gate,p.opening))))
    || (gate && (!cell(gate) || !['support','link'].includes(p.kind) || p.control))
    || !equal(clause,observed(p,{origin,gate}))) return;
  const active=renderTerm(color(p.actor),palette)+' piece', other=renderTerm(color(p.partner),palette)+' piece';
  const target=place(p.target);
  if (p.kind==='support') {
    const onward=p.control ? 'The matching passages stayed closed. The control has yet to be tested.'
      : (gate ? 'The passage at '+place(gate)+' stayed open. ' : '')+'Stepping on the new pattern would test whether it holds.';
    return `The ${active} reached ${place(p.to)}. A checkered pattern appeared at ${target}. ${onward}`;
  }
  const fixed=`The ${active} stayed at ${place(p.from)}. `;
  if (p.kind==='transfer') return fixed+`The pattern from ${place(p.source!)} appeared at ${target}. Its new position fits the plan, but passage access is still unverified.`;
  if (p.kind==='link') return `Both pieces stayed in place. The pattern changed at ${target}. The passage at ${place(gate!)} `
    +(p.opening?'opened. The route can now approach the crossing.':'stayed closed. The route still needs a way through.');
  const moved=`The ${other} moved from ${place(origin!)} to ${place(p.source??p.target)}. `;
  return fixed+moved+(p.kind==='exchange' ? 'The vacated square changed too. The object’s landing there is still unconfirmed.'
    : 'This confirms the predicted landing for the next part of the route.');
}
