// Compare two returns only while the last settled board is still the one
// facing SIC. A shared count says nothing about the rule behind the changes.
import {at, ensure, ink, key, name, natural, point, prose, units, type Point} from './intent-language.ts';
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {measureComponentTranslations,describeDisplacement} from './observed-translation.ts';
import {createContrastReading} from './contrast-reading.ts';
import {createTrialReading} from './trial-reading.ts';
import {createObligationReading} from './obligation-reading.ts';
import {createStrategyReading} from './strategy-reading.ts';
import type {ReplayChoiceFacts} from './choice-replay-rationale.ts';
import type {SlotTransferFacts} from './choice-slot-transfer-rationale.ts';
import type {FacetGrowthFacts} from './choice-facet-growth-rationale.ts';
import type {Reading, Sample} from './return-evidence.ts';

type Row=Sample & {sequence:number;publicAfter:{level:number};officialCompletion?:boolean};
type Before=Pick<Row,'command'|'choice'|'palette'|'publicBefore'>;
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const frameAgrees=(r:Row)=>r.publicBefore.level===r.publicAfter.level&&
  !r.officialCompletion&&same(r.publicAfter.frames.at(-1),r.publicAfter.frame);
type Box=readonly [number,number,number,number];
const center=([l,t,r,b]:Box):Point=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
const pixel=([x,y]:Point)=>'pixel ('+natural(x+1)+', '+natural(y+1)+')';

function scanTrial(r:Row){
  const f=r.choice.facts as {target:{box:Box;shape:{area:number;color:number}}};
  const [l,t,right,b]=f.target.box;
  const [u,v]=point([r.command.data!.x!,r.command.data!.y!]);
  const changes=new Map<string,number>();
  let outside=0;
  r.publicBefore.frame.forEach((row,y)=>row.forEach((c,x)=>{
    const to=r.publicAfter.frame[y]![x]!;
    if(to===c)return;
    if(x<l||x>right||y<t||y>b){outside++;return;}
    const change=ink(c,r.palette)+' to '+ink(to,r.palette);
    changes.set(change,(changes.get(change)??0)+1);
  }));
  return {area:f.target.shape.area,color:f.target.shape.color,spot:at([u,v]),outside,
    changes:[...changes].sort(([a],[b])=>a.localeCompare(b))};
}

// Both measurements must independently pass the geometry, click, comparison,
// settled-frame and command-set tests of the single-trial reader.
function compareTrials(x:Row,prev:Row):Reading{
  const a=scanTrial(prev),b=scanTrial(x);
  ensure(a.area===b.area&&a.color===b.color&&a.spot!==b.spot&&same(a.changes,b.changes));
  const detail=b.changes.map(([pair,n])=>n+' from '+pair).join(' and ');
  return {result:prose('the clicked pixel at '+b.spot+' ended as it began, '+ink(b.color,x.palette),
    'the changes inside the box matched the counts at '+a.spot+' ('+detail+')',
    'outside the box, '+units(b.outside,'pixel')+' changed, '+(a.outside===b.outside?'as before':'versus '+a.outside+' before'),
    'the same '+units(x.publicAfter.availableActionIds.length,'command')+' remained available')};
}

function overlap(x:Before):Reading{
  const f=x.choice.facts as unknown as ReplayChoiceFacts;
  const q=f.expected, peers=f.projection?.peers;
  ensure(q&&peers&&peers.filter(p=>same(p.at,q)).length===1&&f.remaining>1);
  return {expectation:prose('check whether '+name(f.input)+' takes the piece from '+pixel(f.current)+' to '+pixel(q),
    'the recording also predicts an outline there on step '+natural(f.replayTick!)+', so one outline alone cannot distinguish the two',
    units(f.remaining-1,'move')+' would remain before contact at '+pixel(f.destination!))};
}

function slot(x:Before):Reading{
  const f=x.choice.facts as unknown as SlotTransferFacts;
  const s=f.slot!, target=f.targets[s], box=f.sourceBox!;
  const linked=typeof target==='string';
  const c=linked?Number(target.slice(5)):target;
  const u=center(box),v=center(f.slotBox!);
  ensure(c!==undefined&&x.publicBefore.frame[v[1]]?.[v[0]]!==undefined&&
    f.available?.[f.source!]&&f.expectedAvailable?.[f.source!]&&f.expectedContents?.[s]===null);
  const token=(linked?'hollow ':'solid ')+ink(c,x.palette)+' token';
  return {expectation:prose('look for the '+token+' at '+at(u)+' to become selected but remain in the inventory',
    'slot '+(s+1)+' at '+at(v)+' should stay empty until the placement click')};
}

