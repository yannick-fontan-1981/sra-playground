import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import { carryChoiceRationale, type CarryChoiceFacts } from './choice-navigation-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, sentences, site, type Clause } from './reasoning-english.ts';

export interface SequentialCarryDisplay {
  readonly ink: number;
  readonly expectedActor: NativeBox;
  readonly nextPickup?: { readonly ink:number; readonly box:NativeBox };
  readonly finalDelivery:boolean;
  readonly total:number;
}
const corner=(b:NativeBox)=>site(b[0]+1,b[1]+1,'pixel');

export function sequentialCarryChoice(f:CarryChoiceFacts,d:SequentialCarryDisplay,evidence:readonly string[]) {
  const base=carryChoiceRationale({...f,...(f.held?{object:f.held}:{})},evidence);
  const objectBox=f.held??f.object;
  const object=noun('object',{ink:d.ink,...(objectBox?{location:corner(objectBox)}:{})});
  const frame=noun('receiver',{ink:d.ink,...(f.frame?{location:corner(f.frame)}:{})});
  const carrier=noun('carrier');
  const next=d.nextPickup?noun('object',{ink:d.nextPickup.ink,location:corner(d.nextPickup.box)}):null;
  const why:Clause[]=[],expected:Clause[]=[];
  if(f.phase==='release') {
    why.push(action('reach',{subject:object,object:noun('region',{modifier:'receiving'}),tense:'past'}));
    why.push(action('transfer',{subject:noun('release',{of:object}),object,
      destination:{preposition:'to',term:frame},tense:'can'}));
    if(d.finalDelivery) why.push(action('complete',{subject:noun('release',{of:object}),
      object:count('delivery',d.total,d.total),tense:'should'}));
    else if(next) why.push(action('free',{subject:noun('release',{of:object}),object:carrier,
      purpose:action('prepare',{object:noun('pickup',{of:next})})}));
    expected.push(check(action('occupy',{subject:object,object:frame})),check(action('become',{subject:carrier,state:'empty'})));
    if(d.finalDelivery) expected.push(check(action('contain',{subject:count('receiver',d.total,d.total),
      object:noun('object',{modifier:'matching',plural:true})})),check(action('advance',{subject:noun('counter',{modifier:'official'})})));
  } else {
    why.push(base.clause);
    if(f.phase==='approach') why.push(action('fit',{subject:object,object:frame}));
    if(f.phase==='align'&&f.nextPickup&&next) why.push(action('reach',{subject:noun('return',{modifier:'projected',of:carrier}),
      object:next,tense:'can'}));
    if(f.phase==='return') why.push(action('require',{subject:noun('pickup',{of:object}),
      object:noun('return',{of:carrier}),destination:{preposition:'to',term:noun('region',{modifier:'initial'})}}));
    if(f.phase==='take') expected.push(check(action('leave',{subject:object,object:corner(f.object!)})),
      check(action('appear',{subject:noun('object',{ink:d.ink}),destination:{preposition:'beside',term:carrier}})),
      check(action('stay',{subject:carrier,manner:'in place'})));
    else {
      expected.push(check(action('reach',{subject:carrier,object:corner(d.expectedActor)})));
      if(f.held) expected.push(check(action('move',{subject:pair(carrier,noun('object',{ink:d.ink})),state:'together'})));
      if(f.phase==='approach') expected.push(check(action('stay',{subject:object,manner:'in place'})));
      if(f.phase==='cross') expected.push(check(action('appear',{subject:noun('object',{ink:d.ink}),
        destination:{preposition:'in',term:noun('region',{modifier:'receiving'})}})));
      if(f.phase==='return'&&(f.delivered??0)>0) expected.push(check(action('remain',{
        subject:count('delivery',f.delivered!),state:'complete'})));
    }
  }
  return choiceRationale('sequential_carry_detail.'+f.phase+(d.finalDelivery?'.final_delivery':''),
    sentences(...why),{...f,display:d},evidence,{expected:sentences(...expected)});
}
