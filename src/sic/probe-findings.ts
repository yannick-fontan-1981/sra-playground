import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange, observeWholeShapeRecolor } from './completion-evidence.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action,color,count,input,noun,pair,reference,sentences,site,such,type Clause } from './reasoning-english.ts';
type Boards={readonly before:NativeRows;readonly after:NativeRows;readonly frames?:readonly NativeRows[]};
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const natural=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const point=(p:unknown):p is NativePoint=>Array.isArray(p)&&p.length===2&&p.every(natural);
const px=([x,y]:NativePoint)=>site(x+1,y+1,'pixel');
const complete=(n:number)=>action('complete',{subject:such('SIC'),object:reference('level',n),tense:'past'});
const unknown=()=>action('remain',{subject:noun('condition',{modifier:'winning'}),state:'unknown'});
function patch(before:NativeRows,after:NativeRows){
  if(!before.length||!before[0]?.length||before.length!==after.length||before.some((r,i)=>r.length!==after[i]?.length))return;
  const {regions}=measureChangedRegions(before,after);
  const first=regions[0];
  if(!first||first.pixels<2||first.pixels===regions[1]?.pixels)return;
  const [l,t,r,b]=first.box;
  return [action('change',{subject:count('pixel',first.pixels,undefined,'connected'),tense:'past',
    destination:{preposition:'between',term:pair(px([l,t]),px([r,b]))}}),
    ...(regions.length>1?[action('change',{subject:count('region',regions.length-1,undefined,'other'),tense:'past'})]:[])];
}

export function probeFinding(r:DirectionalReturn,c:CapturedChoiceRationale,won:boolean,boards:Boards):Clause|undefined{
  const check=r.nativeCheck, f=check?.observationFacts, {before,after,frames=[]}=boards;
  if(!check||!check.observationRef||c.capturedAt.sequence+1!==r.sequence||c.capturedAt.level!==r.fromLevel
    ||!check.observationRef.startsWith(r.sessionId+':epoch:')||!c.capturedAt.observationRef.startsWith(r.sessionId+':epoch:'))return;
  if(check.family==='sic_public_input_exploration'&&c.criterion.startsWith('input.')&&c.facts.depth===0&&r.command>=1&&r.command<=4
    &&(c.facts.comparison as {probe?:string}|undefined)?.probe==='ACTION'+r.command){
    if(won){
      const boundary=firstSceneChange(before,frames);
      const prior=frames.slice(0,boundary<0?-1:Math.min(boundary,frames.length-1)).map(row=>equal(row,after)?[]:row);
      const hit=observeWholeShapeRecolor(before,prior,[]);
      if(!hit)return;
      const {recolor:{from,to,area},resolutionCompletion:{bounds,frameIndex:i}}=hit;
      return sentences(action('become',{subject:{...count('pixel',area,undefined,'connected'),ink:from},object:color(to),
        location:px([bounds[0],bounds[1]]),tense:'past',destination:{preposition:'in',term:pair(reference('frame',i+1),reference('frame',i+2))}}),
        complete(r.fromLevel),unknown());
    }
    if(check.reason!=='observed_public_input_return'||r.fromLevel!==r.toLevel)return;
    const changes=patch(before,after);
    if(changes)return sentences(...changes,action('remain',{subject:noun('movement',{of:noun('shape',{article:'a'})}),
      state:'unconfirmed',destination:{preposition:'after',term:input(r.command)}}));
    return;
  }
  if(!f||check.family!=='sic_verify_compartment_growth'||!c.criterion.startsWith('growth_compartment.')
    ||f.beforeRef!==c.capturedAt.observationRef||f.afterRef!==check.observationRef)return;
  if(!won&&f.schema==='sic.feed-count.v1'&&point(f.point)&&equal(f.point,c.facts.gate)&&f.opened===c.facts.opens
    &&f.turns===c.facts.turns&&natural(f.ink)&&natural(f.turns)&&f.turns>0&&natural(f.prior)&&natural(f.current)){
    const supply=noun('count',{of:noun('resource',{ink:f.ink,plural:true})});
    return sentences(action(f.opened?'open':'close',{subject:noun('passage',{location:px(f.point)}),tense:'past'}),
      action('change',{subject:noun('reserve'),origin:count('turn',f.turns),tense:'past',destination:{preposition:'to',term:count('turn',f.turns-1)}}),
      ...(f.prior===f.current?[action('remain',{subject:supply,location:count('resource',f.prior),tense:'past'}),
        action('remain',{subject:noun('growth'),state:'unconfirmed'})]
        :[action('change',{subject:supply,origin:count('resource',f.prior),tense:'past',destination:{preposition:'to',term:count('resource',f.current)}})]));
  }
  if(!won||f.schema!=='sic.meeting.v1'||!point(f.gate)||!equal(f.gate,c.facts.gate)||!natural(f.grower)||!natural(f.reference))return;
  const contact=action('remain',{subject:noun('contact'),state:'unconfirmed'});
  if(f.kind==='unverified'){
    if(r.fromLevel!==r.toLevel||firstSceneChange(before,[after])>=0||!frames.some(frame=>equal(frame,after)))return;
    const changes=patch(before,after);
    if(!changes)return;
    return sentences(action('remain',{subject:noun('board',{modifier:'final'}),state:'visible',tense:'past'}),
      ...changes,contact,complete(r.fromLevel),unknown());
  }
  if(!natural(f.frame)||!frames[f.frame])return;
  const pieces=pair(noun('piece',{ink:f.grower}),noun('piece',{ink:f.reference}));
  const passage=action('open',{subject:noun('passage',{location:px(f.gate)}),tense:'past',
    destination:{preposition:'in',term:reference('frame',f.frame+1)}});
  if(f.kind==='meeting')return sentences(passage,action('occupy',{subject:pieces,object:noun('compartment',{modifier:'same'}),tense:'past'}),complete(r.fromLevel));
  if(f.kind==='access')return sentences(passage,action('remain',{subject:pieces,state:'visible',tense:'past'}),contact,complete(r.fromLevel));
  if(f.kind==='growth')return sentences(passage,action('appear',{subject:noun('piece',{modifier:'larger',article:'a',ink:f.grower}),tense:'past'}),
    action('be',{subject:noun('piece',{ink:f.reference}),negative:true,state:'visible',tense:'past',
      destination:{preposition:'in',term:noun('region',{modifier:'connected'})}}),complete(r.fromLevel));
}