// Restrict this check to the exact turn from approach to activation. The
// other moves along the approach have no evidence for an immediate press.
type Pose={actor:string;bodies:string[]};
function poised(x:Before):Reading{
  const {marks,step,nextBefore,before,grid}=x.choice.facts as {
    marks:string[];step:{after:Pose};nextBefore:Pose;before:Pose;grid:{phase:Point;pitch:number}
  };
  ensure(step.after.actor===nextBefore.actor&&before.bodies.length===2);
  const cell=(k:string)=>{
    const [u,v]=point(k);
    return at([natural((u-grid.phase[0])/grid.pitch),natural((v-grid.phase[1])/grid.pitch)]);
  };
  const held=marks.filter(m=>before.bodies.includes(m));
  ensure(held.length===1);
  return {expectation:prose('check that '+name(key(x.command))+' takes the controlled piece from '+cell(before.actor)+
    ' to '+cell(step.after.actor)+', ready for the next press',
    'both movable pieces should stay put so the control at '+cell(held[0]!)+' stays covered')};
}

// The preceding click established a rise. For a lateral move use the shift
// in the plan plus the *current* exposed face, never the outcome of this test.
function branch(x:Before,prev:Row):Reading{
  const f=x.choice.facts as unknown as FacetGrowthFacts;
  const a=prev.choice.facts as unknown as FacetGrowthFacts;
  const {click:p,faceBox:b,referenceBox:r,faceColor:c,placements:plan}=f;
  ensure(f.compound&&f.side&&!f.covered&&!f.empty&&!f.knownSide&&p&&b&&r&&c!==undefined);
  ensure(f.strategy==='extend_visible_side_toward_reference'&&key(x.command)==='ACTION6:'+point(p).join(','));
  ensure(same(r,a.referenceBox)&&Array.isArray(plan)&&same(plan,a.placements)&&f.prefix===a.prefix+1&&
    f.remainingUnits>1&&f.remainingUnits+f.prefix===plan.length&&a.remainingUnits===f.remainingUnits+1);
  ensure(same(plan[f.prefix],f.destination)&&same(plan[a.prefix],a.destination)&&
    plan[f.prefix][0]!==plan[a.prefix][0]&&plan[a.prefix][0]===plan[a.prefix-1][0]&&
    plan[a.prefix][1]<plan[a.prefix-1][1]);
  const shape=f.support as {bbox:Box;mask:Point[];area:number;palette_value:number};
  ensure(same(shape.bbox,b)&&shape.palette_value===c&&shape.mask.length===shape.area&&shape.area>1);
  const rows=x.publicBefore.frame;
  ensure(shape.mask.some(([u,v])=>u+b[0]===p[0]&&v+b[1]===p[1])&&
    shape.mask.every(([u,v])=>rows[b[1]+v]?.[b[0]+u]===c));
  ensure(f.expectedColoredPixels?.length&&f.expectedColoredPixels.some(([u,v,col])=>rows[v]?.[u]!==col));
  return {reason:prose('the last click raised the top, but part '+(f.prefix+1)+' of '+plan.length+
    ' in the reference at '+at([r[0],r[1]])+' branches sideways',
    'click the exposed '+ink(c,x.palette)+' side at '+at(p)+' to test that extension')};
}

function halfway(p:Point){
  const part=(v:number,s:string)=>natural(v)%2?'between '+s+'s '+((v+1)/2)+' and '+((v+3)/2):s+' '+(1+v/2);
  return part(p[1],'row')+', '+part(p[0],'column');
}

