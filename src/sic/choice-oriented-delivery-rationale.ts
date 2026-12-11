import { choiceRationale } from './choice-rationale.ts';
import type { DeliveryChoiceFacts as BaseFacts } from './choice-delivery-rationales.ts';
import { action, cellGroup, check, compareTerms, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
type Cell=readonly [number,number];
export type DeliveryChoiceFacts=BaseFacts & { currentPartInk?:number; partExpectation?:'projected'|'unchanged'; withdrawnContact?:Cell;
  routeParts?: readonly { site: Cell; ink: number|null }[];
  revisionDetail?: { kind: 'rest_check'; site: Cell } | { kind: 'unconfirmed_carrier' | 'unexpected_border' };
  transfer?:NonNullable<BaseFacts['transfer']> & { receivingContact?:Cell } };
const at=(cell:Cell)=>site(cell[0]+1,cell[1]+1);
const cmd=(value:string)=>input(Number(value.replace('ACTION','')));
const target=(name:'piece'|'receiver'|'control'|'contact'|'landing'|'support'|'site'|'position',cell?:Cell):Term=>noun(name,{...(cell?{location:at(cell)}:{})});
const direction=([x,y]:Cell)=>x>0?'rightward' as const:x<0?'leftward' as const:y>0?'downward' as const:'upward' as const;
const locatedPart=(f:DeliveryChoiceFacts,p:Cell)=>noun('piece',{location:at(p),...(f.currentPartInk===undefined?{}:{with:noun('border',{ink:f.currentPartInk})})});
const same=(a:Cell,b:Cell)=>a[0]===b[0]&&a[1]===b[1];
const controlled=(f:DeliveryChoiceFacts)=>noun('carrier',{modifier:'controlled',location:at(f.pose)});
const inFrontOf=(subject:Term,carrier:Term):Clause=>action('be',{subject,
  destination:{preposition:'in',term:{kind:'noun',head:'front',of:carrier}}});
type PartRevision=readonly [Cell,number|null];
function partRevisions(value:unknown):readonly PartRevision[]|undefined {
  if(!Array.isArray(value)||!value.length)return;
  if(!value.every(item=>Array.isArray(item)&&item.length===2&&Array.isArray(item[0])&&item[0].length===2
    &&item[0].every((n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0)
    &&(item[1]===null||typeof item[1]==='number'&&Number.isSafeInteger(item[1])&&item[1]>=0)))return;
  const cells=value.map(item=>item[0].join(','));
  return new Set(cells).size===cells.length?value as unknown as readonly PartRevision[]:undefined;
}
const locatedCell = (p: unknown): p is Cell => Array.isArray(p) && p.length === 2
  && p.every(n => Number.isSafeInteger(n) && n >= 0);
function revisionClauses(f:DeliveryChoiceFacts,evidence:readonly string[]):Clause[] {
  const revision=f.revision!;
  const fallback=action('contradict',{subject:noun('return',{modifier:'earlier'}),object:noun(
    revision.cause==='facing'?'orientation':revision.cause==='cargo'?'attachment':revision.cause==='parts'?'placement':'landing',
    {modifier:'projected'}),tense:'past'});
  if(!evidence.includes(revision.observationRef))return [fallback];
  const returned=noun('return',{of:noun('action',{modifier:'earlier',evidenceActionRef:revision.observationRef})});
  const detail=f.revisionDetail;
  if(f.index===0 && evidence[0]===revision.observationRef) {
    const { expected: from, actual: to }=revision;
    // A failed contact check can retain two equal border inks. No colour
    // change or causal attribution follows from those scalars alone.
    if(revision.cause==='parts' && detail?.kind==='rest_check' && locatedCell(detail.site)
      && typeof from==='number' && Number.isSafeInteger(from) && from>=0
      && (to===null || typeof to==='number' && Number.isSafeInteger(to) && to>=0)) {
      return [action('confirm',{subject:returned,negative:true,tense:'past',
        content:action('return',{subject:target('piece',detail.site),tense:'past',
          destination:{preposition:'to',term:noun('appearance',{article:'its',modifier:'resting'})}})})];
    }
    if(locatedCell(from) && locatedCell(to) && !same(from,to)) {
      if(revision.cause==='carrier_position' && !detail) {
        const other=(p:Cell)=>noun('carrier',{modifier:'other',location:at(p)});
        return [action('expect',{subject:noun('route',{modifier:'earlier'}),object:other(from),tense:'past'}),
          action('show',{subject:returned,object:other(to),tense:'past'})];
      }
      if(revision.cause==='parts' && detail?.kind==='unconfirmed_carrier') {
        // Two observations do not prove that the same part was transported.
        return [action('show',{subject:returned,tense:'past',
          content:action('disappear',{subject:noun('piece',{article:'a'}),origin:at(from),tense:'past'})}),
          action('appear',{subject:noun('piece',{article:'a'}),location:at(to),tense:'past'}),
          action('remain',{subject:noun('role',{of:noun('carrier',{modifier:'other'})}),state:'unconfirmed'})];
      }
    }
  }
  if(revision.cause!=='parts')return [fallback];
  const expected=partRevisions(revision.expected),actual=partRevisions(revision.actual);
  // describeWalkDivergence retains [cell, border] pairs for the same changed
  // cells. A null border means no part at that cell, not an empty receiver.
  // Scalar revisions (including the unlocated 4/4 resting check) lack this
  // shape; never reconstruct their missing cell or condition.
  if(!expected||!actual||expected.length!==actual.length
    ||expected.some(([cell,border],i)=>!same(cell,actual[i]![0])||border===actual[i]![1]))return [fallback];
  const observedPart=(cell:Cell,border:number|null):Term=>noun('piece',{
    article:border===null?'no':'a',location:at(cell),...(border===null?{}:{with:noun('border',{ink:border})})});
  // Link each expectation directly to its witnessed contradiction. Only the
  // actual side of the comparison cites the return.
  // For two discrepant sites keep the paired forecasts and paired
  // observations in the same order. No identity across sites is inferred.
  if (expected.length===2) {
    const pairAt = (items:readonly PartRevision[]) => pair(observedPart(...items[0]!),observedPart(...items[1]!));
    return [relate('but',action('expect',{subject:noun('route',{modifier:'earlier'}),object:pairAt(expected),tense:'past'}),
      action('show',{subject:returned,object:pairAt(actual),tense:'past'}),'comma')];
  }
  return expected.map(([cell,border],i)=>relate('but',
    action('expect',{subject:noun('route',{modifier:'earlier'}),object:observedPart(cell,border),tense:'past'}),
    action('show',{subject:returned,object:observedPart(cell,actual[i]![1]),tense:'past'}),'comma'));
}
const turnsInPlace=(f:DeliveryChoiceFacts)=>!!f.prediction&&same(f.pose,f.prediction.pose)&&!same(f.face,f.prediction.face);
function attachmentApproach(f:DeliveryChoiceFacts,position:Cell,part:Cell):Clause {
  const carrier=controlled(f),piece=locatedPart(f,part),test=noun('test',{article:'a',of:noun('attachment',{article:undefined})});
  if(turnsInPlace(f)&&same([f.pose[0]+f.prediction!.face[0],f.pose[1]+f.prediction!.face[1]],part))
    return action('rotate',{subject:carrier,manner:'in place',destination:{preposition:'toward',term:piece},
      purpose:action('prepare',{object:test})});
  if(same(f.pose,position)&&same([f.pose[0]+f.face[0],f.pose[1]+f.face[1]],part))
    return inFrontOf(piece,carrier);
  const distance=([x,y]:Cell)=>Math.abs(x-position[0])+Math.abs(y-position[1]);
  if(f.route&&same(f.route.end,position)&&f.prediction&&distance(f.prediction.pose)>distance(f.pose)) {
    return sentences(action('move',{subject:carrier,state:'farther',origin:target('position',position)}),
      action('reach',{subject:noun('leg',{modifier:'current'}),object:target('position',position),
        destination:{preposition:'in',term:count('move',f.route.remaining)},
        purpose:action('prepare',{object:noun('test',{of:noun('attachment',{of:piece})})})}));
  }
  // A delivery has already named the exact part and destination. Retain
  // the facing condition but avoid repeating its border and coordinates.
  if (f.delivery && !f.held && f.intent==='motion' && same(f.delivery.part,part)) {
    return action('approach',{subject:carrier,object:at(position),
      purpose:action('align',{object:noun('orientation'),destination:{preposition:'toward',term:noun('piece')},
        purpose:action('prepare',{object:test})})});
  }
  return action('approach',{subject:carrier,object:at(position),
    purpose:action('align',{object:noun('orientation'),destination:{preposition:'toward',term:piece},
      purpose:action('prepare',{object:test})})});
}
function waitingPart(f:DeliveryChoiceFacts):Term {
  const reserved=f.wait!.reserved,positions=termList(...reserved.map(item=>at(item.box)));
  // The caller freezes these external positions when it constructs the prefix.
  // Later guarded steps remeasure the board, but do not refresh these facts.
  return noun('piece',{modifier:'tracked',...(reserved.length>1?{plural:true as const}:{}),
    ...(f.index>0?{with:noun('position',{modifier:'earlier',...(reserved.length>1?{plural:true as const}:{}),location:positions})}
      :{location:positions})});
}
// Being on the stance is not enough. A rotation in place can also have
// a timed forecast, but does not spend the turn waiting for a carrier.
function waitingOnContact(f:DeliveryChoiceFacts) {
  const step=f.interceptApproach;
  return f.selection?.mode==='timed' && f.command==='ACTION5' && f.intent==='motion'
    && f.wait?.moves===false && !!step && (step.forecastTurns??0)>0 && same(step.stance,f.pose)
    && !!f.goal && same([f.pose[0]+f.face[0],f.pose[1]+f.face[1]],f.goal);
}
function distantRelease(f:DeliveryChoiceFacts) {
  return f.intent==='release'&&!!f.held&&!!f.delivery&&same(f.held,f.delivery.receiver)
    && Math.abs(f.held[0]-f.pose[0])+Math.abs(f.held[1]-f.pose[1])>1;
}
function deliveryExpected(f:DeliveryChoiceFacts):Clause {
  const carrier=noun('carrier',{modifier:'controlled',location:at(f.pose)}),clauses:Clause[]=[];
  if(f.rendezvous || waitingOnContact(f)) {
    // These turns test the adjacent contact. A list of all unfilled
    // receivers would bury that test, especially on a parallel route.
    const peer=f.rendezvous, site=peer?.contact??f.goal!;
    return sentences(
      check(action(!peer&&f.interceptApproach!.forecastTurns!>1?'approach':'reach',{
        subject:noun('carrier',{modifier:'other',...(peer?{location:at(peer.carrier)}:{})}),
        object:noun('contact',{modifier:peer?'open':'predicted',location:at(site)}),
        ...(!peer&&f.interceptApproach!.forecastTurns===1?{destination:{preposition:'on' as const,term:noun('turn',{modifier:'current'})}}:{})})),
      check(relate('and',action('stay',{subject:noun('carrier',{modifier:'controlled'}),location:at(f.pose)}),
        action('keep',{subject:such('it'),object:noun('orientation',{modifier:direction(f.face)})}))));
  }
  if(f.intercept) {
    clauses.push(check(action('leave',{subject:noun('carrier',{modifier:'other'}),object:target('contact',f.goal)})));
    clauses.push(check(action('stay',{subject:carrier,location:at(f.pose)})));
    clauses.push(check(action('have',{subject:carrier,object:noun('orientation',{modifier:direction(f.face)})})));
  } else if(f.intent==='attach') {
    if(f.goal)clauses.push(check(action('change',{subject:noun('appearance',{of:locatedPart(f,f.goal)})})));
    clauses.push(check(action('stay',{subject:carrier,location:at(f.pose)})));
    clauses.push(check(action('follow',{subject:noun('piece',{modifier:'facing'}),object:carrier,destination:{preposition:'on',term:noun('move',{modifier:'next'})}})));
  } else if(f.intent==='release') {
    const destination=f.transfer?.landing??f.delivery?.receiver??f.goal;
    if(distantRelease(f)) {
      // The retained delivery can span intervening observations made
      // by another family. It is not evidence of a current attachment.
      const part=locatedPart(f,f.held!);
      clauses.push(check(action('stay',{subject:part,destination:{preposition:'on',term:target('receiver',f.held!)}})));
      clauses.push(check(action('have',{subject:part,object:noun('appearance',{modifier:'resting'})})));
    } else if(destination){clauses.push(check(action('stay',{subject:locatedPart(f,destination),location:at(destination),destination:{preposition:'after',term:noun('detachment')}})));
      clauses.push(check(action('have',{subject:locatedPart(f,destination),object:noun('appearance',{modifier:'resting'})})));}
    clauses.push(check(action('stay',{subject:carrier,location:at(f.pose)})));
    clauses.push(check(action('have',{subject:carrier,object:noun('orientation',{modifier:direction(f.face)})})));
  } else if(f.prediction) {
    const p=f.prediction,same=p.pose[0]===f.pose[0]&&p.pose[1]===f.pose[1];
    if (f.wait && !same) {
      clauses.push(check(relate('and', action('reach',{subject:noun('carrier',{modifier:'controlled'}),object:at(p.pose)}),
        action('have',{subject:such('it'),object:noun('orientation',{modifier:direction(p.face)})}))));
    } else {
      clauses.push(check(same?action('stay',{subject:carrier,location:at(f.pose)}):action('reach',{subject:carrier,object:target('position',p.pose)})));
      clauses.push(check(action('have',{subject:carrier,object:noun('orientation',{modifier:direction(p.face)})})));
    }
    if(f.held&&p.cargo) {
      clauses.push(check(action('reach',{subject:locatedPart(f,f.held),object:target('position',p.cargo)})));
      clauses.push(check(action('preserve',{subject:noun('cargo',{modifier:'held'}),object:noun('offset',{of:carrier})})));
    }
  } else if(f.held && !f.wait) {
    // The first loaded use has no predicted landing. Test the relation
    // only if the carrier actually moves, without inventing an endpoint.
    const piece=locatedPart(f,f.held);
    clauses.push(check(relate('when',action('follow',{subject:piece,object:carrier}),
      action('move',{subject:noun('carrier',{modifier:'controlled'})}))));
    clauses.push(check(action('keep',{subject:piece,object:noun('position',{modifier:'relative'}),
      destination:{preposition:'to',term:noun('carrier',{modifier:'controlled'})}})));
  } else {
    clauses.push(action('compare',{object:noun('position',{modifier:'returned',of:carrier}),destination:{preposition:'with',term:at(f.pose)}}));
    clauses.push(action('compare',{object:noun('orientation',{modifier:'returned',of:carrier}),destination:{preposition:'with',term:noun('orientation',{modifier:direction(f.face)})}}));
  }
  // Waiting uses a separate native guard which admits observed external transport.
  // The generic walk flag must not simultaneously demand those parts stay still.
  if(!f.wait) {
    if(f.withdrawnContact) clauses.push(check(action('have',{subject:target('piece',f.withdrawnContact),object:noun('appearance',{modifier:'resting'})})));
    else if(f.partExpectation==='projected'&&f.routeParts?.length) {
      for(const {site,ink} of f.routeParts) {
        clauses.push(check(ink===null
          ?action('occupy',{subject:noun('piece',{article:'no'}),object:target('site',site)})
          :action('have',{subject:target('piece',site),object:noun('border',{article:'a',ink})})));
      }
    } else if(f.partExpectation==='projected') clauses.push(check(action('match',{subject:noun('piece',{modifier:'tracked',plural:true}),object:pair(noun('position',{modifier:'projected',plural:true}),noun('border',{modifier:'projected',plural:true}))})));
    else if(f.partExpectation==='unchanged') clauses.push(check(action('preserve',{subject:noun('piece',{modifier:'other',plural:true}),object:pair(noun('position',{plural:true}),noun('border',{plural:true}))})));
  }
  if(f.interceptApproach?.forecastTurns===1&&f.goal) clauses.push(check(action('appear',{subject:noun('carrier',{modifier:'other'}),location:at(f.goal),destination:{preposition:'on',term:noun('turn',{modifier:'current'})}})));
  if(f.wait) {
    if(f.wait.reserved.length) clauses.push(check(action('move',{subject:waitingPart(f)})));
    else clauses.push(check(action('move',{subject:noun('piece',{article:'a',modifier:'pending'})})));
    clauses.push(check(action('change',{subject:noun('presence',{of:noun('piece',{modifier:'resting',plural:true})}),
      destination:{preposition:'among',term:noun('receiver',{modifier:'tracked',plural:true,location:cellGroup(...f.pending.map(at))})}})));
  }
  return sentences(...clauses);
}
export function deliveryChoiceRationale(f:DeliveryChoiceFacts,evidence:readonly string[]) {
  const clauses:Clause[]=[]; let criterion:string;
  const chosen=cmd(f.command), held=noun('cargo',{modifier:'held'});
  if(f.rendezvous){
    const peer=f.rendezvous; criterion='delivery.wait_for_front_contact';
    clauses.push(action('occupy',{subject:target('piece',peer.part),object:noun('site',{modifier:'shared'})}));
    const other=noun('carrier',{modifier:'other',location:at(peer.carrier)});
    clauses.push(action('be',{subject:other,object:count('cell',1),destination:{preposition:'from',term:target('contact',peer.contact)}}));
    if(peer.turn===1||peer.turn===peer.limit)
      clauses.push(action('be',{subject:noun('turn',{article:'this'}),object:noun('turn',{
        modifier:peer.turn===peer.limit?'last':'first',of:count('turn',peer.limit,undefined,'waiting')})}));
    else clauses.push(compareTerms(count('turn',peer.turn,undefined,'waiting'),'is at most',count('turn',peer.limit,undefined,'allowed')));
    clauses.push(action('stay',{subject:noun('carrier',{modifier:'controlled'}),location:at(f.pose),
      purpose:check(action('reach',{subject:noun('carrier',{modifier:'other'}),object:target('contact',peer.contact)}))}));
  }else if(f.interceptApproach){
    criterion='delivery.prepare_carrier_contact';
    const stance=f.interceptApproach.stance;
    const contactFace:Cell|undefined=f.goal?[f.goal[0]-stance[0],f.goal[1]-stance[1]]:undefined;
    // The selected stance is adjacent to the contact. Describe the required
    // facing there, not the carrier's current facing while it approaches.
    if(contactFace&&Math.abs(contactFace[0])+Math.abs(contactFace[1])===1) {
      clauses.push(action('have',{subject:noun('carrier',{modifier:'controlled'}),tense:'must',
        object:noun('orientation',{modifier:direction(contactFace)}),location:at(stance),
        purpose:action('prepare',{object:noun('contact',{
          with:noun('carrier',{modifier:'other'}),location:at(f.goal!)})})}));
    }else clauses.push(action('require',{subject:noun('contact',{of:noun('carrier',{modifier:'other'}),...(f.goal?{location:at(f.goal)}:{})}),object:noun('alignment',{location:at(stance)})}));
    if(f.interceptApproach.forecastTurns!==undefined)clauses.push(action('predict',{subject:noun('return',{modifier:'earlier',plural:true}),
      object:noun('arrival',{of:noun('carrier',{modifier:'other'}),...(f.goal?{location:at(f.goal)}:{})}),destination:{preposition:'after',term:count('turn',f.interceptApproach.forecastTurns)}}));
    if(turnsInPlace(f)&&f.goal&&same([f.pose[0]+f.prediction!.face[0],f.pose[1]+f.prediction!.face[1]],f.goal))
      clauses.push(action('rotate',{subject:controlled(f),manner:'in place',destination:{preposition:'toward',term:target('contact',f.goal)},
        purpose:action('prepare',{object:noun('test',{of:noun('contact')})})}));
    if(waitingOnContact(f)) clauses.push(action('stay',{subject:noun('carrier',{modifier:'controlled'}),location:at(stance),
      purpose:check(action(f.interceptApproach.forecastTurns!>1?'approach':'reach',{subject:noun('carrier',{modifier:'other'}),
        object:target('contact',f.goal)}))}));
    else clauses.push(check(action('clear',{subject:noun('contact'),object:noun('route',{of:noun('delivery')})})));
  }else if(f.intercept){
    criterion='delivery.test_interfering_carrier';
    if(f.goal&&same([f.pose[0]+f.face[0],f.pose[1]+f.face[1]],f.goal))
      clauses.push(inFrontOf(noun('carrier',{modifier:'other',location:at(f.goal)}),controlled(f)));
    else clauses.push(action('occupy',{subject:noun('carrier',{modifier:'other'}),object:target('contact',f.goal)}));
    clauses.push(check(action('clear',{subject:chosen,object:noun('route',{of:noun('delivery')})})));
  }else if(f.selection?.mode==='free_space'){
    criterion='delivery.reposition_after_contact_trials';
    clauses.push(action('lack',{subject:noun('arrangement',{modifier:'current'}),object:noun('approach',{modifier:'untested',of:noun('contact')})}));
    clauses.push(action('allow',{subject:noun('cell',{modifier:'free',...(f.prediction?{location:at(f.prediction.pose)}:{})}),object:noun('arrangement',{modifier:'new',of:noun('contact')})}));
  }else if(f.delivery){
    const route=f.delivery; criterion=f.intent==='release'?'delivery.verify_resting_receiver':'delivery.fewest_complete_commands';
    const part=locatedPart(f,f.held??route.part);
    if(f.intent==='release'){
      if(distantRelease(f)) {
        clauses.push(action('occupy',{subject:part,object:target('receiver',route.receiver)}));
        clauses.push(action('stay',{subject:controlled(f),manner:'in place',tense:'should'}));
        clauses.push(action('remain',{subject:noun('attachment',{of:part}),state:'unconfirmed'}));
        clauses.push(action('test',{subject:chosen,object:noun('detachment',{of:part})}));
      } else {
        clauses.push(action('occupy',{subject:held,object:target('receiver',route.receiver)}));
        clauses.push(check(action('stay',{subject:part,location:at(route.receiver),destination:{preposition:'after',term:noun('detachment')}})));
      }
      clauses.push(check(action('have',{subject:part,object:noun('appearance',{modifier:'resting'})})));
    }else{
      if(f.intent==='attach') clauses.push(action('test',{subject:chosen,object:noun('attachment',{of:part}),purpose:action('deliver',{object:part,destination:{preposition:'to',term:target('receiver',route.receiver)}})}));
      else if(f.held) clauses.push(action('carry',{subject:noun('carrier',{modifier:'controlled',location:at(f.pose)}),object:part,destination:{preposition:'to',term:target('receiver',route.receiver)},tense:'should'}));
      else clauses.push(action('deliver',{object:part,destination:{preposition:'to',term:target('receiver',route.receiver)}}));
      clauses.push(action('have',{subject:noun('route',{article:'this'}),object:count('command',route.actions-f.index,undefined,'remaining')}));
      if(f.index===0) {
        clauses.push(route.count>1
          ? action('need',{subject:such('it'),object:noun('command',{modifier:'fewest',plural:true}),
            destination:{preposition:'among',term:count('route',route.count,undefined,'complete')}})
          : action('find',{subject:noun('model'),object:count('route',route.count,undefined,'complete'),tense:'past'}));
        // Only compare the complete shortlist for the same load. This
        // explains the current ranking, not why a prior option vanished.
        if(f.held&&route.count>1&&route.count===route.alternatives.length+1
          &&route.alternatives.every(other=>same(other.part,route.part)&&!same(other.receiver,route.receiver)
            &&other.actions>route.actions)) {
          for(const other of route.alternatives) clauses.push(action('need',{
            subject:such('SIC'),tense:'would',object:count('command',other.actions),
            purpose:action('deliver',{object:noun('piece',{modifier:'same'}),
              destination:{preposition:'to',term:target('receiver',other.receiver)}})}));
        }
        const tied=route.alternatives.find(other=>other.actions===route.actions);
        if(tied)clauses.push(action('resolve',{subject:tied.part.some((v,i)=>v!==route.part[i])||tied.receiver.some((v,i)=>v!==route.receiver[i])
          ?noun('boardOrder'):noun('order',{of:noun('orientation',{plural:true})}),object:noun('tie')}));
      }
      if(!f.held&&route.approach) {
        clauses.push(attachmentApproach(f,route.approach,route.part));
      } else if (f.held && f.intent==='motion' && f.prediction?.cargo
        && !same(f.prediction.pose,f.prediction.cargo) && !same(f.pose,f.prediction.pose)
        && f.held[0]-f.pose[0]===f.prediction.cargo[0]-f.prediction.pose[0]
        && f.held[1]-f.pose[1]===f.prediction.cargo[1]-f.prediction.pose[1]) {
        const landing=at(f.prediction.pose);
        // The load can enter the square the carrier is about to vacate.
        // Requiring both landing sites to be empty now would be incorrect.
        const follows=same(f.prediction.cargo,f.pose);
        const advance=action('move',{subject:noun('carrier'),destination:{preposition:'to',term:at(f.prediction.pose)},tense:'should'});
        const load=action('move',{subject:noun('piece',{modifier:'held'}),destination:{preposition:'to',term:at(f.prediction.cargo)},tense:'can'});
        clauses.push(follows ? relate('so',advance,load,'comma') : action('need',{subject:noun('move',{modifier:'next'}),
          object:noun('space',{article:undefined,location:pair(landing,at(f.prediction.cargo))})}));
      }
    }
  }else if(f.transfer){
    const route=f.transfer; criterion=route.handoff?'delivery.prepare_shared_handoff':'delivery.transfer_to_receiver';
    const part=locatedPart(f,f.held??route.part), landing=route.handoff?noun('site',{modifier:'shared',location:at(route.landing)}):target('receiver',route.landing);
    if(f.intent==='release') {
      clauses.push(action('occupy',{subject:part,object:landing}));
      clauses.push(check(action('stay',{subject:part,location:at(route.landing),destination:{preposition:'after',term:noun('detachment')}})));
    }
    else if(f.intent==='attach') {
      if(same([f.pose[0]+f.face[0],f.pose[1]+f.face[1]],route.part))
        clauses.push(inFrontOf(part,controlled(f)));
      clauses.push(action('test',{subject:chosen,object:noun('attachment',{of:part}),purpose:action('carry',{object:noun('piece'),destination:{preposition:'to',term:landing}})}));
    }
    else if(f.held) {
      clauses.push(action('carry',{subject:controlled(f),object:part,destination:{preposition:'to',term:landing},tense:'should'}));
      clauses.push(action('have',{subject:noun('route',{modifier:'selected'}),object:noun('space',{article:undefined}),
        destination:{preposition:'for',term:pair(noun('carrier',{modifier:'controlled'}),part)}}));
    } else {
      clauses.push(attachmentApproach(f,route.contact,route.part));
      clauses.push(action('reach',{subject:noun('piece'),object:landing,tense:'should'}));
    }
    if(route.handoff) clauses.push(action('allow',{subject:noun('placement',route.receivingContact?{location:at(route.landing)}:{article:'this'}),object:noun('carrier',{modifier:'other'}),
      // This is the receiving contact selected by the sector route, not an
      // observed carrier position. Its use stays conditional on future pickup.
      // The border and position above describe the current piece, not
      // where it will be when the other carrier can reach it.
      purpose:action('test',{object:noun('pickup',{of:noun('piece',{modifier:'same'})}),
        ...(route.receivingContact?{origin:at(route.receivingContact)}:{})}),tense:'may'}));
    if(f.route) clauses.push(action('require',{subject:noun('leg',{modifier:'current'}),object:count('move',f.route.remaining,undefined,'remaining')}));
    if(route.count>1&&f.index===0) {
      clauses.push(action('use',{subject:noun('route',{article:'this'}),object:count('command',route.moves),
        destination:{preposition:'for',term:noun('movement',{article:undefined})}}));
      clauses.push(action('need',{subject:such('it'),object:noun('command',{modifier:'fewest',plural:true}),
        destination:{preposition:'among',term:count('route',route.count,undefined,'compared')}}));
    }
  }else if(f.wait){
    const wait=f.wait;criterion=wait.moves?'delivery.clear_receiver_access':'delivery.observe_other_transport';
    if(wait.constraint){
      const condition=wait.constraint;
      if(condition.reason==='no_accessible_parts'){
        clauses.push(action('remain',{subject:noun('piece',{article:'no'}),destination:{preposition:'in',term:noun('region',{modifier:'reachable'})}}));
        if(condition.remaining>0) clauses.push(action('need',{subject:count('piece',condition.remaining,undefined,'remaining'),
          object:noun('transport',{article:undefined}),destination:{preposition:'by',term:noun('carrier',{modifier:'other'})}}));
      }else if(condition.reason==='no_direct_route'){
        clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'complete',of:noun('delivery')}),negative:true,tense:'past'}));
        if(condition.peers!==undefined)clauses.push(action('occupy',{subject:count('carrier',condition.peers,undefined,'other'),object:noun('field')}));
      }else if(condition.reason==='no_new_approach')clauses.push(action('lack',{subject:noun('arrangement',{modifier:'current'}),object:noun('approach',{modifier:'untested',of:noun('carrier',{modifier:'other'})})}));
      
      if(condition.limit!==undefined&&wait.stalled<condition.limit)
        clauses.push(action('allow',{subject:noun('limit',{of:count('turn',condition.limit,undefined,'unchanged')}),
          object:count('turn',condition.limit-wait.stalled,undefined,'additional')}));
    }
    for(const item of wait.reserved) {
      const ref=item.sources.at(-1),proof=noun('observation',{modifier:'earlier',...(ref&&evidence.includes(ref)?{evidenceActionRef:ref}:{})});
      clauses.push(item.sources.length>=2?action('show',{subject:proof,tense:'past',content:action('move',{
        subject:noun('carrier',{modifier:'other'}),object:noun('piece',{modifier:'tracked'}),destination:{preposition:'to',term:at(item.box)},tense:'past'})})
        :action('show',{subject:proof,object:target('piece',item.box),tense:'past'}));
    }
    if(wait.room&&f.index===0){
      clauses.push(action('maximize',{subject:noun('landing',{modifier:'selected'}),object:noun('distance',{of:noun('receiver',{plural:true})}),
        destination:{preposition:'among',term:count('option',wait.room.alternatives.length+1,undefined,'eligible')}}));
      clauses.push(action('leave',{subject:noun('landing',{modifier:'selected'}),object:count('cell',wait.room.distance),destination:{preposition:'before',term:noun('receiver',{modifier:'nearest'})}}));
    }
    if(f.prediction&&!wait.moves&&same(f.pose,f.prediction.pose)) {
      clauses.push(action('stay',{subject:noun('carrier',{modifier:'controlled'}),location:at(f.pose),
        instrument:noun('orientation',{modifier:direction(f.prediction.face)}),
        purpose:check(action('move',{subject:wait.reserved.length?waitingPart(f):noun('piece',{article:'a',modifier:'pending'})}))}));
    } else if(f.prediction) clauses.push(action('move',{subject:noun('carrier',{modifier:'controlled',location:at(f.pose)}),
      destination:{preposition:'to',term:target('landing',f.prediction.pose)},purpose:action('leave',{object:noun('space',{article:undefined}),
        destination:{preposition:'for',term:noun('carrier',{modifier:'other'})}})}));
    const remaining=action('need',{subject:count('receiver',f.pending.length,undefined,'unfilled'),object:noun('piece',{modifier:'resting',plural:true,article:undefined}),
      ...(f.index>0?{tense:'past' as const}:{})});
    clauses.push(f.index>0?action('show',{subject:noun('observation',{modifier:'earlier'}),content:remaining,tense:'past',
      destination:{preposition:'before',term:noun('sequence',{article:'this'})}}):remaining);
    if(wait.moves||!f.prediction) clauses.push(check(action('advance',{subject:noun('carrier',{modifier:'other'}),object:noun('delivery')})));
  }else if(f.intent==='attach'){
    criterion='delivery.measure_attachment';
    if(f.goal && same([f.pose[0]+f.face[0],f.pose[1]+f.face[1]],f.goal))
      clauses.push(inFrontOf(target('piece',f.goal),controlled(f)));
    if(f.invitation)clauses.push(action('change',{subject:noun('border',{of:target('piece',f.goal)}),tense:'past'}));
    clauses.push(check(action('attach',{subject:chosen,object:target('piece',f.goal)})));
    clauses.push(action('require',{subject:noun('transport'),object:noun('attachment')}));
  }else if(f.intent==='release'){
    criterion='delivery.change_approach_side';
    clauses.push(action('need',{subject:noun('delivery',{modifier:'remaining'}),object:noun('direction',{modifier:'different',of:noun('approach')})}));
    clauses.push(action('enable',{subject:noun('detachment'),object:noun('approach',{modifier:'different',of:held})}));
  }else if(f.route){
    criterion='delivery.prepare_facing_contact';
    clauses.push(action('require',{subject:noun('contact',{of:target('piece',f.goal)}),object:noun('position',{location:at(f.route.end)})}));
    clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:noun('position',{of:noun('piece',{modifier:'other',plural:true})})}));
  }else{
    criterion=f.held?'delivery.measure_loaded_movement':'delivery.measure_free_movement';
    clauses.push(f.held?action('have',{subject:noun('carrier'),object:held}):action('need',{subject:noun('contact',{modifier:'next'}),object:noun('orientation',{of:noun('carrier')})}));
    clauses.push(check(action(f.held?'preserve':'change',{subject:chosen,object:f.held?noun('offset',{of:held}):noun('orientation',{of:noun('carrier')})})));
    if(f.measured)clauses.push(action('move',{subject:chosen,object:noun('carrier'),tense:'past'}));
  }
  // ownTransportRef keeps the first observed shift. A different part
  // may now be held, or the carrier may still be lining up for pickup.
  if(f.intent==='motion'&&f.delivery&&f.index===0&&f.ownTransport&&evidence.includes(f.ownTransport))
    clauses.unshift(action('show',{subject:noun('observation',{modifier:'earlier',evidenceActionRef:f.ownTransport}),
      tense:'past',content:action('follow',{subject:noun('piece',{article:'a',modifier:'held'}),
        object:noun('carrier',{modifier:'controlled'}),tense:'past'})}));
  if(f.revision)clauses.unshift(...revisionClauses(f,evidence));
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence,{expected:deliveryExpected(f)});
}

