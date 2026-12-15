import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { lightRouteChoice, type LightRouteFacts } from './choice-spatial-rationales.ts';
import { collectLightTiming, exposureMask, type LightTiming } from './lit-route-timing.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Command = { id: number; data?: { x: number; y: number } };
type Scene = { actor: NativePoint; goal: NativePoint; stripe: number[]; walls: number; light: number;
  litBox: NativeBox; guards: { ink: number; boxes: NativeBox[] }; tiles: { point: NativePoint; lit: number }[] };
type Reading = { reason?: Clause; expectation?: Clause; result?: Clause };
const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x,y]: NativePoint) => site(x+1,y+1,'pixel');
const horizontal = noun('stripe',{article:'the',modifier:'horizontal',plural:true});
const cycle = noun('cycle',{article:'the',modifier:'measured'});
const lights = noun('light',{article:'the'});
const patrols = noun('patrol',{article:'the',plural:true});
const sic = such('SIC');
const pitch = 4; // Footprint and travel model of the captured lit-route criterion.

function striped(rows: NativeRows, [x,y]: NativePoint, inks: number[], upright=false) {
  for (let dy=0;dy<pitch;dy++) for (let dx=0;dx<pitch;dx++)
    if (rows[y+dy]?.[x+dx]!==inks[(upright?dx:dy)%2]) return false;
  return true;
}
function unique(rows: NativeRows, point: NativePoint, inks: number[], upright=false) {
  if (!striped(rows,point,inks,upright)) return false;
  for (let y=point[1]%pitch;y+pitch<=rows.length-pitch;y+=pitch)
    for (let x=point[0]%pitch;x+pitch<=rows[0]!.length;x+=pitch)
      if ((x!==point[0]||y!==point[1]) && striped(rows,[x,y],inks,upright)) return false;
  return true;
}

// Check the entire interpolated path, not just the phases at tile centres.
function path(f: LightRouteFacts, s: Scene, clock: LightTiming, width: number) {
  if (!f.route.length || f.routeLength!==f.route.length || !same(f.route.at(-1),f.target)
      || f.transitFrames!==pitch*f.route.length || !clock.period) return;
  const track: NativePoint[]=[s.actor];
  let [x,y]=s.actor;
  for (const tile of f.route) {
    if (!Array.isArray(tile) || tile.length!==2 || !s.tiles.some(t=>same(tile,t.point))) return;
    const dx=tile[0]!-x, dy=tile[1]!-y;
    if (Math.abs(dx)+Math.abs(dy)!==pitch || (dx && dy)) return;
    for(let i=0;i<pitch;i++) {
      x+=Math.sign(dx);
      y+=Math.sign(dy);
      const mask=atob(clock.samples[(clock.elapsed+track.length)%clock.period]!);
      for(let j=0;j<pitch;j++) for(let k=0;k<pitch;k++) {
        const bit=(y+j)*width+x+k;
        if (mask.charCodeAt(bit>>3)&(1<<(bit&7))) return;
      }
      track.push([x,y]);
    }
  }
  return track;
}

