import { action, check, color, count, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { ConfigurationReturnFacts } from './prepared-return.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';

/** Only the proposal can
 * describe which sites should change. A return is never needed for Check. */
export type Configuration = { trial: { from:string; expected:string; target:string };
  factors: readonly { site:NativePoint; values:readonly number[] }[] };
export function trackedCheck({trial, factors}:Configuration) {
  if (!trial) return;
  const { from, expected, target }=trial;
  if (!Array.isArray(factors) || factors.length<2 || ![from,expected,target].every(s=>typeof s === 'string' && /^[01]+$/.test(s) && s.length===factors.length)
    || !factors.every(f=>f && Array.isArray(f.site) && f.site.length===2 && f.site.every((v: number)=>Number.isSafeInteger(v)&&v>=0) && Array.isArray(f.values))
    || new Set(factors.map(f=>f.site.join(','))).size!==factors.length
    || !factors.every(f=>f.values.length===2 && f.values.every(Number.isSafeInteger) && f.values[0]!==f.values[1])) return;
  const changed=factors.flatMap((_,i)=>from[i]!==expected[i]?[i]:[]);
  if(changed.length!==1)return;
  const i=changed[0]!, f=factors[i]!, xy=site(f.site[0]+1,f.site[1]+1,'pixel');
  const peers=factors.length-1;
  return check(relate('while',
    action('become',{subject:noun('site',{ink:f.values[Number(from[i])],location:xy}),object:color(f.values[Number(expected[i])]!)}),
    action('keep',{subject:count('site',peers,undefined,'tracked'),object:noun('color',{article:peers===1?'its':'their',...(peers===1?{}:{plural:true})})})));
}

/** Strict subset of the same-level returns. The immediate combination can
 * be verified even when another control would be needed to reach the target. */
export function trackedResult(choice:Configuration, f:ConfigurationReturnFacts, beforeRef:string, afterRef:string,
  before:NativeRows, after:NativeRows): Clause | undefined {
  if (!trackedCheck(choice) || f.schema!=='sic.configuration-return.v1' || f.beforeRef!==beforeRef || f.afterRef!==afterRef
    || f.observedIn!=='settled_board' || f.completion || f.changedElsewhere || f.unchangedFrames || !f.combinationVerified
    || choice.factors.length!==f.sites.length) return;
  const {trial, factors}=choice;
  if(!f.sites.every(({site:[x,y],from,expected,target,actual},i)=>{
    const c=factors[i]!;
    return x===c.site[0] && y===c.site[1] && c.values[Number(trial.from[i])]===from && c.values[Number(trial.expected[i])]===expected
      && c.values[Number(trial.target[i])]===target && before[y]?.[x]===from && actual===expected && after[y]?.[x]===actual;
  }))return;
  const changed=f.sites.find(s=>s.from!==s.expected)!;
  const peers=f.sites.length-1;
  return sentences(
    action('change',{subject:noun('site',{location:site(changed.site[0]+1,changed.site[1]+1,'pixel')}),
      origin:color(changed.from),destination:{preposition:'to',term:color(changed.expected)},tense:'past'}),
    action('keep',{subject:count('site',peers,undefined,'tracked'),object:noun('color',{article:peers===1?'its':'their',...(peers===1?{}:{plural:true})}),tense:'past'}),
    action('be',{subject:noun('combination',{modifier:trial.expected===trial.target?'planned':'intermediate'}),state:'visible'}));
}
