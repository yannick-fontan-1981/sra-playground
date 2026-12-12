import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, pair, reference, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (v: unknown): v is number => typeof v==='number' && Number.isSafeInteger(v) && v>=0;
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length===2 && p.every(n=>natural(n)&&n<64);
const pixel = ([x,y]:NativePoint)=>site(x+1,y+1,'pixel');
const distance = (a:NativePoint,b:NativePoint)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const corner = (v:unknown)=>Array.isArray(v)&&v.length===4&&point(v.slice(0,2))&&point(v.slice(2))
  &&v[0]<=v[2]&&v[1]<=v[3]?pixel([v[0],v[1]]):undefined;

/** Read exactly the field checked by this edit, the prefix checked on this leg,
 * or the badges carried by this reception. None needs the next choice. */
export function progressFinding(r: DirectionalReturn,q: CapturedChoiceRationale,won:boolean,
    boards:{frames?:readonly NativeRows[];before?:NativeRows;after?:NativeRows}):Clause|undefined {
  const c=r.nativeCheck, f=c?.observationFacts, a=q.facts;
  if(!c||!f||f.beforeRef!==q.capturedAt.observationRef||f.afterRef!==c.observationRef)return;
  if(c.family==='sic_verify_trace_coverage' && f.schema==='sic.trace-extension.v1'
    && q.criterion==='trace-coverage.single-visit-and-endpoint-constraints.v1') {
    const {from,to,click,covered,frameIndex}=f;
    if(r.command!==6||c.matched!==true||!point(from)||!point(to)||distance(from,to)!==1||
      !point(click)||!same(click,r.clickPosition)||f.earlierPreserved!==true||!natural(covered)||covered<2||
      !Array.isArray(a.path)||!natural(a.total)||a.total!==a.path.length||covered>a.total||a.covered!==covered-1||
      !same(a.chosen,to)||!same(a.path[covered-1],to)||!same(a.path[covered-2],from)||
      (won ? !natural(frameIndex)||!boards.frames?.[frameIndex]||covered!==a.total||!same(a.endpoint,to) : frameIndex!=null))return;
    const trace=noun('trace');
    const end=site(to[0]+1,to[1]+1);
    const start=site(from[0]+1,from[1]+1);
    return sentences(action('extend',{subject:trace,origin:start,destination:{preposition:'to',
      term:won?noun('endpoint',{modifier:'marked',location:end}):end},tense:'past'}),
      ...(covered>2?[action('stay',{subject:count('connection',covered-2,undefined,'earlier'),state:'visible',tense:'past'})]:[]),
      action('connect',{subject:trace,object:count('cell',covered,a.total),...(won&&natural(frameIndex)?
        {destination:{preposition:'in' as const,term:reference('frame',frameIndex+1)}}:{})}),
      ...(won?[action('complete',{subject:such('SIC'),object:reference('level',r.fromLevel),tense:'past'})]:[]));
  }
  if(won)return;
  if(c.family==='sic_window_coverage'&&f.schema==='sic.receiver-edit.v1'
    &&q.criterion==='window-coverage.covering-configuration.v1') {
    const {previous,current,field,receiver,point:p}=f;
    const edit=a.edit as Record<string,unknown>|null;
    if(c.matched!==true||!edit||r.command!==6||!point(p)||!same(p,r.clickPosition)||!same(p,edit.point)||
      !natural(receiver)||receiver!==edit.receiver||field!==edit.field||previous!==edit.current||
      current!==edit.expected||previous===current||f.sequenceAndOtherSettingsUnchanged!==true||
      ![previous,current].every(v=>v===null?field!=='capacity':natural(v))||
      (field!=='filter'&&field!=='capacity'&&field!=='second_field'))return;
    const setting=field==='capacity'?'capacity':field==='filter'?'filter':'recoloring';
    const value=(v:unknown):Term=>v===null?noun('color',{modifier:'all',plural:true}):
      field==='capacity'?count('slot',Number(v)):{kind:'color',ink:Number(v),contrast:'swatch'};
    // Keep the checked value distinct from the desired color. The latter
    // explains the remaining edits, never proves a successful launch.
    const progress: Clause[]=[];
    if((natural(edit.desired) || edit.desired===null && field!=='capacity') && natural(edit.remainingAfter)) {
      if (current===edit.desired && edit.remainingAfter===0)
        progress.push(action('match',{subject:noun(field==='second_field'?'color':setting,{modifier:'new'}),object:noun('setting',{modifier:'planned'})}));
      else if (current!==edit.desired && edit.remainingAfter>0)
        progress.push(action('require',{subject:noun('plan'),object:count('change',edit.remainingAfter,undefined,'additional'),
          purpose:action('reach',{object:value(edit.desired)})}));
    }
    return sentences(action('change',{subject:noun(setting,{of:reference('receiver',receiver+1),location:pixel(p)}),
      origin:value(previous),destination:{preposition:'to',term:value(current)},tense:'past'}), ...progress,
      action('stay',{subject:pair(noun('sequence'),noun('setting',{modifier:'other',plural:true})),state:'unchanged',tense:'past'}));
  }
  if(c.family!=='sic_reception_access'||f.schema!=='sic.request-return.v1'||!q.criterion.startsWith('support.')
    ||a.command!=='ACTION'+r.command||!point(a.target))return;
  const p=f.position;
  const piece=noun('piece',{modifier:'controlled'});
  if(f.stage==='simple') {
    if(a.kind!=='simple'||!point(p)||!point(f.from)||!same(f.from,a.from)||same(f.from,p))return;
    return action('move',{subject:piece,origin:pixel(f.from),destination:{preposition:'to',term:pixel(p)},tense:'past'});
  }
  if(f.stage!==a.stage||!point(a.to))return;
  if(f.stage==='approach'){
    if(a.kind!=='activation'||c.matched!==true||!point(p)||!same(p,a.to)||!point(a.from)||!natural(f.pitch)||!f.pitch||
      distance(a.from,p)!==f.pitch||distance(a.from,a.target)-distance(p,a.target)!==f.pitch)return;
    return action('move',{subject:piece,object:count('square',1),origin:pixel(a.from),destination:{preposition:'to',term:pixel(p)},
      tense:'past',purpose:action('approach',{object:noun('mark',{modifier:'enclosed',location:pixel(a.target)})})});
  }
  if(a.kind!=='sequence'||(f.stage!=='route'&&f.stage!=='hold'))return;
  const reset=f.reset as {site:unknown;turn:unknown;cleared?:unknown[]}|undefined;
  const observed:Clause[]=[];
  if(reset) {
    if(c.matched!==false||!natural(reset.turn)||!reset.turn||!same(reset.site,a.to)||f.badge)return;
    const landing=noun('landing',{modifier:'projected',location:pixel(a.to)});
    observed.push(action('return',{subject:noun('board'),destination:{preposition:'to',term:noun('arrangement',{modifier:'initial'})},tense:'past'}));
    for(const b of reset.cleared??[]){
      const anchor=corner(b);
      if(!anchor||!Array.isArray(a.receiptRequests)||!a.receiptRequests.some(v=>same(v,b)))return;
      observed.push(action('disappear',{subject:noun('change',{of:noun('badge',{location:anchor})}),tense:'past'}));
    }
    observed.push(action('exclude',{subject:noun('search'),object:landing,destination:{preposition:'on',term:reference('turn',reset.turn)}}));
    return sentences(...observed);
  }
  if(!point(p)||!same(p,a.to)||c.matched!==true||!point(a.from)||a.projectedOrigin)return;
  if(f.stage==='hold'&&same(a.target,p)&&same(a.from,p))observed.push(action('stay',{subject:piece,destination:{preposition:'on',term:noun('support',{location:pixel(p)})},tense:'past',extent:count('turn',1,undefined,'additional')}));
  else if(!same(a.from,p))observed.push(action('move',{subject:piece,origin:pixel(a.from),destination:{preposition:'to',term:pixel(p)},tense:'past'}));
  else return;
  // Check every pending badge at arrival and during a hold. Silence in
  // the receipt alone is insufficient evidence of an unchanged badge.
  if (!f.badge && same(p,a.target) && Array.isArray(a.pendingRequests) && a.pendingRequests.length
      && a.pendingRequests.length===a.remainingRequests && boards.before && boards.after) {
    const {before,after}=boards;
    const stable=a.pendingRequests.every(b=>{
      if (!corner(b)) return false;
      const [l,t,r,bottom]=b;
      for(let y=t;y<=bottom;y++) for(let x=l;x<=r;x++) {
        if (before[y]?.[x]===undefined || before[y]![x]!==after[y]?.[x]) return false;
      }
      return true;
    });
    if (stable) observed.push(action('remain',{subject:count('badge',a.pendingRequests.length,undefined,'pending'),state:'unchanged',tense:'past'}));
  }
  if(f.badge){
    const anchor=corner(f.badge),list=f.confirmed?a.receiptRequests:a.pendingRequests;
    if(!anchor||typeof f.confirmed!=='boolean'||!Array.isArray(list)||!list.some(b=>same(b,f.badge))||(!f.confirmed&&!same(p,a.target)))return;
    const badge=noun('badge',{location:anchor});
    observed.push(f.confirmed?action('remain',{subject:noun('change',{of:badge}),state:'visible',tense:'past'}):
      action('change',{subject:badge,tense:'past'}));
  }
  return sentences(...observed);
}
