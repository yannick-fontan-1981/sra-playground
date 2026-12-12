import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { action, count, noun, sentences, site, type Clause } from './reasoning-english.ts';

const position=(p:unknown):p is [number,number] => Array.isArray(p) && p.length===2
  && p.every(v=>typeof v==='number' && Number.isSafeInteger(v*2) && v>=0);
const same=(a:[number,number],b:[number,number])=>a[0]===b[0] && a[1]===b[1];

/** Settled positions only. Even if every frame is occupied this cannot imply
 * a win or a prediction about the next click. */
export function framedTrial(choice:CapturedChoiceRationale,raw:unknown,returned?:string):Clause|undefined {
  if (!choice.criterion.startsWith('input.') || choice.facts.depth!==0 || !raw || typeof raw!=='object' || !returned) return;
  const f=raw as Record<string,unknown>;
  if(f.schema!=='sic.framed-trial.v1' || f.beforeRef!==choice.capturedAt.observationRef || f.afterRef!==returned
    || !Array.isArray(f.rooms) || !f.rooms.length) return;
  const frames=new Set<string>();
  let occupied=0, unfilled:[number,number]|undefined;
  for(const room of f.rooms){
    if(!room || !position(room.from) || !position(room.to) || !same(room.from,room.to))return;
    if(room.frame===null)continue;
    if(!position(room.frame)||frames.has(String(room.frame)))return;
    frames.add(String(room.frame));
    if(same(room.to,room.frame))occupied++;
    else unfilled??=room.frame;
  }
  if(!frames.size)return;
  const checks=[action('stay',{subject:count('piece',f.rooms.length,f.rooms.length,'tracked'),tense:'past',
    manner:'in place',destination:{preposition:'after',term:noun('click')}}),
    action('be',{subject:count('framedPosition',occupied,frames.size),state:'occupied',tense:'past'})];
  if(unfilled && unfilled.every(Number.isInteger))checks.push(action('be',{subject:noun('frame',{location:site(unfilled[0]+1,unfilled[1]+1,'pixel')}),
    state:'empty',tense:'past'}));
  return sentences(...checks);
}
