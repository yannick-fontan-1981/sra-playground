/** Explain a projected entry into the target. Read no action result and run no search. */
import type { EncounterStep } from '../../../../src/sic/material-route-encounter.ts';
import type { AlternatingActor, AlternatingBox, AlternatingPosition as Point } from '../../../../src/logos-engine/v6-alternating-graph-observation.ts';
import { commandTerm } from '../../../../src/sic/choice-input-rationale.ts';
import { action, count, noun, pair, relate, site, such } from '../../../../src/sic/reasoning-english.ts';

type Prior = {
  mechanism: string; clearLanding: boolean; guardState: EncounterStep;
  current: AlternatingActor; projected: AlternatingBox; controls: Record<string,Point>;
};
const valid = (point: Point) => Array.isArray(point) && point.length===2 && point.every(x=>Number.isSafeInteger(x) && x>=0);
const same = (a: Point,b: Point) => a[0]===b[0] && a[1]===b[1];
const pixel = ([y,x]:Point) => site(x+1,y+1,'pixel');
const fits = (box:AlternatingBox,[y,x]:Point,size:number) =>
  box[0]===y && box[1]===x && box[2]===y+size-1 && box[3]===x+size-1;

export function encounterChoice(f:Prior, references: readonly string[], at: string) {
  const step=f.guardState;
  if (f.mechanism!=='encounter_route' || !step || !f.clearLanding || !at || !references.includes(at)
      || step.learning || step.measuringPatrols) return;
  const {current:start,expected:end,to}=step;
  const direction=commandTerm(step.input), delta=f.controls[step.input];
  if (!start.evidence.length || !start.evidence.every(ref=>references.includes(ref))
      || !direction || !delta || !valid(start.at) || !valid(start.target) || !valid(to)
      || !same(to,start.target) || !same(end.target,start.target) || !same(to,end.at) || same(to,start.at)
      || !fits(f.current.bbox,start.at,f.current.size) || !fits(f.projected,to,f.current.size)
      || !same([start.at[0]+delta[0],start.at[1]+delta[1]],to)) return;
  const n=start.patrols.length;
  if (!n || n!==end.patrols.length || start.fixed.length || end.fixed.length) return;
  const predicted=end.patrols.map(p=>p.position);
  const occupied=start.patrols.map(p=>p.position);
  if (![...predicted,...occupied,start.pursuer,end.pursuer].every(valid)
      || [...predicted,...occupied,start.pursuer,end.pursuer].some(p=>same(p,to))
      || new Set([...predicted,end.pursuer].map(p=>p.join(','))).size!==n+1
      || !same(start.trail[0]??start.pursuer,end.pursuer)) return;
  // A track can continue or reverse. Preserve the selected forecast instead of
  // inferring direction or identity from the next image.
  for (const [i,track] of start.patrols.entries()) {
    const [y,x]=track.position, [dy,dx]=track.heading;
    if (!same([y+dy,x+dx],predicted[i]!) && !same([y-dy,x-dx],predicted[i]!)) return;
  }
  const patrols=n===1 ? noun('patrol') : count('patrol',n,n);
  const movers=pair(patrols,noun('guard',{modifier:'following'}));
  const move=action('move',{subject:direction,object:noun('piece',{modifier:'controlled'}),tense:'can',
    origin:pixel(start.at),destination:{preposition:'onto',term:noun('target',{location:pixel(to)})}});
  const forecast=action('predict',{subject:such('SIC'), content:action('end',{
    subject:movers,object:noun('step',{article:'this'}),manner:'elsewhere'})});
  return {clause:relate('because',move,forecast), facts:{from:start.at,to,input:step.input,
    projectedPatrols:predicted,projectedPursuer:end.pursuer, observation:at,evidence:start.evidence}};
}
