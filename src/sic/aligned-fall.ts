import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { GravityClarityFacts } from './choice-gravity-clarity.ts';
import { action, count, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

const integer = (n: unknown): n is number => Number.isSafeInteger(n);

/** Coordinates of the edited tile belong to the decision image. A landing
 * is reported in the returned image, displacement in the aligned terrain. */
export function alignedFall(f: Readonly<Record<string,unknown>>, choice: CapturedChoiceRationale,
  after: string, reason: string, matched: boolean|null|undefined): Clause | undefined {
  if (f.schema !== 'sic.aligned-fall.v1' || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== after
    || !choice.criterion.startsWith('gravity_clarity.')) return;
  const {start,selected,end,width,shift,landing,supports}=f;
  const {sites,at,edit,frontier,direction}=choice.facts as unknown as GravityClarityFacts;
  const scene=choice.facts.scene as {width:number;tiles:readonly string[]} | undefined;
  if (!sites || !integer(start) || !integer(selected) || !integer(end) || !integer(width) || width<=0
    || !integer(shift) || !integer(landing) || !Array.isArray(supports) || !supports.every(integer)
    || !scene || !('width' in scene) || scene.width!==width || !Array.isArray(scene.tiles)
    || start!==at || start<0 || start>=scene.tiles.length || end<0 || end>=scene.tiles.length
    || selected!==sites.selected[1]*width+sites.selected[0] || landing!==Math.floor(end/width)+shift
    || new Set(supports).size!==supports.length || !supports.every(i=>i>=0 && i<scene.tiles.length
        && scene.tiles[i+shift*width]==='air' && Math.abs(i%width-selected%width)
           +Math.abs(Math.floor(i/width)+shift-Math.floor(selected/width))===1)) return;
  const cell=(n:number)=>site(n%width+1,Math.floor(n/width)+1);
  const movement=landing-Math.floor(start/width);
  const result:Clause[]=[];
  const tile=noun('tile',{location:cell(selected)});
  const opened=action('open',{subject:tile,tense:'past'});
  const spread=action('appear',{subject:noun('support',{article:supports.length>1?undefined:'a',plural:supports.length>1?true:undefined,
    modifier:'new',location:termList(...supports.map(cell))}),tense:'past'});
  if (f.spreadInstead) {
    if (reason!=='support_propagation_observed_instead_of_inversion' || matched!==false || edit!=='invert'
      || !f.cleared || supports.length<2 || f.inverted || end%width!==start%width || movement*sites.previousDirection<0) return;
    result.push(opened,spread,action('confirm',{subject:noun('landing',{location:cell(end)}),
      negative:true,tense:'past',object:noun('inversion',{modifier:'predicted'})}));
    return sentences(...result);
  }
  if (matched!==true || frontier || movement*direction<0 || (f.memory && f.animation)) return;
  if (f.inverted && edit==='invert') result.push(action('reverse',{subject:tile,object:noun('fall'),tense:'past'}));
  else if (f.solidified) result.push(action('become',{subject:tile,object:noun('support',{modifier:'solid',article:'a'}),tense:'past'}));
  else if (edit && (f.opened||f.cleared)) result.push(opened);
  else if (edit) return;
  if (supports.length) result.push(spread);
  const piece=noun('piece');
  if (movement) result.push(relate('and', action('move',{subject:piece,object:count('row',Math.abs(movement)),
    manner:movement<0?'up':'down',tense:'past'}),action('reach',{object:cell(end),tense:'past',...(shift?{destination:{preposition:'in' as const,term:noun('view',{modifier:'new'})}}:{})})));
  else if (end%width!==start%width) result.push(action('move',{subject:piece,origin:cell(start),tense:'past',
    destination:{preposition:'to',term:cell(end)}}));
  else result.push(action('stay',{subject:piece,location:cell(end),tense:'past'}));
  if (shift) result.push(action('shift',{subject:noun('view'),object:count('row',Math.abs(shift)),manner:shift<0?'up':'down',tense:'past'}));
  if (f.memory || f.animation) result.push(action('confirm',{subject:noun('terrain',{modifier:f.memory?'mapped':'matching',
    ...(f.animation?{of:noun('animation')}: {})}),object:noun('landing'),tense:'past'}));
  return sentences(...result);
}