export function temporalReading(choice: CapturedChoiceRationale, command: Command, before: NativeRows,
  after?: NativeRows, frames?: readonly NativeRows[]): Reading | undefined {
  if (choice.criterion!=='lit-route.exposure-ranking-and-measured-phase.v1') return;
  const f=choice.facts as unknown as LightRouteFacts;
  const s=f.scene as Scene, clock=f.timing as LightTiming|null;
  const width=before[0]?.length, height=before.length;
  const board=(r:NativeRows)=>r?.length===height && r.every(row=>row.length===width);
  const point=(p:NativePoint)=>Array.isArray(p) && p.length===2 && p.every(Number.isSafeInteger)
    && p[0]>=0 && p[1]>=0 && p[0]+pitch<=width! && p[1]+pitch<=height-pitch;
  if (!width || !board(before) || !s?.guards || !point(s.actor) || !point(s.goal)
      || !same(f.origin,s.actor) || !same(f.goal,s.goal) || !Array.isArray(s.tiles)
      || !Array.isArray(s.stripe) || s.stripe.length!==2 || !Array.isArray(f.route)
      || !Array.isArray(s.litBox) || s.litBox.length!==4 || !s.litBox.every(Number.isSafeInteger)
      || !Array.isArray(s.guards.boxes) || !s.guards.boxes.length
      || !Array.isArray(f.compared) || !Array.isArray(choice.evidence)
      || !['sample','timed_route'].includes(f.kind)) return;
  const inks=[...s.stripe,s.walls,s.light,s.guards.ink];
  if (!inks.every(Number.isSafeInteger) || new Set(inks).size!==inks.length || before[1]?.[1]!==s.walls
      || !unique(before,s.actor,s.stripe)) return;
  const view={...s,guardInk:s.guards.ink};
  const mask=(rows:NativeRows)=>exposureMask(rows,view,pitch);
  const start=mask(before);
  if (clock===null) {
    if (f.samples!==0 || f.period!==null || f.pauseFrames!==undefined) return;
  } else {
    if (!Array.isArray(clock?.samples) || !clock.samples.length || clock.stopped
        || !Number.isSafeInteger(clock.elapsed) || clock.elapsed<0 || !Number.isSafeInteger(clock.waitTicks)
        || clock.waitTicks<=0 || f.pauseFrames!==clock.waitTicks || f.samples!==clock.samples.length
        || (f.period??0)!==clock.period || !Number.isSafeInteger(clock.period)
        || (clock.period ? clock.period!==clock.samples.length || clock.elapsed<clock.period
          : clock.elapsed+1!==clock.samples.length || clock.elapsed%clock.waitTicks!==0)
        || clock.samples.some(m=>typeof m!=='string' || m.length!==start.length || !/^[A-Za-z0-9+/]+={0,2}$/.test(m))
        || clock.samples[clock.elapsed%f.samples]!==start) return;
  }
  const reconstructed=lightRouteChoice(f,choice.evidence);
  if (!same(choice.clause,reconstructed.clause) || !same(choice.expected,reconstructed.expected)) return;
  const [left,top,right,bottom]=s.litBox;
  if (left<0 || top<0 || right>=width || bottom>=height || left>right || top>bottom) return;
  const focus=before[top]!.findIndex((ink,x)=>x>=left && x<=right && ink===s.light);
  // Later clicks share the original board reference. Its lit region may have
  // moved. Require the full predicted mask at this instant, already checked
  // above. Only an actual sample uses the location of the original light.
  const plan=f.timingPlan;
  if (plan && (!clock?.period || plan.start!==clock.elapsed || f.transitFrames===undefined || plan.through!==clock.elapsed+f.transitFrames)) return;
  if (focus<0 && !(plan?.projected && f.kind==='timed_route' && before.some(row=>row.includes(s.light)))) return;
  const source=at(s.actor);
  const waiting=f.kind==='sample';
  const returned=!!after && board(after) && !!frames?.length && frames.every(board) && same(frames.at(-1),after);
  if (waiting) {
    if (command.id!==5 || command.data || f.period!==null || f.route.length || f.routeLength!==0
        || f.transitFrames!==0 || !same(f.target,s.actor)) return;
    const tile=s.tiles.find(t=>same(t.point,s.actor));
    if (!tile || tile.lit!==0) return;
    const reason=sentences(clock
      ? action('establish',{subject:count('observation',f.samples,undefined,'consecutive'),
          negative:true,tense:'past',object:noun('cycle',{article:'a'})})
      : f.interrupted
        ? action('begin',{object:noun('measurement',{article:'a',modifier:'new'}),
            destination:{preposition:'after',term:noun('interruption',{article:'the'})}})
        : action('show',{subject:noun('tile',{article:'the',modifier:'current'}),object:noun('light',{article:'no'})}),
      relate('so',action('press',{object:input(command.id),purpose:action('watch',{object:pair(lights,patrols),origin:source})}),
        action('time',{subject:sic,tense:'can',object:noun('crossing',{article:'the'})})));
    const area=noun('light',{article:'the',location:at([focus,top])});
    const expectation=sentences(check(action('stay',{subject:horizontal,location:source})),
      action('follow',{object:pair(area,patrols),...(clock && {extent:count('frameInterval',clock.waitTicks)})}));
    const reading:Reading={reason,expectation};
    if (!returned || !unique(after!,s.actor,s.stripe) || !frames!.every(r=>striped(r,s.actor,s.stripe))) return reading;
    // The corner of a lit region can remain fixed while its edge moves.
    // Require an actual change inside the captured area, in a cited frame.
    const changed=frames!.findIndex(r=>r.slice(top,bottom+1).some((row,dy)=>
      row.slice(left,right+1).some((v,dx)=>(v===s.light)!==(before[top+dy]![left+dx]===s.light))));
    if (changed<1) return reading;
    const next=collectLightTiming(clock,before,after!,frames!,view,pitch);
    if (!next || next.stopped) return reading;
    const stayed=relate('while',action('stay',{subject:horizontal,location:source,tense:'past'}),
      action('change',{subject:lights,tense:'past',destination:{preposition:'in',term:reference('frame',changed+1)}}));
    const measured=count('observation',next.elapsed+1,undefined,'consecutive');
    reading.result=sentences(stayed,next.period
      ? relate('so',action('support',{subject:measured,object:noun('cycle',{article:'a',of:count('frameInterval',next.period)})}),
        action('test',{subject:sic,tense:'can',object:noun('route',{article:'a'}),instrument:cycle}),'comma')
      : relate('but',action('record',{subject:sic,object:measured,tense:'past'}),
        action('remain',{subject:noun('timing',{article:'the',of:noun('crossing',{article:'the'})}),state:'unconfirmed'}),'comma'));
    return reading;
  }
  if (!clock?.period || command.id!==6 || !command.data || !f.target || f.lit!==0
      || command.data.x!==f.target[0]!+1 || command.data.y!==f.target[1]!+1) return;
  const track=path(f,s,clock,width);
  if (!track) return;
  const end=track.at(-1)!, exit=same(end,s.goal), intervals=track.length-1;
  const destination=noun(exit?'exit':'tile',{article:'the',location:at(end)});
  const reason=relate('because',action('select',{object:destination}),
    action('predict',{subject:noun('cycle',{article:'the',of:count('frameInterval',clock.period)}),
      content:action('avoid',{subject:noun('piece',{article:'the'}),object:pair(lights,patrols),
        extent:count('tile',f.routeLength)})}));
  const reading:Reading={reason};
  if (exit && !unique(before,s.goal,s.stripe,true)) return reading;
  reading.expectation=sentences(action('follow',{object:horizontal,origin:source,extent:count('frameInterval',intervals)}),
    relate('if',check(action(exit?'cover':'reach',{subject:horizontal,object:exit
      ? noun('stripe',{article:'the',modifier:'vertical',plural:true,location:at(end)}) : destination,
      destination:{preposition:'in',term:reference('frame',intervals+1)}})),
      action('show',{subject:reference('frame',1),object:noun('position',{article:'the',modifier:'initial'})})));
  if (exit || !returned || !unique(after!,end,s.stripe) || frames!.length<track.length
      || !track.every((p,i)=>striped(frames![i]!,p,s.stripe))
      || mask(after!)!==clock.samples[(clock.elapsed+intervals)%clock.period]) return reading;
  reading.result=sentences(action('reach',{subject:horizontal,object:destination,tense:'past',
      destination:{preposition:'in',term:reference('frame',track.length)}}),
    relate('so',action('match',{subject:pair(lights,patrols),object:noun('prediction',{article:'the'}),tense:'past'}),
      action('use',{subject:sic,object:cycle,tense:'can',purpose:action('prepare',{object:noun('crossing',{article:'the',modifier:'next'})})}),'comma'));
  return reading;
}
