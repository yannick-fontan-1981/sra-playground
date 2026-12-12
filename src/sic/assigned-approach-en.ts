import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import { addressedCommandLabel } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';

const point=(p:unknown):p is Point=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger);
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const pixel=([x,y]:Point)=>`pixel (${x+1}, ${y+1})`;

// Recompute the ranking on the measured controls. Do not extend this to
// a detour, a shortest route or a step with an unobserved outline.
export function assignedApproach(c:Choice,palette:readonly string[]){
  if(c.criterion!=='marker_placement.follow_assigned_fit'||!c.expected)return;
  const f=c.facts as unknown as MarkerChoiceFacts & {display?:MarkerPlacementDisplay};
  const {placement:p,from,next,acquiredControls:controls}=f, prev=c.continuation;
  if(!p||f.mode!=='move'||f.source||f.contact||f.routeCommands!==undefined
    ||!point(p.pose)||!point(from)||!point(next)||!same(from,f.cursor)
    ||!palette[p.ink]||f.display?.pieceInk!==p.ink||f.display.unobservedSupportPixels!==0
    ||!Number.isSafeInteger(p.markers)||p.markers<2||!Array.isArray(controls)
    ||!Array.isArray(f.unmeasured)||f.unmeasured.length||![...from,...next,...p.pose].every(k=>k>=0))return;
  if(c.capturedAt.stepIndex===0 ? prev||!c.evidence.includes(c.capturedAt.observationRef)
    : !prev?.matched||prev.action!==c.capturedAt.sequence||prev.observationRef!==c.capturedAt.observationRef
      ||prev.reason!=='compare_frozen_joint_supports'||prev.guard!=='bind_control_focus_and_registered_composite')return;
  const gap=([x,y]:Point)=>Math.abs(x-p.pose[0])+Math.abs(y-p.pose[1]);
  const measured=new Set<string>(),reducing:string[]=[];
  for(const item of controls){
    if(!Array.isArray(item)||item.length!==2||typeof item[0]!=='string'||!/^ACTION[1-4]$/.test(item[0])
      || measured.has(item[0])||!point(item[1]))return;
    const [dx,dy]=item[1];
    if((dx===0)===(dy===0))return;
    const projected:Point=[from[0]+dx,from[1]+dy];
    if(item[0]===f.command&&!same(next,projected))return;
    if(gap(projected)<gap(from))reducing.push(item[0]);
    measured.add(item[0]);
  }
  if(reducing[0]!==f.command||!same(reducing,f.reducingCommands)||reducing.length>2||measured.size!==4)return;
  const button=addressedCommandLabel(f.command);
  const target=`At ${pixel(p.pose)}, the ${colorName(p.ink,palette)} piece would cover all ${p.markers} assigned marks.`;
  const tie=reducing.length===2 ? `${addressedCommandLabel(reducing[1]!)} also brings it closer, but SIC measured ${button} first.`
    : `Only ${button} reduces the gap among the measured moves.`;
  const step=`${button} should move it from ${pixel(from)} to ${pixel(next)}.`;
  return [prev?`Action ${prev.action} matched the prediction.`:'',target,step,tie].filter(Boolean).join(' ');
}
