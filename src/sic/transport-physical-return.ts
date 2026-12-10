import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { measureRootedLine } from '../logos-engine/v6-rooted-line-observation.ts';
import { measureStockedPiercing, stockedPiercingGeometry } from './stocked-piercing.ts';
import { measureReceivingGuides } from './receiving-guide-scene.ts';
import { crossedReferenceProgress, readCrossedPiercing, sameCrossedRails } from './crossed-piercing.ts';
import { crossedContactDisplay, type OrderedContactDisplay, type ContactSupportDisplay } from './choice-ordered-contact-rationale.ts';
import type { ContactChoiceFacts } from './choice-delivery-rationales.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, input, isReasoningClause, noun, pair, reference, sentences, site, such, termList,
  type Clause, type Term } from './reasoning-english.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const fingerprint=(rows:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const center=([l,t,r,b]:Box):Point=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
const at=([x,y]:Point)=>site(x+1,y+1,'pixel');
const past=(verb:Parameters<typeof action>[0],subject:Term,more:Parameters<typeof action>[1]={})=>
  action(verb,{subject,tense:'past',...more});
const moved=(subject:Term,from:Point,to:Point)=>past('move',subject,{origin:at(from),destination:{preposition:'to',term:at(to)}});
const still=(subject:Term)=>past('stay',subject,{manner:'in place'});
const support=(s:ContactSupportDisplay)=>noun('support',{modifier:s.axis===0?'horizontal':'vertical'});

type SupportFacts=ContactChoiceFacts & {display:OrderedContactDisplay};
type Scene={root:Box;tip:number;layout:unknown;order?:string[];pieces:{type:string;bbox:Box}[]};
function landing(positions:readonly Point[]):Clause {
  if(!positions.length)return still(noun('piece',{plural:true}));
  return past('move',count('piece',positions.length),{destination:{preposition:'to',term:termList(...positions.map(at))}});
}
const sorted=(points:readonly Point[])=>points.map(p=>p.join(',')).sort();

function movement(a:ContactSupportDisplay,b:ContactSupportDisplay){
  const subject=support(a);
  if(!same(a.root,b.root))return [moved(subject,a.root,b.root),past('reach',noun('endpoint',{article:'its'}),{object:at(b.tip)})];
  return [past('stay',subject,{location:at(a.root)}),moved(noun('endpoint',{article:'its'}),a.tip,b.tip)];
}

