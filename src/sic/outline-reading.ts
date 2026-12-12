import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows as Rows, NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import { publicActionLabels } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';
import { action, noun, site, sentences, type Clause } from './reasoning-english.ts';

const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function probe(c:Choice){
  const {target,peer,comparison,depth,previousChange}=c.facts;
  const order=comparison as ObservedCommandChoice;
  if(c.criterion!=='input.encounter_order.input_order'||c.invalid||c.continuation||depth!==0||previousChange!==null
    || !c.capturedAt || !c.evidence.includes(c.capturedAt.observationRef)
    || !order?.alternative || !/^ACTION[1-4]$/.test(order.probe) || !/^ACTION[1-4]$/.test(order.alternative)
    || order.witnessedReturns!==0 || order.alternativeReturns!==0 || order.probe===order.alternative)return;
  const trial=(action_ref:string)=>({command:{action_ref,data:{}},box:null,marker:false,repeated:false});
  const a=trial(order.probe), b=trial(order.alternative);
  if(!equal(target,a)||!equal(peer,b))return;
  // Only the comparison survives in an archived choice. A visible outline
  // can suppress the direct key test at capture time. Reconstruct each complete
  // form and require one consistent match, including its prediction and evidence.
  const candidates=new Map([[order.probe,a],[order.alternative,b]]);
  const matches=(edition:'current'|'original')=>{
    const source=inputChoiceRationale(order,0,null,candidates,c.evidence,edition);
    return source && source.criterion===c.criterion && equal(source.clause,c.clause)
      && equal(source.expected,c.expected) && equal(source.facts,c.facts)
      && equal(source.evidence,c.evidence) && equal(source.goal,c.goal);
  };
  if(!matches('current') && !matches('original'))return;
  return {key:publicActionLabels[order.probe],id:Number(order.probe.slice(-1))};
}

export function outlineReading(c:Choice,field:'reason'|'expectation',_palette:readonly string[]){
  const p=field==='expectation' && probe(c);
  if(p)return `After ${p.key}, compare the outlines and their colors with the starting board. If a matching shape appears elsewhere, what remains at the old spot? Check the available commands too.`;
}

const pixel=([x,y]:Point)=>site(x+1,y+1,'pixel');
const finding=(a:Point,b:Point,ink:number,repaint:number)=>sentences(
  action('appear',{subject:noun('shape',{ink}),location:pixel(b),tense:'past'}),
  action('appear',{subject:noun('shape',{ink:repaint}),location:pixel(a),tense:'past'}));

export function outlineReturn(c:Choice,r:DirectionalReturn,boards:{before:Rows;after:Rows;frames?:readonly Rows[]}){
  const p=probe(c),{before,after,frames}=boards;
  if(!p || r.command!==p.id || r.clickPosition || r.nativeCheck?.matched!==null || r.frameCount!==1
    || frames?.length!==1 || !equal(frames[0],after))return;
  const old=geometricComponents(before), next=geometricComponents(after);
  const matches=old.flatMap(({color,mask,bbox:[x,y,u,v],area})=>{
    const w=u-x+1,h=v-y+1;
    if(h<3 || w<=h || area!==2*(w+h)-4 || mask.some(([i,j])=>i!==0 && j!==0 && i!==w-1 && j!==h-1))return [];
    const repaint=next.find(t=>equal(t.bbox,[x,y,u,v]) && t.color!==color && equal(mask,t.mask));
    if(!repaint)return [];
    return next.filter(t=>t.color===color && equal(mask,t.mask) && t.bbox[1]===y && t.bbox[0]>u
      && !old.some(part=>part.color===color && equal(part.bbox,t.bbox)))
      .map(t=>finding([x,y],[t.bbox[0],y],color,repaint.color));
  });
  return matches.length===1?matches[0]:undefined;
}

export function outlineResultText(c:Choice,clause:Clause,palette:readonly string[]){
  if(clause.kind!=='sentences'||clause.clauses.length!==2)return;
  const p=probe(c), [b,a]=clause.clauses;
  if(!p||a?.kind!=='action'||b?.kind!=='action'||a.subject?.kind!=='noun'||b.subject?.kind!=='noun'
    || a.location?.kind!=='site'||b.location?.kind!=='site')return;
  const {column:x,row:y}=a.location, u=b.location.column, ink=b.subject.ink, repaint=a.subject.ink;
  if(ink==null || repaint==null || !palette[ink] || !palette[repaint] || u<=x
    || !equal(clause,finding([x-1,y-1],[u-1,y-1],ink,repaint)))return;
  return `After ${p.key}, the ${colorName(ink,palette)} outline at (${x}, ${y}) turned ${colorName(repaint,palette)}. A matching ${colorName(ink,palette)} outline appeared ${u-x} pixels to the right at (${u}, ${y}). Try another direction to see whether a piece moved or the selection changed.`;
}
