import { choiceReasonClause, type CapturedChoiceRationale } from './choice-rationale.ts';
import { renderSentence, renderTerm, type Clause, type Term } from './reasoning-english.ts';

type Act = Extract<Clause,{kind:'action'}>;
type Cell = Extract<Term,{kind:'site'}>;
const verb = <V extends Act['verb']>(c: Clause | undefined, v: V): c is Act & { verb: V } => c?.kind === 'action' && c.verb === v && !c.negative;
function cell(term?: Term): Cell | undefined {
  if (term?.kind === 'list' && term.items.length === 1) return cell(term.items[0]);
  if (term?.kind === 'noun') return cell(term.location);
  if (term?.kind === 'site' && term.unit === 'cell' && [term.column,term.row].every(n => n>0 && Number.isSafeInteger(n))) return term;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = (p: Cell) => renderTerm(p);
const route = (p: Cell, q: Cell) => at(p) + ' to ' + (p.row === q.row ? 'column ' + q.column
  : p.column === q.column ? 'row ' + q.row : at(q));
const held = (q: CapturedChoiceRationale) => q.continuation?.matched === true
  && q.continuation.observationRef === q.capturedAt.observationRef && q.continuation.action === q.capturedAt.sequence;
const inputOf = (t?: Term) => t?.kind === 'input' && !t.point ? renderTerm(t) : undefined;

// Count row and column differences separately. Neither the cost nor
// the distance in a picture tells us how many moves the path requires.
function approach(q: CapturedChoiceRationale, c: Clause) {
  const {walk,active,target,travelGrid:g} = q.facts as {
    walk?: {from:number[];to:number[];command:string;pitch:number;phase:number[]};
    active?: {cell:string;goal:boolean};target:string;travelGrid?:{pitch:number;phase:number[]}
  };
  if (!walk || !g || !active?.goal || active.cell!==target || !/^\d+,\d+$/.test(target)
    || !Number.isSafeInteger(g.pitch) || g.pitch<1 || g.pitch!==walk.pitch || !same(g.phase,walk.phase)
    || !Array.isArray(walk.from) || !Array.isArray(walk.to) || !Array.isArray(g.phase)) return;
  const point = (v:number[]) => cell({kind:'site',column:1+(v[0]!-g.phase[0]!)/g.pitch,row:1+(v[1]!-g.phase[1]!)/g.pitch,unit:'cell'});
  const from=point(walk.from), to=point(walk.to), goal=point(target.split(',').map(Number));
  if (!from || !to || !goal || c.kind!=='sentences' || c.clauses.length!==2) return;
  const dist=(a:Cell,b:Cell)=>Math.abs(a.column-b.column)+Math.abs(a.row-b.row);
  if (dist(from,to)!==1 || dist(to,goal)+1!==dist(from,goal)) return;
  const [move,next]=c.clauses;
  if (verb(move,'move') && move.tense==='past' && move.subject?.kind==='noun' && move.subject.modifier==='controlled'
    && same(cell(move.origin),from) && same(cell(move.destination?.term),to)) {
    if (same(to,goal) && verb(next,'test') && same(cell(next.origin),to))
      return 'The controlled piece moved from '+route(from,to)+', reaching the mark. This landing alone does not establish access beyond it.';
    if (same(to,goal) || !verb(next,'require') || !same(cell(next.destination?.term),goal)) return;
    const dx=goal.column-to.column, dy=goal.row-to.row;
    const gap=(n:number,a:string,b:string)=>Math.abs(n)+' '+(Math.abs(n)===1?a:b);
    const offset=[dy && gap(dy,'row','rows')+(dy<0?' above':' below'),dx && gap(dx,'column','columns')+(dx<0?' to the left':' to the right')].filter(Boolean).join(' and ');
    return 'The controlled piece moved from '+route(from,to)+'. The mark at '+at(goal)+' now lies '+offset+'.';
  }
  const p=q.continuation;
  if (held(q) && p?.reason==='walk_confirmed' && p.guard==='observed_walk_still_available'
    && same(c,choiceReasonClause(q)) && verb(next,'move') && verb(next.purpose,'approach')
    && same(cell(next.purpose.object),goal) && same(cell(next.destination?.term),to)
    && next.subject?.kind==='input' && 'ACTION'+next.subject.command===walk.command) {
    return 'Action '+p.action+' confirmed the last step. Use '+renderTerm(next.subject)+' to reach '+at(to)
      +' and approach the mark at '+at(goal)+' before trying an unconfirmed landing.';
  }
}

function relay(q: CapturedChoiceRationale, c: Clause) {
  const {priorContact,leg} = q.facts;
  if (!leg || typeof priorContact!=='string' || !q.evidence.includes(priorContact)
    || !same(c,choiceReasonClause(q)) || q.clause.kind!=='sentences' || q.clause.clauses.length!==3) return;
  const [first,second,last]=q.clause.clauses;
  if (verb(first,'keep') && first.manner==='in place' && verb(first.purpose,'transfer') && first.purpose.tense==='can'
    && verb(second,'select') && verb(second.purpose,'reach') && verb(last,'push')) {
    const parked=cell(first.object), remote=cell(first.purpose.destination?.term), fire=inputOf(first.purpose.subject);
    const peer=cell(second.object), stance=cell(second.purpose.object), start=cell(last.origin), end=cell(last.destination?.term);
    if (!q.continuation && parked && remote && fire && peer && stance && start && end)
      return 'Keep the piece at '+at(parked)+' in place for a possible '+fire+' transfer to '+at(remote)+'. Select its partner at '
        +at(peer)+'. From '+at(stance)+', push the object from '+route(start,end)+'.';
  }
  if (held(q) && q.continuation?.reason==='push_pose_confirmed' && q.continuation.guard==='spatial_premise_confirmed'
    && verb(first,'push') && verb(second,'use') && second.object?.kind==='noun' && second.object.modifier==='vacated'
    && verb(second.purpose,'reach') && verb(last,'transfer') && last.tense==='may') {
    const parked=cell(last.object), remote=cell(last.destination?.term), fire=inputOf(last.subject);
    const next=cell(second.purpose.object),start=cell(first.origin),end=cell(first.destination?.term),cmd=inputOf(first.instrument);
    if (parked && remote && fire && next && start && end && cmd)
      return 'After action '+q.continuation.action+', '+cmd+' should push the object from '+route(start,end)
        +'. Move through the vacated cell to '+at(next)+'. From there, '+fire+' may transfer the waiting piece from '+at(parked)+' to '+at(remote)+'.';
  }
}

// Group only the fixed checks. Each movement retains its own subject and
// origin. A shared axis is implicit only within a single origin/end pair.
function follow(c: Extract<Clause,{kind:'sentences'}>,palette: readonly string[]) {
  const [head,...moves]=c.clauses;
  if (!verb(head,'verify') || head.object?.kind!=='pair' || head.object.right.kind!=='count'
    || head.object.right.head!=='mark' || head.object.right.modifier!=='held'
    || !moves.some(m=>verb(m,'follow') && m.object?.kind==='noun' && m.object.head==='support')) return;
  const parts=[renderSentence(head,palette)];
  for (const m of moves) {
    if (m.kind==='test') { parts.push(renderSentence(m,palette)); continue; }
    if (!verb(m,'follow') || m.object?.kind!=='noun' || m.destination?.preposition!=='to') return;
    const p=cell(m.object),t=cell(m.destination.term);
    if (!p || !t || same(p,t)) return;
    parts.push('Follow the '+m.object.head+' at '+route(p,t)+'.');
  }
  return parts.join(' ');
}

function carry(q: CapturedChoiceRationale,c: Extract<Clause,{kind:'sentences'}>,palette:readonly string[]) {
  const {witness,supportRef,direction,reader,bridge,returnToMark,previousCarry,previousRelease,access}=q.facts as {
    witness?:string;supportRef?:string;direction?:{ref:string};reader?:{mirror?:{ref:string};mobile?:Record<string,string>};
    bridge?:{controls?:string[];linked?:boolean};returnToMark?:{mark:string};previousCarry?:string;
    previousRelease?:Term;access?:{ref:string};
  };
  const motion=q.criterion==='carry.reuse_measured_reflection'?reader?.mirror:direction;
  if (!bridge || !reader || !witness || !supportRef || !motion
    || ![witness,supportRef,motion.ref,...Object.values(reader.mobile??{})].every(ref=>q.evidence.includes(ref))) return;
  if (same(q.expected,c)) return follow(c,palette);
  const phrase=(v:Clause)=>renderSentence(v,palette);
  const source=q.clause;
  if (source.kind!=='sentences') return;
  if (!same(c,choiceReasonClause(q))) {
    // The finding comes from two re-read boards. Releasing one piece
    // alone cannot justify counting the other marks as empty.
    const [reached,moved,empty]=c.clauses;
    const {before,step,grid,marks} = q.facts as {
      before?:{bodies:string[]};step?:{after?:{actor:string;bodies:string[];hazards:string[]}};
      grid?:{phase:number[];pitch:number};marks?:Record<string,unknown>
    };
    const end=step?.after, selected=bridge.controls;
    if (!returnToMark || !selected || selected.length<2 || new Set(selected).size!==selected.length || bridge.linked
      || !before || !end || !grid || !marks || !Array.isArray(end.hazards) || !Array.isArray(end.bodies)
      || !Array.isArray(before.bodies) || !before.bodies.includes(returnToMark.mark) || !selected.includes(returnToMark.mark)
      || !selected.every(k=>marks[k] && k!==end.actor && !end.bodies.includes(k) && !end.hazards.includes(k))
      || c.clauses.length!==3 || !verb(reached,'reach') || reached.tense!=='past' || !verb(moved,'move')
      || moved.tense!=='past' || !verb(empty,'be') || empty.state!=='empty') return;
    const location=cell(empty.subject);
    if (!location || !Array.isArray(grid.phase) || !(grid.pitch>0) || returnToMark.mark!==
      [grid.phase[0]!+(location.column-1)*grid.pitch,grid.phase[1]!+(location.row-1)*grid.pitch].join()) return;
    return phrase(reached)+' '+phrase(moved)+' The piece left the mark at '+at(location)+'. All '+selected.length+' selected marks are now empty.';
  }
  const p=q.continuation;
  if (p && (!held(q) || p.reason!=='local_carry_witnessed' || p.guard!=='local_carry_premises_witnessed')) return;
  const [a,b,d]=source.clauses;
  const last=source.clauses.at(-1);
  if (!p && source.clauses.length===3) {
    if (verb(a,'carry') && verb(b,'reach') && b.tense==='may' && d?.kind==='link' && d.relation==='while'
      && verb(d.lead,'test') && verb(d.follow,'remain') && d.follow.state==='occupied') {
      const from=cell(a.object),to=cell(a.destination?.term),outline=cell(b.object),gate=cell(d.lead.destination?.term);
      const fixed=cell(d.follow.subject), cmd=inputOf(a.subject);
      if (from && to && outline && gate && fixed && cmd && a.object?.kind==='noun' && a.object.head==='piece')
        return cmd+' can carry the piece from '+at(from)+' onto the mark at '+at(to)+'. The outline may reach the mark at '+at(outline)
          +'. Test the passage at '+at(gate)+' while '+at(fixed)+' stays occupied.';
    }
    if (access && access.ref===q.capturedAt.observationRef && a?.kind==='link' && a.relation==='although'
      && verb(a.lead,'be') && a.lead.state==='open' && verb(a.follow,'stay') && a.follow.destination?.preposition==='beside'
      && verb(b,'begin') && verb(d,'move')) {
      const gate=cell(a.lead.subject), mark=cell(a.follow.destination.term), start=cell(b.origin);
      const from=cell(d.object),to=cell(d.destination?.term),cmd=inputOf(d.subject);
      if (gate && mark && start && from && to && cmd)
        return 'The passage at '+at(gate)+' is open even with the outline at '+at(start)+', beside the mark at '+at(mark)
          +'. To start the crossing, '+cmd+' should move the support from '+route(from,to)+'.';
    }
  }
  if (!p) return;
  if (last?.kind==='link' && last.relation==='when' && verb(last.lead,'open') && last.lead.tense==='may'
    && verb(last.follow,'be') && last.follow.state==='occupied') {
    const gate=phrase(last);
    if (verb(a,'free') && returnToMark && a.manner==='temporarily' && verb(a.purpose,'align'))
      return phrase(a)+' '+gate;
    if (previousRelease && verb(a,'be') && a.state==='empty' && verb(b,'align') && same(cell(a.subject),previousRelease)) {
      const free=cell(a.subject);
      if (free) return 'Action '+p.action+' left the mark at '+at(free)+' empty. '+phrase(b)+' '+gate;
    }
    if (previousCarry==='positions' && verb(a,'carry') && verb(b,'release') && b.tense==='would' && d===last)
      return 'Action '+p.action+' confirmed the positions. '+phrase(a)+' The next move would release it. '+gate;
    if (previousCarry==='positions' && (verb(a,'carry') || a?.kind==='link' && verb(a.lead,'free')))
      return 'Action '+p.action+' confirmed the positions. '+phrase(source);
    if (previousCarry==='support' && verb(a,'carry') && a.destination?.preposition==='onto')
      return 'Action '+p.action+' positioned the support. '+phrase(source);
  }
  if (d?.kind==='link' && d.relation==='while' && verb(d.lead,'stay') && d.lead.state==='open'
    && verb(d.follow,'remain') && d.follow.state==='occupied') {
    const gate=cell(d.lead.subject),mark=cell(d.follow.subject);
    if (!gate || !mark) return;
    if (verb(a,'move') && same(cell(a.destination?.term),gate) && verb(b,'prepare') && inputOf(a.subject))
      return 'Action '+p.action+' kept the mark at '+at(mark)+' occupied. '+inputOf(a.subject)+' should take the outline into the passage at '
        +at(gate)+' while that mark remains occupied. '+phrase(b);
    if (verb(a,'use') && verb(a.purpose,'reach') && same(cell(a.purpose.object),gate) && verb(b,'match') && inputOf(a.object))
      return 'Action '+p.action+' confirmed the positions. The measured reflection predicts a '+inputOf(a.object)
        +' landing in the passage at '+at(gate)+'. It should stay open while the mark at '+at(mark)+' remains occupied.';
  }
}

export function relayCarryReading(q: CapturedChoiceRationale, c: Clause, palette: readonly string[]): string | undefined {
  if (c.kind!=='sentences' || !q.expected || !q.evidence.length) return;
  if (q.criterion==='travel.reach_mark_before_contact') return approach(q,c);
  if (q.criterion==='prepared.reach_contact_stance' || q.criterion==='prepared.prepare_object_displacement') return relay(q,c);
  if (q.criterion.startsWith('carry.')) return carry(q,c,palette);
}
