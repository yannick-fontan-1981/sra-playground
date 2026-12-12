import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import { gripStateMatches, type GripState, type GripLeg, type GripTerrain } from './gripped-pursuit.ts';
import { pursuitDirections } from './pursuit-forecast.ts';
import { action, check, count, input, noun, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Source = {
  kind: string; before: unknown; projected: unknown; rank: unknown; forecast: unknown;
  beforeDistance: number | null; afterDistance: number | null; milestone: string | null;
  beforePeers: number; afterPeers: number; blocksRetreat: boolean; contact: boolean;
};
const same = (p: Point, q: Point) => p[0] === q[0] && p[1] === q[1];
const has = (points: Point[], p: Point) => points.some(q => same(p, q));
const point = (v: unknown): v is Point => Array.isArray(v) && v.length === 2 && v.every(n => Number.isSafeInteger(n) && n >= 0);
export const trackedPixel = ([x,y]: Point) => site(x+1,y+1,'pixel');
const pixel = trackedPixel;
const piece = noun('piece',{modifier:'controlled'});
export function trackedState(v: unknown): v is GripState {
  const s = v as GripState | undefined;
  return !!s && point(s.actor) && Array.isArray(s.peers) && s.peers.every(point) &&
    Array.isArray(s.obstacles) && s.obstacles.every(point) && (s.held == null || point(s.held));
}
export function targets(peers: Point[], past = false): Clause {
  const subject = noun('board');
  return action('show',{subject, ...(past ? {tense:'past'} : {}),
    object:peers.length ? count('target',peers.length,undefined,'moving') : noun('target',{article:'no',plural:true,modifier:'moving'}),
    ...(peers.length ? { location:termList(...peers.map(pixel)) } : {})});
}

/** State transitions in the retained route distinguish reaching an obstacle,
 * picking it up and making contact. No projected position is an observation. */
function gripReason(f: Source, start: GripState, end: GripState) {
  const route = (f.rank as {route?: GripLeg[]} | null)?.route;
  const terrain = (f.forecast as {terrain?: GripTerrain} | null)?.terrain;
  if (!terrain || !Array.isArray(route) || !route.length || !route.every(leg => trackedState(leg?.expected)) ||
      !gripStateMatches(route[0]!.expected,end)) return;
  const key = route[0]!.input;
  if (!/^ACTION[1-5]$/.test(key)) return;
  const command = input(Number(key.slice(6))), clauses: Clause[] = [];
  if (key === 'ACTION5') {
    const at = start.held ?? end.held;
    if (!at || !!start.held === !!end.held) return;
    clauses.push(action(start.held?'release':'hold',{subject:piece,tense:'can',
      object:noun('obstacle',{modifier:'adjacent',location:pixel(at)}),instrument:command}));
    if (start.held && f.blocksRetreat) clauses.push(action('block',{subject:noun('obstacle'),
      tense:'may',object:noun('retreat',{article:'a'})}));
  } else {
    clauses.push(action('move',{subject:command,object:piece,tense:'can',
      destination:{preposition:'to',term:pixel(end.actor)}}));
    if (f.contact) {
      const possible = pursuitDirections.map(([,dx,dy]):Point => [end.actor[0]+dx*terrain.pitch,end.actor[1]+dy*terrain.pitch])
        .filter(p => terrain.cells[p.join()]);
      const obstacles = possible.filter(p => has(end.obstacles,p) || !!end.held && same(end.held,p));
      const others = possible.filter(p => has(start.peers,p));
      if (!has(start.peers,end.actor) || possible.some(p=>!has(obstacles,p) && !has(others,p))) return;
      clauses.push(action('predict',{subject:noun('model'),object:noun('retreat',{article:'no',modifier:'free'}),
        destination:{preposition:'for',term:noun('target',{location:pixel(end.actor)})}}));
      if (obstacles.length) clauses.push(action('block',{subject:count('obstacle',obstacles.length,undefined,'movable'),
        object:termList(...obstacles.map(pixel)),tense:'would'}));
      if (others.length) clauses.push(action('occupy',{subject:count('target',others.length,undefined,'other'),
        object:termList(...others.map(pixel))}));
    } else if (f.beforeDistance !== null && f.afterDistance !== null && f.beforeDistance !== f.afterDistance) {
      clauses.push(action(f.beforeDistance>f.afterDistance?'reduce':'increase',{subject:noun('step',{article:'this'}),tense:'can',object:noun('gap',{modifier:'projected'}),
        origin:count('square',f.beforeDistance),destination:{preposition:'to',term:count('square',f.afterDistance)}}));
    }
  }
  for (let i=1;i<route.length;i++) {
    const old=route[i-1]!.expected, next=route[i]!.expected;
    const kind = route[i]!.input==='ACTION5' ? old.held?'release':'pickup'
      : next.peers.length < old.peers.length ? 'contact' : null;
    if (!kind) continue;
    const at = kind==='contact' ? next.actor : old.held ?? next.held;
    if (!at || kind!==f.milestone) return;
    clauses.push(action('predict',{subject:noun('model'),object:noun(kind,{article:'a',location:pixel(at),
      ...(kind==='contact'?{}:{of:noun('obstacle',{modifier:'movable'})})}),
      destination:{preposition:'after',term:count('command',i,undefined,'additional')}}));
    if (kind==='contact') clauses.push(action('leave',{subject:noun('contact',{article:'this'}),tense:'would',
      object:next.peers.length ? count('target',next.peers.length,undefined,'moving') : noun('target',{article:'no',modifier:'moving',plural:true}),
      ...(next.peers.length ? {location:termList(...next.peers.map(pixel))} : {})}));
    break;
  }
  return sentences(...clauses);
}

export function trackedPrediction(f:Source) {
  if (f.kind!=='grip' && f.kind!=='chase') return;
  const a=f.before, b=f.projected;
  if (!trackedState(a) || !trackedState(b) || f.beforePeers!==a.peers.length || f.afterPeers!==b.peers.length) return;
  const clauses: Clause[] = [];
  if (!!a.held !== !!b.held) {
    const at = (a.held ?? b.held)!;
    if (!same(a.actor,b.actor) || !has(a.held?b.obstacles:a.obstacles,at)) return;
    const obstacle=noun('obstacle',{location:pixel(at)});
    clauses.push(check(action('change',{subject:obstacle,object:noun('appearance',{article:'its'})})),
      check(a.held ? action('stay',{subject:noun('obstacle'),location:pixel(at)}) : action('hold',{subject:piece,object:noun('obstacle')})));
  } else {
    clauses.push(check(action('move',{subject:piece,origin:pixel(a.actor),destination:{preposition:'to',term:pixel(b.actor)}})));
    if (a.held && b.held) clauses.push(check(action('move',{subject:noun('obstacle',{modifier:'held'}),
      origin:pixel(a.held), destination:{preposition:'to',term:pixel(b.held)}})));
    const pushed = b.obstacles.filter(p=>!has(a.obstacles,p));
    if (pushed.length===1 && has(a.obstacles,b.actor)) clauses.push(check(action('move',{subject:noun('obstacle'),
      origin:pixel(b.actor), destination:{preposition:'to',term:pixel(pushed[0]!)}})));
  }
  clauses.push(check(targets(b.peers)));
  return { expected:sentences(...clauses), why:f.kind==='grip'?gripReason(f,a,b):undefined };
}