function rooted(r:DirectionalReturn,f:SupportFacts,before:Rows,after:Rows,won:boolean) {
  const d=f.display,check=r.nativeCheck!;
  const scene=(rows:Rows)=>{
    if(d.stock){
      const stock=measureStockedPiercing(rows);
      return stock?stockedPiercingGeometry(stock,stock.placement):null;
    }
    return f.receivers?measureReceivingGuides(rows):measureRootedLine(rows);
  };
  const a=scene(before) as unknown as Scene|null,b=scene(after) as unknown as Scene|null;
  if(!a||!b||!same(a.layout,b.layout)||!same(a.root,f.rootBefore)||a.tip!==f.reachBefore||
    a.pieces.length!==b.pieces.length||d.before.length!==1)return;
  const describe=(s:Scene):ContactSupportDisplay=>({axis:0,root:center(s.root),tip:[s.tip,center(s.root)[1]],reference:null,referenceColors:[]});
  const start=describe(a),end=describe(b);
  if(!same(start.root,d.before[0]!.root)||!same(start.tip,d.before[0]!.tip)||same(start.tip,end.tip))return;
  const movedPieces=b.pieces.filter(p=>!a.pieces.some(q=>q.type===p.type&&same(p.bbox,q.bbox)));
  const positions=movedPieces.map(p=>center(p.bbox));
  const motion=movement(start,end);
  if(!f.predicted){
    if(check.matched!==null||check.reason!=='control_effect_awaits_measurement'||d.after||positions.length)return;
    const dx=b.tip-a.tip,dy=b.root[1]-a.root[1],stride=a.root[3]-a.root[1]+1;
    if(a.root[0]!==b.root[0]||Math.abs(dx)+Math.abs(dy)!==stride||dx&&dy)return;
    return sentences(...motion,still(noun('piece',{plural:true})),action('use',{subject:such('SIC'),
      object:noun('displacement',{modifier:'measured'}),destination:{preposition:'for',term:input(r.command)},tense:'can'}));
  }
  if(!same(b.root,f.rootAfter)||b.tip!==f.reachAfter||!same(end.tip,d.after?.[0]?.tip)||!same(end.root,d.after?.[0]?.root))return;
  if(check.reason==='contact_projection_contradicted'&&check.matched===false){
    // A common displacement is a measurement. The number of projected
    // landings alone cannot distinguish a coupled push from a correct plan.
    const dy=b.root[1]-a.root[1];
    if(Math.abs(dy)!==a.root[3]-a.root[1]+1||positions.length<2||a.tip!==b.tip
      || same(sorted(positions),sorted(d.landings.map(p=>p.point))))return;
    const chain=movedPieces.every(p=>{
      const sources=a.pieces.filter(q=>q.type===p.type);
      return sources.length===1&&same(p.bbox,sources[0]!.bbox.map((n,i)=>i%2?n+dy:n));
    });
    if(!chain||positions.some(p=>p[0]!==positions[0]![0]))return;
    return sentences(...motion,past('move',count('piece',positions.length),{state:'together',destination:{preposition:'by',term:count('pixel',Math.abs(dy))}}),
      past('contradict',noun('movement'),{object:noun('prediction')}),past('stop',such('SIC'),{object:noun('route')}));
  }
  if(!won&&(check.reason!=='contact_projection_confirmed'||check.matched!==true))return;
  if(!same(sorted(positions),sorted(d.landings.map(p=>p.point)))||f.moved!==positions.length)return;
  const report=[...motion,landing(positions)];
  if(!f.receivers&&!d.stock&&b.order){
    const loaded=b.pieces.filter(({bbox:[l,t,u,v]})=>l<=b.tip&&u>=b.root[2]&&t<=end.root[1]&&v>=end.root[1]).sort((p,q)=>p.bbox[0]-q.bbox[0]);
    const bad=b.order.findIndex((kind,i)=>loaded[i]?.type!==kind),matched=bad<0?b.order.length:bad;
    if(matched!==f.prefixAfter||b.order.length!==f.order.length)return;
    if(won&&matched!==b.order.length)return;
    if(won||matched!==f.prefixBefore)report.push(past('match',count('piece',matched,b.order.length),{object:noun('order',{modifier:'reference'})}));
  }else if(won)return;
  return sentences(...report);
}