// Single marker and body have been located independently in the prior board
// by the obligation reader. Preserve uncertainty about the identity of each.
function marker(x:Row):Reading{
  const {from,indicated,peers}= (x.choice.facts.preview as {from:Point;indicated:Point;peers:Point[]});
  const components=geometricComponents(x.publicBefore.frame);
  const get=(p:Point)=>components.find(({bbox:[l,t,r,b]})=>same(p,[l+r,t+b]))!;
  const body=get(from),target=get(indicated);
  const output=x.publicAfter.frame;
  const dye=output[target.bbox[1]+target.mask[0]![1]]![target.bbox[0]+target.mask[0]![0]]!;
  const held=peers.map(get).filter(m=>m.mask.every(([i,j])=>output[m.bbox[1]+j]?.[m.bbox[0]+i]===m.color)).length;
  ensure(held===0);
  return {result:prose('the original '+body.area+'-pixel outline still matches at '+halfway(from),
    'the marker at '+halfway(indicated)+' turned '+ink(dye,x.palette)+' ('+units(target.area,'pixel')+')',
    peers.length>1&&'none of the '+peers.length+' other outlines still match in place',
    peers.length===1&&'the other outline changed too',
    'SIC lost track of the piece, so the marker change cannot confirm a move there')};
}

function gap(x:Row):Reading{
  const {openings}=x.choice.facts as {openings:Box[]};
  const [l,t,r,b]=openings[0]!;
  const moves=measureComponentTranslations(x.publicBefore.frame,x.publicAfter.frame,
    p=>p.bbox[2]-p.bbox[0]===r-l&&p.bbox[3]-p.bbox[1]===b-t);
  ensure(moves.length===1);
  const {to,from,displacement:d}=moves[0]!;
  const [u,v]=to.bbox;
  ensure(u!==l&&from.bbox[0]!==l&&Math.sign(u-l)===Math.sign(from.bbox[0]-l));
  const was=Math.abs(from.bbox[0]-l),now=Math.abs(u-l);
  const change=was===now?'stayed at '+units(now,'pixel'):
    (now<was?'fell':'grew')+' from '+was+' to '+units(now,'pixel');
  return {result:prose('a matching '+ink(to.color,x.palette)+' shape shifted '+describeDisplacement(d)+' to '+at([u,v]),
    'the offset from the left edge of the openings in column '+(l+1)+' '+change,
    'this does not establish direct control')};
}

export function createPlanEvidenceReading(){
  const obligation=createObligationReading(), strategy=createStrategyReading();
  const trial=createTrialReading(),contrast=createContrastReading();
  let last:{row:Row;trial:boolean;rise:boolean}|undefined;
  return (x:Row):Reading=>{
    const prev=last;last=undefined;
    try{
      const {choice,command,publicBefore,palette}=x;
      if(!choice?.evidence?.length||!publicBefore.availableActionIds.includes(command.id))return {};
      const before={choice,command,publicBefore,palette};
      const k=choice.criterion;
      const tested=k.startsWith('input.encounter_order.')&&!!trial(x).result;
      const rise=k==='facets.reuse_extension'&&!!contrast(x).result;
      const settled=Array.isArray(x.publicAfter?.frames)&&frameAgrees(x);
      if(settled&&(tested||rise))last={row:x,trial:tested,rise};
      switch(k){
        case 'slots.select_matching_token':
          ensure(strategy(x).reason);return slot(before);
        case 'replay.only_reachable_contact':
          ensure(obligation(x).reason);return overlap(before);
        case 'circuit.reach_gate_or_pull_stance':
          ensure(obligation(x).reason);return poised(before);
        case 'prepared.recheck_witnessed_preview':
          ensure(settled&&obligation(x).result);return marker(x);
        case 'cavity-access.measured-stop-or-contrasting-control.v1':
          ensure(settled&&obligation(x).reason);return gap(x);
      }
      if(!prev||prev.row.sequence+1!==x.sequence||!same(prev.row.palette,x.palette)||
        prev.row.publicBefore.level!==publicBefore.level||!same(prev.row.publicAfter.frame,publicBefore.frame)||
        !same(prev.row.publicAfter.availableActionIds,publicBefore.availableActionIds))return {};
      if(prev.rise&&k==='facets.test_exposed_branch')return branch(before,prev.row);
      if(settled&&tested&&prev.trial)return compareTrials(x,prev.row);
    }catch(error){
      if(!(error instanceof RangeError||error instanceof TypeError))throw error;
    }
    return {};
  };
}
