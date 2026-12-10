import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, sentences, site, termList, type Clause } from './reasoning-english.ts';
type Point = readonly [number, number];
export interface LocatedControlFacts {
  initial: boolean; index: number; separation: number; options: readonly { index: number; separation: number }[];
  changedControls: number; changedIndicators: number; distanceOrder: 'nearest' | 'farthest' | 'tied' | 'only'; continuing: boolean;
  clickPoint: Point; sourcePoint?: Point; changedRemotePoints: readonly Point[]; receiverPoints: readonly Point[];
  minimumChanges: number;
}
const pixel=(p:Point)=>site(p[0]+1,p[1]+1,'pixel');
export function contrastControlsChoice(f:LocatedControlFacts,evidence:readonly string[]) {
  const click=input(6,f.clickPoint), selected=noun('square',{modifier:'selected',location:pixel(f.clickPoint)});
  const clauses:Clause[]=[];
  if(f.initial) {
    clauses.push(action('have',{subject:noun('square',{modifier:'aligned',plural:true}),object:noun('appearance',{modifier:'identical',article:undefined})}));
    clauses.push(action('rank',{subject:selected,state:'first',instrument:noun('order',{modifier:'leftmost'}),destination:{preposition:'in',term:noun('row',{modifier:'uppermost'})}}));
  } else {
    clauses.push(action('change',{subject:noun('click',{modifier:'earlier',...(f.sourcePoint?{location:pixel(f.sourcePoint)}:{})}),object:count('control',f.changedControls),tense:'past'}));
    if(f.changedRemotePoints.length) clauses.push(action('change',{subject:noun('square',{modifier:'remote',plural:f.changedRemotePoints.length>1?true:undefined,location:termList(...f.changedRemotePoints.map(pixel))}),tense:'past'}));
    if(f.distanceOrder==='only') clauses.push(action('remain',{subject:count('square',1,undefined,'untested'),location:pixel(f.clickPoint)}));
    else if(f.distanceOrder==='tied') clauses.push(action('rank',{subject:selected,state:'first',instrument:noun('order',{modifier:'observed'}),destination:{preposition:'among',term:count('square',f.options.length,undefined,'untested')}}));
    else {
      // The rank uses the actual producer comparison; keep nearest and farthest distinct.
      clauses.push(action('rank',{subject:selected,state:'first',instrument:noun('distance',{modifier:f.distanceOrder}),destination:{preposition:'among',term:count('square',f.options.length,undefined,'untested')},extent:count('pixel',f.separation)}));
    }
  }
  clauses.push(action('test',{subject:click,object:noun('change',{of:noun('square',{modifier:'remote',plural:true})})}));
  const expected=sentences(
    check(action('appear',{subject:noun('change',{article:'a',modifier:'visible'}),destination:{preposition:'among',term:noun('square',{modifier:'remote',plural:true,location:termList(...f.receiverPoints.map(pixel))})}})),
    action('require',{subject:noun('test'),object:count('change',f.minimumChanges,undefined,'visible')}));
  return choiceRationale('contrast-controls.observed-coupling-distance.v1',sentences(...clauses),{...f},evidence,{expected});
}