// A shaft can split the field into several components, preventing a fresh
// fit of the full layout. A confirmed step still exposes the moving tip,
// its reference order and the cells which acquired a new square.
function confirmedLandings(f:SupportFacts,before:Rows,after:Rows){
  const d=f.display,q=f.crossed!,i=d.activeBefore;
  if(i===null||i!==d.activeAfter||q.select||!d.after||d.before.length!==2||d.after.length!==2
    ||!d.landings.length||!same(d.before[1-i],d.after[1-i]))return;
  const a=d.before[i]!,b=d.after[i]!,prior=q.progressBefore[i],progress=q.progressAfter[i];
  if(a.axis!==b.axis||!same(a.referenceColors,b.referenceColors)||!same(a.reference,b.reference)
    ||!a.reference||!prior||!progress||!same(q.progressBefore,q.progressAfter)
    ||progress.total!==b.referenceColors.length||!progress.total||prior.matched>progress.total)return;
  const dx=b.tip[0]-a.tip[0],dy=b.tip[1]-a.tip[1],step=Math.abs(dx)+Math.abs(dy);
  if(dx*dy!==0||step<4||step>12||step%2||!same(a.root,b.root)&&(
    b.root[0]-a.root[0]!==dx||b.root[1]-a.root[1]!==dy))return;
  const square=(rows:Rows,[x,y]:Point,ink:number)=>{
    const half=step/2;
    for(let u=2-half;u<=half-1;u++)for(let v=2-half;v<=half-1;v++)
      if(rows[y+v]?.[x+u]!==ink)return false;
    return true;
  };
  const reference=a.reference;
  if(!b.referenceColors.every((ink,k)=>{
    const p:Point=[reference[0]+(k+1)*step,reference[1]];
    // The central mark can occlude the reference. Require all four
    // corners and identical pixels on both boards.
    const low=2-step/2,high=step/2-1;
    return [low,high].every(x=>[low,high].every(y=>
      before[p[1]+y]?.[p[0]+x]===ink&&after[p[1]+y]?.[p[0]+x]===ink));
  }))return;
  if(new Set(d.landings.map(p=>p.point.join(','))).size!==d.landings.length
    ||!d.landings.every(({point,ink})=>ink!==null&&square(after,point,ink)&&!square(before,point,ink)
      &&square(before,[point[0]-dx,point[1]-dy],ink)))return;
  return sentences(...movement(a,b),past('occupy',count('piece',d.landings.length),{
    object:termList(...d.landings.map(p=>at(p.point)))}),
    past('match',count('piece',progress.matched,progress.total),{object:noun('order',{modifier:'reference'}),destination:{preposition:'on',term:support(b)}}));
}

