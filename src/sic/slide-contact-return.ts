import type { NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, noun, pair, reference, sentences, site, such } from './reasoning-english.ts';

type Boards = {before:NativeRows; frames?:readonly NativeRows[]};
const center=([l,t,r,b]:NativeBox)=>site(1+Math.floor((l+r)/2),1+Math.floor((t+b)/2),'pixel');

// Contact is weaker than overlap. Check the shared edge in the original
// frames, including the previous position and the pre-transition boundary.
export function slideContactFinding(receipt:DirectionalReturn, choice:CapturedChoiceRationale, won:boolean, boards:Boards) {
  const check=receipt.nativeCheck, f=check?.observationFacts, before=choice.capturedAt.observationRef;
  const {frames}=boards;
  if (!frames?.length || !check || f?.schema!=='sic.slide-contact.v1' || f.family!=='sic_cavity_access'
    || check.family!==f.family || check.matched!==null || !check.observationRef
    || choice.criterion!=='cavity-access.measured-stop-or-contrasting-control.v1'
    || choice.facts.strategy!=='compare_access_to_slot' || !choice.evidence.includes(before)
    || f.beforeRef!==before || f.afterRef!==check.observationRef || f.input!==choice.facts.command
    || f.input!=='ACTION'+receipt.command || check.reason!==(won?'official_boundary':'observe_slide_and_stop')
    || receipt.toLevel!==receipt.fromLevel+Number(won) || !Number.isSafeInteger(f.frameIndex)
    || !Array.isArray(choice.facts.openings) || !Array.isArray(f.target) || f.target.length!==4
    || !f.target.every(Number.isSafeInteger)
    || choice.facts.openings.filter(box=>JSON.stringify(box)===JSON.stringify(f.target)).length!==1) return;
  const i=Number(f.frameIndex), frame=frames[i], prior=frames[i-1]??boards.before;
  if (!frame || firstSceneChange(boards.before,frames.slice(0,i+1))!==-1) return;
  const target=f.target as unknown as NativeBox;
  const [l,t,r,b]=target, w=r-l+1,h=b-t+1,ink=boards.before[t]?.[l];
  if (w<=0 || h<=0 || ink===undefined || b>=frame.length || r>=frame[0]!.length) return;
  function pixels(rows:NativeRows,dx:number,dy:number) {
    let n=0;
    for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(rows[y+dy]?.[x+dx]===ink)n++;
    return n;
  }
  const area=w*h;
  if ([boards.before,prior,frame].some(rows=>pixels(rows,0,0)!==area)) return;
  const adjacent=([[w,0],[-w,0],[0,h],[0,-h]] as const).filter(([dx,dy])=>{
    if(pixels(boards.before,dx,dy)*4>area || pixels(prior,2*dx,2*dy)!==area
      || pixels(frame,2*dx,2*dy)*4>area || pixels(frame,dx,dy)*4<3*area) return false;
    // Even a nearly full neighbour could have a gap along the shared edge.
    if(dx) return frame.slice(t,b+1).some(row=>row[dx>0?r+1:l-1]===ink);
    return frame[dy>0?b+1:t-1]?.slice(l,r+1).some(p=>p===ink);
  });
  if(adjacent.length!==1) return;
  const [dx,dy]=adjacent[0]!;
  return sentences(action('show',{subject:reference('frame',i+1),content:action('form',{
    subject:pair(noun('shape',{ink,location:center([l+dx,t+dy,r+dx,b+dy])}),
      noun('opening',{ink,location:center(target)})),object:noun('region',{article:'a',modifier:'connected'}),tense:'past'})}),
    won ? action('complete',{subject:such('SIC'),object:reference('level',receipt.fromLevel),tense:'past'})
      : action('remain',{subject:reference('level',receipt.fromLevel),state:'open',tense:'past'}),
    action('remain',{subject:noun('entry',{of:noun('piece',{article:'a'})}),state:'unconfirmed'}));
}
