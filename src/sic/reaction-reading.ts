import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import { readReactionLayout, readReactionPositions, predictReaction } from './reactive-target.ts';
import { pursuitDirections, type PursuitDirection } from './pursuit-forecast.ts';
import { ensure, key, list, name, natural, point, prose, units } from './intent-language.ts';
import type { Reading, Sample } from './return-evidence.ts';

type Pair={actor:Point;peer:Point};
type Case={kind:string;mechanism:string;contact:boolean;before:Pair;projected:Pair;
  forecast:{hypotheses:{matches:number;order:PursuitDirection[]}[]}};
const eq=(a:Point,b:Point)=>a[0]===b[0]&&a[1]===b[1];
const place=(p:Point)=>'board position ('+point(p).join(', ')+')';
function travel(a:Point,b:Point){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  ensure(!dx||!dy);
  return eq(a,b)?'stay at '+place(a):'move '+(dx?(dx>0?'right':'left'):(dy>0?'down':'up'))+' to '+place(b);
}
const event=(who:string,a:Point,b:Point)=>who+(eq(a,b)?' stayed at '+place(a):' moved from '+place(a)+' to '+place(b));

// Freeze the set of equally supported direction orders *before* measuring the
// reply. An order is a hypothesis, not a probability or an independent vote.
function predictions(x:Sample) {
  const f=x.choice.facts as unknown as Case;
  ensure(f.kind==='tracked'&&f.mechanism==='search'&&!f.contact);
  const parts=geometricComponents(x.publicBefore.frame);
  const layout=readReactionLayout(x.publicBefore.frame,parts);
  ensure(layout);
  const start=readReactionPositions(parts,layout);
  ensure(start&&eq(start.actor,f.before.actor)&&eq(start.peer,f.before.peer));
  const selected=pursuitDirections.find(d=>d[0]===key(x.command));
  ensure(selected);
  const {actor,peer}=f.projected;
  ensure(eq(actor,[start.actor[0]+selected[1]*layout.pitch,start.actor[1]+selected[2]*layout.pitch])&&
    !!layout.cells[actor.join(',')]&&!eq(actor,start.peer));
  const hypotheses=f.forecast.hypotheses, best=natural(hypotheses[0]!.matches);
  const leaders=hypotheses.filter(h=>h.matches===best);
  const scores=new Map<string,{count:number;to:Point}>();
  const keys=new Set<string>();
  for(const {matches,order} of hypotheses){
    ensure(natural(matches)<=best&&order.length===pursuitDirections.length&&
      pursuitDirections.every(d=>order.some(t=>JSON.stringify(t)===JSON.stringify(d))));
    ensure(!keys.has(JSON.stringify(order)));
    keys.add(JSON.stringify(order));
    if(matches<best)continue;
    const to=predictReaction(layout,actor,start.peer,order), k=to.join(',');
    scores.set(k,{to,count:(scores.get(k)?.count??0)+1});
  }
  ensure(eq(predictReaction(layout,actor,start.peer,leaders[0]!.order),peer));
  const chosen=scores.get(peer.join(','))!;
  const others=[...scores.values()].filter(v=>!eq(v.to,peer));
  const expectation=others.length?prose('after '+name(key(x.command))+', watch the target at '+place(start.peer),
    'the route assumes it will '+travel(start.peer,peer),
    'among '+leaders.length+' equally supported direction orders, '+others.map(v=>v.count+(v.count===1?' predicts ':' predict ')+
      'a different reply ('+travel(start.peer,v.to)+')').join(' and ')):undefined;
  return {start,layout,chosen,others,actor,peer,expectation,scores};
}
export function reactionReading(x:Sample):Reading|undefined{
  if(!x.choice.criterion.startsWith('reactive-target.'))return;
  try{
    const {start,layout,others,actor,peer,expectation,scores}=predictions(x);
    const result:Reading={expectation};
    const now=readReactionPositions(geometricComponents(x.publicAfter.frame),layout),g=x.receipt.nativeCheck;
    if(!now||!eq(now.actor,actor))return result;
    const matched=eq(now.peer,peer);
    if(g.matched!==matched||g.experimentVerdict==='refuted'&&matched)return result;
    const actual=scores.get(now.peer.join(','));
    if(!actual)return result;
    const outcome=[event('the controlled piece',start.actor,now.actor),event('the target',start.peer,now.peer)];
    if(!matched&&g.reason==='sprite_response_diverged_replan'&&g.experimentVerdict==='refuted'){
      result.result=prose(...outcome,'the route expected the target to '+travel(start.peer,peer),
        (actual.count===1?'one competing direction order':units(actual.count,'competing direction order'))+' predicted the actual reply and gained support',
        'SIC replans from these positions');
    }else if(matched&&['both_sprite_positions_confirmed','pursuit_forecast_confirmed'].includes(g.reason)){
      result.result=prose(...outcome,others.length?'this supports the route’s forecast over the alternative '+
        (others.length===1?'reply':'replies')+' at '+list(others.map(v=>place(v.to))):
        'both positions match the forecast for this step');
    }
    return result;
  }catch(e){if(e instanceof RangeError||e instanceof TypeError)return;throw e;}
}