function crossed(r:DirectionalReturn,f:SupportFacts,before:Rows,after:Rows,won:boolean) {
  const d=f.display,c=r.nativeCheck!,q=f.crossed!;
  if(!won&&!['active_support_switched','crossed_support_projection_confirmed'].includes(c.reason??''))return;
  if(!d.after||c.matched!==true||d.activeAfter===null||d.activeBefore===null)return;
  // The detector accepts even guide spacings from four to twelve pixels.
  // Check the fitted spacing against both supports, including their references.
  const results:Clause[]=[];
  for(let stride=4;stride<=12;stride+=2){
    const a=readCrossedPiercing(before,stride);
    if(!a)continue;
    const b=readCrossedPiercing(after,stride,a.layout);
    if(!b||!sameCrossedRails(a.layout,b.layout))continue;
    const measured=crossedContactDisplay(a.layout,a.pose,b.pose,null,null,null,null,[],[]);
    const bySite=(x:OrderedContactDisplay)=>x.landings.map(p=>p.point.join(',')+'@'+p.ink).sort();
    const equalSupport=(x:readonly ContactSupportDisplay[]|null,y:readonly ContactSupportDisplay[]|null)=>
      !!x&&!!y&&x.length===y.length&&x.every((u,i)=>u.axis===y[i]!.axis&&same(u.root,y[i]!.root)&&same(u.tip,y[i]!.tip)
        &&same(u.reference,y[i]!.reference)&&same(u.referenceColors,y[i]!.referenceColors));
    if(!equalSupport(d.before,measured.before)||!equalSupport(d.after,measured.after)||!same(bySite(d),bySite(measured)))continue;
    const source=d.before[d.activeAfter]!,target=d.after[d.activeAfter]!;
    if(q.select){
      if(won||!d.selectionPoint||!same(d.selectionPoint,r.clickPosition)||!same(a.pose,b.pose)||d.activeBefore===d.activeAfter||
        c.reason!=='active_support_switched'||!b.tints.every((ink,i)=>ink!==a.tints[i]))continue;
      results.push(sentences(past('change',noun('mark',{plural:true,of:count('support',2,2)}),
        {destination:{preposition:'after',term:input(r.command,d.selectionPoint)}}),
        still(pair(noun('support',{plural:true}),noun('piece',{plural:true})))));
      continue;
    }
    if(!same(a.tints,b.tints)||same(source.tip,target.tip)||d.activeBefore!==d.activeAfter)continue;
    const progress=crossedReferenceProgress(b.layout,b.pose);
    if(!progress.every((p,i)=>p.total===q.progressAfter[i]?.total&&p.matched===q.progressAfter[i]?.matched))continue;
    const out=[...movement(source,target),landing(measured.landings.map(p=>p.point))];
    if(won){
      if(!progress.every(p=>p.matched===p.total))continue;
      out.push(past('match',count('support',progress.length,progress.length),{object:noun('order',{modifier:'reference',plural:true})}));
    }else if(progress.some((p,i)=>p.matched!==q.progressBefore[i]?.matched)){
      progress.forEach((p,i)=>{
        if(p.matched!==q.progressBefore[i]?.matched)out.push(past('match',count('piece',p.matched,p.total),
          {object:noun('order',{modifier:'reference'}),destination:{preposition:'on',term:support(d.after![i]!)}}));
      });
    }
    results.push(sentences(...out));
  }
  if(!won&&!results.length&&c.reason==='crossed_support_projection_confirmed')return confirmedLandings(f,before,after);
  return results.length===1?results[0]:undefined;
}
type CargoFacts=CarryChoiceFacts & {display:{
  beforeActor:Point;afterActor:Point;active:number|null;terminal:boolean;
  cargo:readonly {ink:number;centers:readonly Point[];berths:readonly Box[]}[];
  guardRadius:number;guardSquare:Box;
}};
function ferry(r:DirectionalReturn,f:CargoFacts,before:Rows,after:Rows){
  const c=r.nativeCheck!,g=f.guarded,d=f.display;
  if(!g||d.terminal||c.matched!==true||r.clickPosition||f.command!=='ACTION'+r.command
    ||d.active!==(g.held??g.afterHeld)||g.banks.length!==d.cargo.length||g.afterBanks.length!==d.cargo.length
    ||new Set(d.cargo.map(p=>p.ink)).size!==d.cargo.length)return;
  const {beforeActor:from,afterActor:to}=d;
  const parts=geometricComponents(before),next=geometricComponents(after);
  const carrierParts=parts.filter(p=>same(center(p.bbox),from)&&(!f.actor||same(p.bbox,f.actor))&&
    !d.cargo.some(item=>item.ink===p.color)&&next.some(n=>n.color===p.color&&same(center(n.bbox),to)&&same(n.mask,p.mask)));
  // The hollow carrier and its one-pixel selection dot translate together.
  // Resolve this ambiguity only if the dot lies strictly inside one body.
  if(carrierParts.length!==1){
    const body=carrierParts.find(p=>p.area>1),dot=carrierParts.find(p=>p.area===1);
    if(carrierParts.length!==2||!body||!dot||body.color===dot.color||
      from[0]<=body.bbox[0]||from[0]>=body.bbox[2]||from[1]<=body.bbox[1]||from[1]>=body.bbox[3])return;
  }
  const countInk=(rows:Rows,box:Box,ink:number)=>{
    const [l,t,u,v]=box;
    if(l<0||t<0||u>=rows[0]!.length||v>=rows.length||l>u||t>v)return 0;
    return rows.slice(t,v+1).reduce((sum,row)=>sum+row.slice(l,u+1).filter(x=>x===ink).length,0);
  };
  for(const [i,p] of d.cargo.entries()){
    const b=g.afterBanks[i]!,start=g.banks[i]!;
    if(i!==g.held&&!countInk(before,p.berths[start]!,p.ink))return;
    if(i!==g.afterHeld&&!countInk(after,p.berths[b]!,p.ink))return;
    if(i!==d.active&&b!==start)return;
  }
  const carrier=noun('carrier'),subject=noun('center',{of:carrier});
  const report:Clause[]=[];
  const active=d.active===null?undefined:d.cargo[d.active];
  if(f.phase==='take'){
    if(c.reason!=='pickup_and_transport_offset_observed'||!active||g.held!==null||g.afterHeld===null||!same(from,to)
      ||g.bank!==g.afterBank||g.banks[g.afterHeld]!==g.bank||g.afterBanks[g.afterHeld]!==g.bank
      ||g.pickupDistances?.length!==1||f.held)return;
    const site=active.centers[g.bank]!,box=active.berths[g.bank]!;
    if(!same(center(box),site)||Math.abs(Math.hypot(site[0]-to[0],site[1]-to[1])-g.pickupDistances[0]!)>1e-8)return;
    const free=parts.filter(p=>p.color===active.ink&&same(center(p.bbox),site));
    if(free.length!==1)return;
    const prior=free[0]!;
    const neighbors=next.filter(p=>p.color===active.ink&&p.area>=Math.ceil(prior.area/2)
      &&!same(p.bbox,prior.bbox)&&p.bbox[2]-p.bbox[0]<=box[2]-box[0]+3
      &&Math.hypot(center(p.bbox)[0]-to[0],center(p.bbox)[1]-to[1])<=g.pickupDistances![0]!+4);
    if(neighbors.length!==1||next.some(p=>p.color===active.ink&&same(p.bbox,prior.bbox)))return;
    const [x,y]=neighbors[0]!.bbox;
    report.push(past('leave',noun('object',{ink:active.ink}),{object:noun('position',{article:'its',modifier:'waiting',location:at(site)})}),
      past('hold',noun('carrier',{location:at(to)}),{object:noun('object',{ink:active.ink,location:at([x,y])})}));
  }else if(f.phase==='release'){
    if(c.reason!=='release_in_matching_berth_observed'||!active||g.held===null||g.afterHeld!==null||!same(from,to)
      ||g.afterBanks[g.held]!==g.afterBank||!f.held)return;
    const site=active.centers[g.afterBank]!,box=active.berths[g.afterBank]!;
    if(!same(center(box),site)||countInk(after,box,active.ink)<=countInk(before,box,active.ink))return;
    report.push(past('release',carrier,{object:noun('object',{ink:active.ink}),
      destination:{preposition:'into',term:noun('receiver',{modifier:'matching',location:at(site)})}}),
      past('be',noun('carrier',{location:at(to)}),{state:'empty',
        destination:{preposition:'in',term:noun('region',{modifier:g.afterBank===1?'receiving':'initial'})}}));
  }else if(f.phase==='move'||f.phase==='cross'){
    if(c.reason!=='actor_and_cargo_positions_confirmed'||same(from,to)||g.held!==g.afterHeld
      ||(f.phase==='cross')!==(g.bank!==g.afterBank))return;
    report.push(moved(subject,from,to));
    if(f.phase==='cross')report.push(past('reach',carrier,{object:noun('region',{modifier:g.afterBank===1?'receiving':'initial'}),
      ...(active?{}:{state:'empty' as const})}));
    if(active&&f.held){
      // Inside a committed prefix the original box can be several steps old.
      // Reacquire the passenger in the current pair, never at that stale site.
      const w=f.held[2]-f.held[0],h=f.held[3]-f.held[1];
      const boxes=parts.filter(p=>p.color===active.ink&&p.bbox[2]-p.bbox[0]===w&&p.bbox[3]-p.bbox[1]===h)
        .filter(p=>Math.abs(center(p.bbox)[0]-from[0])<=w+1&&Math.abs(center(p.bbox)[1]-from[1])<=h+4)
        .flatMap(p=>{
          const shift=to[0]-from[0]-(f.phase==='cross'?2*((p.bbox[0]+p.bbox[2])/2-from[0]):0);
          const bounds:Box=[p.bbox[0]+shift,p.bbox[1]+to[1]-from[1],p.bbox[2]+shift,p.bbox[3]+to[1]-from[1]];
          return countInk(after,bounds,p.color)>=Math.ceil(p.area/2)?[bounds]:[];
        });
      if(boxes.length!==1)return;
      const [x,y]=boxes[0]!;
      report.push(past(f.phase==='cross'?'cross':'move',noun('object',{ink:active.ink}),
        {destination:{preposition:'with',term:carrier},location:at([x,y])}));
    }else if(!active&&g.held===null){
      report.push(still(noun('object',{modifier:'waiting',plural:true})));
    }else return;
  }else return;
  // Guarded partners count only if the same two berths are visible within
  // the returned carrier square. This does not infer the cause of a reset.
  if(g.protectedPairs&&d.guardRadius===g.radius&&same(d.guardSquare,[to[0]-g.radius,to[1]-g.radius,to[0]+g.radius,to[1]+g.radius])){
    const nearby=new Set<number>();
    for(const pairIndices of g.hazards){
      const [a,b]=pairIndices;
      if(a==null||b==null||a===b||[a,b].includes(g.afterHeld??-1)||![a,b].every(i=>g.afterBanks[i]===g.afterBank
        &&d.cargo[i]!.centers[g.afterBank]!.every((n,k)=>Math.abs(n-to[k]!)<=g.radius)))continue;
      nearby.add(a); nearby.add(b);
    }
    if(nearby.size){
      const objects=termList(...[...nearby].map(i=>noun('object',{ink:d.cargo[i]!.ink})));
      report.push(past('be',objects,{destination:{preposition:'within',term:noun('square',{of:carrier})}}),
        past('carry',carrier,{negative:true,object:such('them')}));
    }
  }
  return sentences(...report);
}

