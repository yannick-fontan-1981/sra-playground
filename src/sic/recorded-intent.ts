import {at,ensure,key,list,name,natural,point,project,prose,units,type Choice,type Command,type Point} from './intent-language.ts';

type Replay = {
  input:string; intention:string; current:Point; expected:Point; destination:Point; retained:boolean;
  remaining:number; route:{input?:string;position?:Point;to?:Point}[]; controls:Record<string,Point>;
  replayTick:number; projection?:{peers:{at:Point;holding:boolean}[];due:{pixel:Point}[]};
  contactChoice?:{reachable:number;considered:number;moves:number};
  node?:{position:Point;peer_support:Point[];wire_pixels:number};
  firstMove?:{tested:string[];first?:string;moves?:number};
  crossing?:{entry:Point;position:Point}; pulse?:{tick:number}; crossingDelay:number;crossingTick:number;linkedContact?:Point;
  support?:{contact:Point;landing:Point;atStep:number;tick:number;timedShift:boolean};
};
const same=(p:Point,q:Point)=>point(p).every((x,i)=>x===point(q)[i]);
function comparison(t:Replay) {
  if(!t.firstMove) return;
  const {first,moves,tested}=t.firstMove;
  ensure(!tested.includes(t.input));
  if(!first && moves===undefined) return 'the search found no route to '+at(t.destination)+' starting with '+list(tested.map(name),'or');
  ensure(first && moves && moves>t.remaining && tested.includes(first));
  return 'the shortest route found with a different first move starts with '+name(first)+' and takes '+units(moves,'move');
}
function predictedPeers(f:Replay) {
  const peers=f.projection?.peers??[];
  if(!peers.length) return;
  const placements=new Map<string,number>();
  for(const peer of peers) {
    const place=(peer.holding?'holding the contact at ':'at ')+at(peer.at);
    placements.set(place,(placements.get(place)??0)+1);
  }
  return 'on replay step '+natural(f.replayTick)+', look for '+list(Array.from(placements,([place,n])=>
    (n===1?'a recorded piece':units(n,'recorded piece'))+' '+place));
}
export function recordedIntent(choice:Choice,c:Command) {
  return project(()=>{
    const f=choice.facts as Replay;
    const {criterion:k}=choice;
    if(!k.startsWith('replay.') || f.intention!=='move' || f.input!==key(c) || !choice.evidence.length) return;
    const first=f.route[0], n=natural(f.remaining);
    ensure(first && f.route.length===n && (!first.input || first.input===f.input) && same(first.position??first.to!,f.expected));
    const cmd=name(f.input), from=at(f.current), to=at(f.expected), dest=at(f.destination);
    const peers=predictedPeers(f), due=f.projection?.due;
    const timing=k==='replay.prepare_timed_crossing';
    const contact=k==='replay.only_reachable_contact'||k==='replay.approach_linked_contact';
    let patch:string|undefined;
    if(contact && f.node && f.node.wire_pixels>0 && same(f.node.position,f.destination)) {
      const [p]=f.node.peer_support;
      patch=at(p!);
    }
    const change=due?.length && 'check for changes in '+units(due.length,'exposed terrain pixel')+', including '+at(due[0]!.pixel);
    const expectation=prose('check whether '+cmd+' takes the controlled piece from '+from+' to '+to+(timing?' before the crossing':''),
      contact && n>1 && 'the contact at '+dest+' is still '+units(n-1,'move')+' away after this step',
      contact && n===1 && patch && 'compare the linked patch near '+patch+' before and after contact',peers,change||false);
    const reason=project(()=>{
      const lead=cmd+' would take the controlled piece from '+from+' to '+to;
      const count=units(n,'move')+' including this one';
      const overlap=f.projection?.peers.filter(p=>same(p.at,f.expected)).length;
      const coincide=!!overlap && 'on replay step '+natural(f.replayTick)+', '+units(overlap,'recorded piece')+' should reach that same square';
      const other=comparison(f);
      if(contact && patch) {
        const t=f.contactChoice;
        const only=k==='replay.only_reachable_contact' && !f.retained;
        if(only) ensure(t && t.reachable===1 && t.considered>1 && t.moves===n);
        const delta=f.controls[f.input];
        ensure(delta && delta.length===2 && delta.every((d,i)=>Number.isInteger(d) && f.current[i]!+d===f.expected[i]));
        const distance=natural(Math.abs(delta[0])+Math.abs(delta[1]));
        const s=f.support;
        if(s) ensure(s.atStep<=s.tick && !s.timedShift);
        const floor=s && 'the landing at '+at(s.landing)+' on step '+natural(s.tick)+' depends on the recorded piece pressing the contact at '+at(s.contact)+' on step '+natural(s.atStep);
        return {reason:prose(only && 'only one of the '+units(t!.considered,'candidate contact')+' is reachable on the current map',
          'the contact at '+dest+' is '+units(n,'move')+' away',
          'based on the measured '+distance+'-pixel shift, '+lead,
          (!f.retained || !f.projection?.peers.length) && 'a narrow line leads to the patch near '+patch+', so test whether standing on the contact changes it',
          floor || peers,other,coincide||false)};
      }
      if(timing && f.crossing && f.linkedContact && f.pulse) {
        ensure(f.crossingDelay>1 && f.replayTick+f.crossingDelay-1===f.crossingTick);
        return {reason:prose('the recorded signal at '+at(f.linkedContact)+' flashed on step '+natural(f.pulse.tick),
          'to enter at '+at(f.crossing.entry)+' if it repeats in '+units(f.crossingDelay,'command')+' including this one, take '+cmd+' to '+to+' now',
          'the crossing would test whether the piece emerges at '+at(f.crossing.position),other && cmd+' starts a route of '+units(n,'move')+' to '+dest,other)};
      }
      if(k==='replay.reach_destination_with_recorded_contacts' && f.support && !f.support.timedShift) {
        const s=f.support;
        ensure(s.atStep<=s.tick && s.tick>=f.replayTick);
        return {reason:prose(lead+' on the way to the marked destination at '+dest+' in '+count,
          'a recorded piece should press the contact at '+at(s.contact)+' on step '+natural(s.atStep),
          'this should expose the floor needed at '+at(s.landing)+' on step '+natural(s.tick),other,coincide||peers)};
      }
    });
    return {expectation,...reason};
  });
}
