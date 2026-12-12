import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
const px = (p: Point) => site(p[0]+1, p[1]+1, 'pixel');
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

export interface SupportChoiceFacts {
  kind:'sequence'|'activation'|'simple';command:string;from:Point|null;target:Point;to:Point|null;stage:string;
  remainingRequests?:number;receipts?:number;distance?:number;activeColor?:number;inactiveColor?:number;activationEvidence?:string;
  outward?:Point;controls?:Readonly<Record<string,Point>>;tried?:readonly string[];nominal?:boolean;previousCommand?:string;
  alternatives?:readonly {command:string;distance?:number}[];routeEnd?:Point;routeLength?:number;knownTarget?:boolean;
  failure?:{evidence?:string;site:unknown;turn:number};
  controlledInk?: number;
  requestMatch?: { request: Box; body: Box; shape: string };
  receiptRequests?: readonly Box[];
  pendingRequests?: readonly Box[]; clearedRequests?: readonly Box[]; projectedOrigin?: boolean;
  timing?: { tick: number; activation: number; excluded: readonly { tick: number; site: Point; evidence?: string }[] };
}
export function supportChoiceRationale(f:SupportChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;const support=noun('support',{
    ...((f.kind === 'activation' || f.kind === 'sequence') && (f.stage === 'route' || f.stage === 'hold') && f.activeColor !== undefined
      ? { ink: f.activeColor } : {}), location:px(f.target)});
  const controlled = noun('piece', { modifier: 'controlled', ...(f.controlledInk !== undefined ? { ink: f.controlledInk } : {}),
    ...(f.from && !f.projectedOrigin ? { location: px(f.from) } : {}) });
  const pending = f.kind === 'sequence' && f.pendingRequests?.length === f.remainingRequests ? f.pendingRequests : undefined;
  const pendingChange = pending?.length ? pending.map<Clause>(b => action('change', {
    subject: noun('request', { location: px([b[0], b[1]]) }) })).reduce((a, b) => relate('or', a, b)) : undefined;
  const request = noun('request', { ...(f.requestMatch ? { location: px([f.requestMatch.request[0], f.requestMatch.request[1]]) } : { modifier: 'visible' as const }) });
  const contactMark = noun('mark', { modifier: 'enclosed', location: px(f.target) });
  if (f.kind === 'simple' && f.requestMatch && (f.stage === 'trial' || f.stage === 'recover')) clauses.push(action('match', {
    subject: noun('shape', { location: px([f.requestMatch.body[0], f.requestMatch.body[1]]) }), object: request }));
  if(f.failure)clauses.push(action('restore',{subject:noun('crossing',{modifier:'earlier'}),object:noun('arrangement',{modifier:'initial'}),tense:'past'}));
  if (f.failure?.evidence && evidence.includes(f.failure.evidence)) for (const box of f.clearedRequests ?? []) {
    clauses.push(action('remain', { subject: noun('change', { modifier: 'earlier', of: noun('request',
      { location: px([box[0], box[1]]) }) }), state: 'visible', tense: 'past', negative: true }));
  }
  // A route can reuse the same square at another time. Keep each
  // excluded turn with its own site and receipt, without predicting success.
  const timing = f.timing, next = f.to;
  const retry = f.kind === 'activation' && f.stage === 'route' && next && timing
    && Number.isSafeInteger(timing.tick) && timing.tick >= 0 && timing.excluded.length === 2
    && timing.excluded.every(x => x.evidence && evidence.includes(x.evidence)
      && Number.isSafeInteger(x.tick) && x.tick > 0 && x.site.length === 2 && x.site.every(Number.isSafeInteger))
    && timing.excluded[0]!.evidence !== timing.excluded[1]!.evidence
    && timing.excluded.some(x => x.tick !== timing.tick + 1 && x.site[0] === next[0] && x.site[1] === next[1])
    && timing.excluded.some(x => x.tick === timing.tick + 1 && (x.site[0] !== next[0] || x.site[1] !== next[1]))
    && !timing.excluded.some(x => x.tick === timing.tick + 1 && x.site[0] === next[0] && x.site[1] === next[1]);
  if (retry) {
    const turn = (tick: number) => noun('turn', { numberLabel: tick });
    clauses.push(action('avoid', { subject: noun('route', { modifier: 'selected' }),
      object: termList(...timing.excluded.map(x => noun('turn', { numberLabel: x.tick, location: px(x.site) }))) }),
      action('test', { subject: command(f.command), object: noun('crossing', { location: px(next) }),
        destination: { preposition: 'on', term: turn(timing.tick + 1) } }));
  } else if (f.stage !== 'hold' && f.timing?.excluded.length) clauses.push(action('avoid', { subject: noun('route', { modifier: 'selected' }),
    object: noun('timing', { of: noun('crossing', { modifier: 'earlier', plural: f.timing.excluded.length > 1 ? true : undefined,
      location: termList(...f.timing.excluded.map(failure => px(failure.site))) }) }) }));
  if(f.kind==='sequence'){
    criterion=f.stage==='hold'?'support.observe_outstanding_request':'support.shortest_unserved_receiver';
    if (pending?.length && pendingChange) {
      if (f.projectedOrigin && f.from) clauses.push(action('remain', { subject: noun('position', {
        modifier: 'projected', location: px(f.from) }), state: 'unconfirmed' }));
      clauses.push(action('lack', { subject: count('request', pending.length), object: noun('change', { article: 'a', modifier: 'recorded' }) }));
      if (f.stage === 'hold') {
        clauses.push(action('stay', { subject: controlled, tense: 'should', destination: { preposition: 'on', term: support }, purpose: check(pendingChange) }));
      } else {
        clauses.push(action('require', { subject: noun('route', { modifier: 'shortest' }), object: count('command', f.distance!),
          purpose: action('reach', { object: noun('support', { modifier: 'unserved', ink: f.activeColor, location: px(f.target) }) }) }));
        if (f.from && f.to && f.from[0] === f.to[0] && f.from[1] === f.to[1]) clauses.push(action('stay', {
          subject: controlled, location: px(f.to), purpose: action('change', { object: noun('timing', { of: noun('arrival') }) }) }));
        // A long approach cannot yet establish occupancy or settle a request.
        if (!f.projectedOrigin && f.from && f.to && f.distance! > 1
          && (f.from[0] !== f.to[0] || f.from[1] !== f.to[1])
          && (f.to[0] !== f.target[0] || f.to[1] !== f.target[1])) {
          clauses.push(action('move', { subject: controlled, tense: 'should',
            destination: { preposition: 'to', term: px(f.to) }, purpose: action('follow', { object: noun('route', { article: 'this' }) }) }));
          clauses.push(relate('when',check(pendingChange),action('reach',{subject:noun('piece'),object:noun('support',{ink:f.activeColor})})));
        } else clauses.push(action('occupy', { subject: controlled, object: noun('support'), tense: 'should', purpose: check(pendingChange) }));
      }
    } else {
      // Sparse captures do not establish the locations of the outstanding requests.
      clauses.push(action('lack',{subject:count('request',f.remainingRequests!),object:noun('return',{modifier:'recorded'})}));
      if(f.stage==='hold'){
        clauses.push(action('occupy',{subject:controlled,object:support}));
        clauses.push(check(action('change',{subject:noun('request'),destination:{preposition:'during',term:noun('occupancy',{of:support})}})));
      }else{
        clauses.push(action('lack',{subject:support,object:noun('receipt',{modifier:'recorded'})}));
        clauses.push(action('minimize',{subject:noun('route',{of:count('command',f.distance!)}),object:noun('count',{of:noun('command',{plural:true})}),destination:{preposition:'among',term:noun('support',{modifier:'unserved',plural:true})}}));
        if (f.from && f.to && f.from[0] === f.to[0] && f.from[1] === f.to[1]) clauses.push(action('stay', {
          subject: controlled, location: px(f.to), purpose: action('change', { object: noun('timing', { of: noun('arrival') }) }) }));
      }
    }
    if(!pending?.length && f.receipts)clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:count('receipt',f.receipts,undefined,'observed')}));
  }else if(f.kind==='activation'){
    criterion='support.'+f.stage+'_activation';
    if(f.stage==='approach'||f.stage==='contact'){
      clauses.push(action('differ',{subject:noun('color',{ink:f.inactiveColor,of:noun('support',{modifier:'candidate',plural:true})}),
        destination:{preposition:'from',term:noun('color',{ink:f.activeColor,of:noun('support',{modifier:'successful'})})}}));
      clauses.push(check(relate('or', action('move', { subject: contactMark }),
        action('change', { subject: noun('support', { article: 'a', modifier: 'candidate' }),
          destination: { preposition: 'to', term: noun('color', { ink: f.activeColor }) } }))));
      if(f.stage==='approach')clauses.push(action('approach',{subject:controlled,object:contactMark,
        purpose:action('test',{object:noun('activation',{of:noun('support',{article:'a',modifier:'candidate'})})})}));
      else {
        const delta = f.controls?.[f.command];
        if (delta && f.from && f.to && Math.abs(delta[0]) + Math.abs(delta[1]) > 0
          && f.from[0] + delta[0] === f.to[0] && f.from[1] + delta[1] === f.to[1]
          && f.to[0] === f.target[0] && f.to[1] === f.target[1]) {
          clauses.push(action('reach', { subject: controlled, object: contactMark, tense: 'can',
            destination: { preposition: 'in', term: count('move', 1) } }));
        } else clauses.push(action('test', { subject: noun('contact', { with: contactMark }), object: noun('activation', { of: noun('support', { article: 'a', modifier: 'candidate' }) }) }));
      }
    }else{
      clauses.push(action('match',{subject:noun('mark',{of:support}),object:noun('mark',{modifier:'earlier',of:noun('support',{modifier:'successful'})}),...(f.activationEvidence?{tense:'past' as const}:{})}));
      if(f.stage==='hold')clauses.push(action('occupy',{subject:controlled,object:support}));
      if (f.stage === 'route') clauses.push(action('reach', { subject: controlled, object: noun('support'), tense: 'should',
        purpose: check(action('receive', { subject: noun('support'), object: noun('piece', { modifier: 'moving' }) })) }));
      else clauses.push(check(action('receive',{subject:support,object:noun('piece',{modifier:'moving'})})));
      if (f.stage === 'route' && f.from && f.to && f.from[0] === f.to[0] && f.from[1] === f.to[1]) clauses.push(action('stay', {
        subject: controlled, location: px(f.to), purpose: action('change', { object: noun('timing', { of: noun('arrival') }) }) }));
    }
  }else if(f.stage==='hold'){
    criterion='support.hold_without_leaving_receiver';
    clauses.push(action('occupy',{subject:controlled,object:support}));
    clauses.push(action('point',{subject:noun('direction',{modifier:'measured',of:command(f.command)}),destination:{preposition:'outside',term:noun('field')}}));
    clauses.push(check(action('change',{subject:noun('request'),destination:{preposition:'during',term:noun('occupancy',{of:support})}})));
  }else if(f.stage==='recover'){
    criterion='support.locate_after_ambiguous_return';
    clauses.push(action('identify',{subject:noun('return',{modifier:'earlier'}),object:noun('piece',{modifier:'unique'}),negative:true,tense:'past'}));
    if(f.previousCommand)clauses.push(action('reverse',{subject:noun('direction',{modifier:'nominal',of:command(f.command)}),object:noun('direction',{modifier:'nominal',of:command(f.previousCommand)})}));
    clauses.push(check(action('restore',{subject:command(f.command),object:noun('identification')})));
  }else if(f.stage==='route'){
    criterion=f.knownTarget?'support.follow_complete_measured_route':'support.closest_measured_frontier';
    clauses.push(action('support',{subject:noun('displacement',{modifier:'measured',plural:true}),object:noun('route',{modifier:f.knownTarget?'shortest':'measured',of:count('move',f.routeLength!)})}));
    clauses.push(action('require',{subject:noun('test',{of:noun('reception')}),object:noun('occupancy',{of:support})}));
    if(!f.knownTarget)clauses.push(action('minimize',{subject:noun('position',{modifier:'reachable',...(f.routeEnd?{location:px(f.routeEnd)}:{})}),
      object:noun('distance'),destination:{preposition:'to',term:support}}));
    if (!f.knownTarget) clauses.push(action('enable', { subject: noun('arrival', { ...(f.routeEnd ? { location: px(f.routeEnd) } : {}) }),
      object: noun('measurement', { of: noun('access', { of: support }) }) }));
  }else{
    criterion=f.from?'support.nominal_direction_toward_receiver':'support.first_unmeasured_direction';
    clauses.push(action('lack',{subject:command(f.command),object:noun('displacement',{modifier:'measured'})}));
    if(f.from){
      const minimize=action('minimize',{object:noun('distance',{of:controlled}),destination:{preposition:'to',term:support}});
      if(f.alternatives?.length)clauses.push(action('rank',{
        subject:noun('direction',{modifier:'nominal',of:command(f.command)}),state:'first',
        destination:{preposition:'among',term:noun('direction',{modifier:'unmeasured',
          ...(f.alternatives.length>1?{plural:true as const}:{}),of:termList(...f.alternatives.map(option=>command(option.command)))})},
        purpose:minimize}));
      else clauses.push({...minimize,subject:noun('direction',{modifier:'nominal',of:command(f.command)})});
    }
    else clauses.push(action('rank',{subject:command(f.command),state:'first',destination:{preposition:'among',term:noun('direction',{modifier:'untried',plural:true})}}));
    clauses.push(check(action('identify',{subject:noun('return'),object:noun('piece',{modifier:'controlled'})})));
  }
  const checks: Clause[] = [];
  if (f.stage === 'trial' || f.stage === 'recover') {
    checks.push(f.from ? check(relate('or', action('move', { subject: controlled, origin: px(f.from), extent: count('cell', 1) }),
      relate('or', action('stay', { subject: controlled, location: px(f.from) }),
        action('identify', { subject: noun('return'), object: noun('piece', { modifier: 'unique' }), negative: true }))))
      : check(action('identify', { subject: noun('return'), object: noun('piece', { modifier: 'unique' }) })));
  } else if (f.to) {
    checks.push(check(f.from && f.from[0] === f.to[0] && f.from[1] === f.to[1]
      ? action('stay', { subject: controlled, location: px(f.to) })
      : f.projectedOrigin ? action('reach', { subject: controlled, object: px(f.to) })
      : action('move', { subject: controlled, ...(f.from ? { origin: px(f.from) } : {}), destination: { preposition: 'to', term: px(f.to) } })));
  }
  if (f.kind === 'activation' && f.stage === 'contact') checks.push(check(relate('or', action('move', { subject: contactMark }),
    action('change', { subject: noun('support', { article: 'a', modifier: 'candidate' }), destination: { preposition: 'to', term: noun('color', { ink: f.activeColor }) } }))));
  if (f.kind === 'activation' && f.stage === 'route') checks.push(check(action('restore', { subject: noun('crossing'), object: noun('arrangement', { modifier: 'initial' }) })));
  if (f.stage === 'hold') {
    checks.push(f.kind === 'activation'
      ? check(action('approach', { subject: noun('piece', { modifier: 'moving' }), object: support }))
      : check(pendingChange ?? action('change', { subject: request })));
  }
  for (const box of f.receiptRequests ?? []) checks.push(check(action('remain', {
    subject: noun('change', { modifier: 'earlier', of: noun('request', { location: px([box[0], box[1]]) }) }), state: 'visible' })));
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence, { ...(checks.length ? { expected: sentences(...checks) } : {}) });
}