type Boards={readonly before:Rows;readonly after:Rows;readonly frames?:readonly Rows[]};
export function transportPhysicalReturn(r:DirectionalReturn,choice:CapturedChoiceRationale,won:boolean,boards:Boards):Clause|undefined{
  const c=r.nativeCheck,source=choice.capturedAt;
  if(!c||!r.sessionId||r.restart||r.gameOver||(r.decision&&r.decision.family!==c.family)
    ||source.sequence+1!==r.sequence||source.level!==r.fromLevel||!c.observationRef||!c.boardFingerprint)return;
  const contact=c.family==='sic_verify_contact_order'&&choice.criterion.startsWith('ordered_contact.');
  const carry=c.family==='sic_carry_to_frame'&&choice.criterion.startsWith('carry_identity.');
  if(!contact&&!carry||won!== (c.reason==='official_boundary')||(!won&&r.fromLevel!==r.toLevel))return;
  const {before,after}=boards;
  const revision=Number(/:revision:(\d+):frame:/.exec(source.observationRef)?.[1]);
  const ref=(level:number,n:number,rows:Rows)=>r.sessionId+':epoch:'+level+':revision:'+n+':frame:'+fingerprint(rows);
  if(!Number.isSafeInteger(revision)||source.observationRef!==ref(r.fromLevel,revision,before)
    ||c.observationRef!==ref(r.toLevel,revision+1,after)||!c.observationRef.endsWith(':frame:'+c.boardFingerprint))return;
  try{
    if(carry){
      if(won)return;
      const measured=ferry(r,choice.facts as unknown as CargoFacts,before,after);
      return measured&&isReasoningClause(measured)?measured:undefined;
    }
    const f=choice.facts as unknown as SupportFacts;
    if(f.command!=='ACTION'+r.command||!f.display||!f.crossed&&r.clickPosition)return;
    const frames=won?(boards.frames?.length?boards.frames.map((rows,index)=>({rows,index})):r.animation??[]):[{rows:after,index:0}];
    for(const {rows,index} of frames){
      if(rows.length!==before.length||rows.some((row,i)=>row.length!==before[i]?.length))continue;
      const result=(f.crossed?crossed:rooted)(r,f,before,rows,won);
      if(!result||!isReasoningClause(result))continue;
      if(!won)return result;
      if(result.kind!=='sentences'||!result.clauses.length||!Number.isSafeInteger(index)||index<0)return;
      const [first,...rest]=result.clauses;
      return sentences(past('show',reference('frame',index+1),{content:first!}),...rest,
        past('complete',such('SIC'),{object:reference('level',r.fromLevel)}));
    }
  }catch(error){
    if(!(error instanceof TypeError||error instanceof RangeError))throw error;
  }
}
