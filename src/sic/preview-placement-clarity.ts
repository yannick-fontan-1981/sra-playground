import type { PreviewPackingControl as Control, PreviewPackingPose as Pose } from '../logos-engine/v6-preview-packing-types.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { previewPackingTransform } from '../logos-engine/v6-preview-packing-calculus.ts';
import type { previewPlacementChoice } from './choice-visual-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type PreviewPlacementBaseFacts = Parameters<typeof previewPlacementChoice>[0];
export interface PreviewPlacementClarityFacts extends PreviewPlacementBaseFacts {
  input: string;
  currentPose: Pose;
  addressedPose: Pose;
  assignedPose: Pose;
  predictedPose: Pose | null;
  addressedColor: number;
  offset: readonly [number, number];
  pitch: number;
  originalPieces: number;
  placedPieces: number;
  probeOptions: readonly string[];
  repeatedControl: boolean;
  measuredControl: Control | null;
  skippedProbe?: string;
  retainedControls?: { completedLevel: number; count: number; evidence: readonly string[] };
}
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const samePose = (a: Pose, b: Pose) => equal(a.anchor, b.anchor) && equal(a.mask, b.mask);
export function previewClarityBounds(f: PreviewPlacementClarityFacts, p: Pose): NativeBox {
  const rows=p.mask.map(([r])=>r+p.anchor[0]), cols=p.mask.map(([,c])=>c+p.anchor[1]);
  return [f.offset[1]+Math.min(...cols)*f.pitch,f.offset[0]+Math.min(...rows)*f.pitch,
    f.offset[1]+(Math.max(...cols)+1)*f.pitch-1,f.offset[0]+(Math.max(...rows)+1)*f.pitch-1];
}
const at=(f:PreviewPlacementClarityFacts,p:Pose)=>{const box=previewClarityBounds(f,p);return site(box[0]+1,box[1]+1,'pixel');};
const command=(f:PreviewPlacementClarityFacts)=>input(Number(f.input.slice(6)));
const outline=(f:PreviewPlacementClarityFacts,p=f.currentPose)=>noun('outline',{modifier:'selected',location:at(f,p)});
const assigned=(f:PreviewPlacementClarityFacts)=>noun('space',{modifier:'assigned',location:at(f,f.assignedPose)});
const cells=(p:Pose)=>p.mask.map(([row,column])=>[row+p.anchor[0],column+p.anchor[1]] as const);
const newlyCovered=(before:Pose,after:Pose)=>{
  const old=new Set(cells(before).map(cell=>cell.join(',')));
  return cells(after).find(cell=>!old.has(cell.join(',')));
};
const cellAt=(f:PreviewPlacementClarityFacts,cell:readonly[number,number])=>noun('cell',{
  location:site(f.offset[1]+cell[1]*f.pitch+1,f.offset[0]+cell[0]*f.pitch+1,'pixel')});
const transformed=(f:PreviewPlacementClarityFacts)=>f.measuredControl?.kind==='transform'&&!!f.predictedPose
  &&equal(f.currentPose.anchor,f.predictedPose.anchor)
  &&equal(previewPackingTransform(f.currentPose.mask,f.measuredControl.transform),f.predictedPose.mask);

/** Selection, control discovery and the current placement have distinct questions. */
export function previewPlacementClarityChoice(f:PreviewPlacementClarityFacts,evidence:readonly string[]){
  const why:Clause[]=[], expected:Clause[]=[];
  const selecting=f.phase==='select_piece_for_partition'||f.phase==='switch_to_complementary_piece';
  if(selecting){
    if(f.phase==='switch_to_complementary_piece'){
      why.push(action('fill',{subject:outline(f),object:noun('space',{modifier:'assigned'})}),
        action('require',{subject:noun('plan'),object:count('placement',f.remainingPieces,undefined,'remaining')}));
      expected.push(check(action('stay',{subject:noun('piece',{modifier:'fitted'}),manner:'in place'})));
    }
    why.push(action('require',{subject:noun('layout',{modifier:'planned'}),
      object:noun('outline',{of:count('cell',f.addressedPose.mask.length),location:at(f,f.addressedPose)}),
      destination:{preposition:'for',term:assigned(f)}}),
      relate('so',action('select',{object:noun('piece',{ink:f.addressedColor,location:at(f,f.addressedPose)})}),
        f.controls ? action('prepare',{subject:such('SIC'),object:noun('placement',{of:noun('outline',{modifier:'selected'})}),tense:'can',destination:{preposition:'into',term:assigned(f)}})
          : action('test',{subject:such('SIC'),object:noun('control',{of:noun('outline',{modifier:'selected'})}),tense:'can'})));
    expected.push(check(action('change',{subject:noun('color',{of:noun('piece',{location:at(f,f.addressedPose)})}),
      destination:{preposition:'to',term:noun('color',{modifier:'selection'})}})),
      check(action('stay',{subject:noun('outline',{location:at(f,f.addressedPose)}),manner:'in place'})),
      check(action('remain',{subject:noun('shape',{of:noun('outline')}),state:'unchanged'})));
    if(f.phase==='select_piece_for_partition'){
      if(f.retainedControls?.count&&f.controls===f.retainedControls.count)why.push(action('use',{
        subject:noun('plan'),object:noun('control',{modifier:'retained',plural:true,of:reference('level',f.retainedControls.completedLevel)}),
        purpose:action('prepare',{object:noun('layout',{modifier:'new'})})}));
      if(f.packing?.unique)why.push(action('have',{subject:noun('layout',{modifier:'observed'}),object:count('partition',1,undefined,'compatible')}));
      else if(f.packing?.selectedCost!==null&&f.packing?.selectedCost!==undefined){
        why.push(action('compare',{subject:noun('search'),object:count('partition',f.packing.costs.length,undefined,'compatible'),tense:'past'}),
          action('minimize',{subject:noun('plan',{modifier:'initial',of:count('piece',f.originalPieces)}),object:noun('cost'),
            extent:count('command',f.packing.selectedCost),tense:'past'}));
      }
    }
  }else if(f.phase==='test_preview_control'){
    if(f.skippedProbe)why.push(action('test',{subject:such('SIC'),object:input(Number(f.skippedProbe.slice(6))),tense:'past',
      destination:{preposition:'with',term:noun('arrangement',{modifier:'same'})},location:at(f,f.currentPose)}));
    if(f.repeatedControl)why.push(action('test',{subject:such('SIC'),object:command(f),tense:'past',
      destination:{preposition:'with',term:noun('arrangement',{modifier:'different'})}}));
    why.push(action('remain',{subject:noun('effect',{of:command(f)}),state:'unknown',location:at(f,f.currentPose)}),
      action('rank',{subject:command(f),state:'first',instrument:noun('order',{modifier:'observed'}),
        destination:{preposition:'among',term:count('control',f.probeOptions.length,undefined,'untested')}}),
      action('test',{object:command(f),purpose:action('find',{object:noun('movement'),destination:{preposition:'for',term:assigned(f)}})}));
    expected.push(check(action('change',{subject:command(f),object:noun('position',{of:outline(f)})})),
      check(action('change',{subject:command(f),object:noun('shape',{of:outline(f)})})));
  }else{
    const predicted=f.predictedPose!;
    if(transformed(f)&&f.measuredControl?.kind==='transform'){
      const transform=f.measuredControl.transform;
      why.push(action('predict',{subject:noun('model'),content:transform==='rotate_cw'||transform==='rotate_ccw'
        ?action('rotate',{subject:outline(f),destination:{preposition:'by',term:count('turn',1,undefined,'quarter')},
          instrument:noun('direction',{modifier:transform==='rotate_cw'?'clockwise':'counterclockwise'})})
        :action('reverse',{subject:noun('order',{of:noun(transform==='reflect_rows'?'row':'column',{plural:true,of:outline(f)})})})}));
      why.push(action('stay',{subject:noun('anchor',{of:noun('outline',{modifier:'projected'})}),manner:'in place'}));
      expected.push(check(action('stay',{subject:noun('anchor',{of:noun('outline',{modifier:'selected'})}),manner:'in place'})));
      const changedCell=newlyCovered(f.currentPose,predicted);
      if(changedCell)expected.push(check(action('cover',{subject:noun('outline',{modifier:'returned'}),object:cellAt(f,changedCell)})));
    }else why.push(action('predict',{subject:noun('model'),content:action('reach',{subject:outline(f),object:at(f,predicted),instrument:command(f)})}));
    if(f.predictedFits){
      why.push(action('fill',{subject:noun('placement',{modifier:'projected'}),object:assigned(f)}));
      if(f.remainingPieces)why.push(action('require',{subject:noun('plan'),object:count('placement',f.remainingPieces,undefined,'remaining')}));
      else why.push(action('fill',{subject:noun('placement',{modifier:'projected'}),object:noun('region',{modifier:'last',of:noun('frame')})}));
      why.push(action('use',{subject:noun('route',{modifier:'shortest'}),object:noun('control',{modifier:'measured',of:command(f)})}));
    }else{
      why.push(action('lead',{subject:noun('route',{modifier:'shortest'}),destination:{preposition:'to',term:assigned(f)}}));
      why.push(action('remain',{subject:count('inputValue',f.stepsLeft),destination:{preposition:'after',term:command(f)}}));
    }
    if(!transformed(f))expected.push(check(action('appear',{subject:noun('outline',{modifier:'selected'}),destination:{preposition:'at',term:at(f,predicted)}})));
    expected.push(check(action('match',{subject:noun('shape',{of:noun('outline',{modifier:'returned'})}),object:noun('shape',{modifier:'projected'})})));
    if(f.predictedFits)expected.push(check(action('fill',{subject:noun('outline',{modifier:'selected'}),object:assigned(f)})));
    if(f.placedPieces)expected.push(check(action('stay',{subject:noun('piece',{modifier:'placed',plural:true}),manner:'in place'})));
  }
  const cited=[...new Set([...evidence,...(f.measuredControl?.evidence??[]),...(f.retainedControls?.evidence??[])])];
  return choiceRationale('preview-placement.'+f.phase+'.v2',sentences(...why),{...f},cited,{expected:sentences(...expected)});
}

export interface PreviewPlacementReturnFacts{
  schema:'sic.preview-placement-return.v1';beforeRef:string;afterRef:string;choice:PreviewPlacementClarityFacts;
  observed:'selection'|'switch'|'motion'|'unchanged'|'contradicted'|'completion'|'unverified_completion';
  pose:Pose|null;selectionColor:number|null;sameShape:boolean|null;fitted:boolean|null;otherPiecesPreserved:boolean|null;
  learnedEffect:Control|null;frameIndex:number|null;completedLevel:number|null;
}
export function previewPlacementReturnFacts(choice:PreviewPlacementClarityFacts,beforeRef:string,afterRef:string,
  measured:{pose:Pose|null;selectionColor?:number|null;otherPiecesPreserved?:boolean|null;learnedEffect?:Control|null},
  confirmed:boolean,frameIndex:number|null,completedLevel:number|null):PreviewPlacementReturnFacts{
  const selecting=choice.phase==='select_piece_for_partition'||choice.phase==='switch_to_complementary_piece';
  const base=selecting?choice.addressedPose:choice.currentPose;
  const sameShape=measured.pose?equal(base.mask,measured.pose.mask):null;
  const fitted=measured.pose?samePose(choice.assignedPose,measured.pose):null;
  const observed=completedLevel!==null
    ?confirmed&&frameIndex!==null&&fitted&&measured.otherPiecesPreserved===true?'completion':'unverified_completion'
    :!confirmed?'contradicted':selecting?choice.phase==='switch_to_complementary_piece'?'switch':'selection'
      :measured.pose&&samePose(base,measured.pose)?'unchanged':'motion';
  return {schema:'sic.preview-placement-return.v1',beforeRef,afterRef,choice,observed,pose:measured.pose,
    selectionColor:measured.selectionColor??null,sameShape,fitted,otherPiecesPreserved:measured.otherPiecesPreserved??null,
    learnedEffect:measured.learnedEffect??null,frameIndex,completedLevel};
}

/** The common result dispatcher remains unchanged until independent integration. */
export function composePreviewPlacementReturn(r:PreviewPlacementReturnFacts):Clause{
  const f=r.choice, clauses:Clause[]=[];
  if(r.observed==='selection'||r.observed==='switch'){
    clauses.push(action('change',{subject:noun('piece',{location:at(f,f.addressedPose)}),
      destination:{preposition:'to',term:noun('color',{modifier:'selection',ink:r.selectionColor!})},tense:'past'}));
    if(r.sameShape)clauses.push(action('remain',{subject:noun('outline'),state:'unchanged',tense:'past'}));
    if(r.pose&&samePose(r.pose,f.addressedPose))clauses.push(action('stay',{subject:noun('piece',{modifier:'selected'}),manner:'in place',tense:'past'}));
    else clauses.push(action('remain',{subject:noun('shape',{of:noun('outline')}),state:'unconfirmed'}));
    if(r.observed==='switch'&&r.otherPiecesPreserved)clauses.push(action('stay',{subject:noun('piece',{modifier:'fitted'}),manner:'in place',tense:'past'}));
    clauses.push(action('prepare',{subject:noun('selection',{modifier:'confirmed'}),object:noun('placement'),
      destination:{preposition:'into',term:assigned(f)}}));
  }else if(r.observed==='motion'||r.observed==='unchanged'||r.observed==='completion'){
    const to=r.pose!;
    if(!equal(f.currentPose.anchor,to.anchor))clauses.push(action('move',{subject:noun('outline',{modifier:'selected'}),
      origin:at(f,f.currentPose),destination:{preposition:'to',term:at(f,to)},tense:'past',
      ...(r.sameShape&&Math.abs(f.currentPose.anchor[0]-to.anchor[0])+Math.abs(f.currentPose.anchor[1]-to.anchor[1])===1?{manner:'one cell' as const}:{})}));
    if(r.sameShape)clauses.push(action('remain',{subject:noun('shape',{of:noun('outline')}),state:'unchanged',tense:'past'}));
    else if(r.learnedEffect?.kind==='transform'){
      const transform=r.learnedEffect.transform;
      if(transform==='rotate_cw'||transform==='rotate_ccw')clauses.push(action('rotate',{subject:noun('outline'),tense:'past',
        destination:{preposition:'by',term:count('turn',1,undefined,'quarter')},
        instrument:noun('direction',{modifier:transform==='rotate_cw'?'clockwise':'counterclockwise'})}));
      else clauses.push(action('reverse',{subject:noun('order',{of:noun(transform==='reflect_rows'?'row':'column',{plural:true,of:noun('outline')})}),tense:'past'}));
      if(equal(f.currentPose.anchor,to.anchor))clauses.push(action('stay',{subject:noun('anchor',{of:noun('outline')}),manner:'in place',tense:'past'}));
    }else {
      const beforeBounds=previewClarityBounds(f,f.currentPose),afterBounds=previewClarityBounds(f,to);
      const region=(pose:Pose,box:NativeBox,modifier:'same'|'earlier'|'returned')=>noun('region',{modifier,location:at(f,pose),
        with:termList(count('column',(box[2]-box[0]+1)/f.pitch),count('row',(box[3]-box[1]+1)/f.pitch))});
      clauses.push(action('change',{subject:noun('shape',{of:noun('outline')}),tense:'past',
        ...(equal(beforeBounds,afterBounds)?{destination:{preposition:'within' as const,term:region(to,afterBounds,'same')}}
          :{origin:region(f.currentPose,beforeBounds,'earlier'),destination:{preposition:'to' as const,term:region(to,afterBounds,'returned')}})}));
      const changedCell=newlyCovered(f.currentPose,to);
      if(changedCell)clauses.push(action('cover',{subject:noun('outline',{modifier:'returned'}),object:cellAt(f,changedCell)}));
      clauses.push(action('remain',{subject:noun('transform',{modifier:'exact',of:noun('outline')}),state:'unconfirmed'}));
      if(f.predictedPose&&samePose(to,f.predictedPose)){
        clauses.push(action('match',{subject:noun('shape',{modifier:'returned'}),object:noun('shape',{modifier:'projected'}),tense:'past'}));
        if(!r.fitted&&f.stepsLeft>0)clauses.push(action('continue',{subject:such('SIC'),object:noun('route',{of:noun('placement')}),tense:'can'}));
      }
    }
    if(r.observed==='unchanged')clauses.push(action('stay',{subject:noun('position',{of:noun('outline')}),manner:'in place',tense:'past'}));
    if(f.phase==='move_preview_into_partition'&&f.placedPieces)clauses.push(r.otherPiecesPreserved===true
      ?action('stay',{subject:noun('piece',{modifier:'placed',plural:true}),manner:'in place',tense:'past'})
      :action('remain',{subject:noun('position',{of:noun('piece',{modifier:'placed',plural:true}),plural:true}),state:'unconfirmed'}));
    if(r.fitted){
      clauses.push(action('fill',{subject:noun('outline',{modifier:'selected'}),object:assigned(f)}));
      if(f.remainingPieces&&r.completedLevel===null){
        clauses.push(action('require',{subject:noun('plan'),object:count('placement',f.remainingPieces,undefined,'remaining')}));
        if(!f.placedPieces||r.otherPiecesPreserved===true)clauses.push(action('select',{subject:such('SIC'),object:noun('piece',{modifier:'next'}),tense:'can'}));
      }
      else if(r.observed==='completion')clauses.push(action('fill',{subject:noun('outline',{modifier:'selected'}),object:noun('region',{modifier:'last',of:noun('frame')}),
        location:reference('frame',r.frameIndex!+1)}));
    }else if(f.phase==='move_preview_into_partition'&&r.learnedEffect?.kind==='translation'
      &&f.predictedPose&&samePose(to,f.predictedPose)&&!equal(to.anchor,f.assignedPose.anchor)){
      // Measure the remaining offset independently of the number of planned
      // commands. A later turn can still be needed once the anchors coincide.
      const gap=(pose:Pose)=>Math.abs(pose.anchor[0]-f.assignedPose.anchor[0])+Math.abs(pose.anchor[1]-f.assignedPose.anchor[1]);
      const before=gap(f.currentPose),remaining=gap(to);
      if(before===remaining+1){
        clauses.push(action('be',{subject:noun('anchor',{modifier:'planned',location:at(f,f.assignedPose)}),
          object:count('cell',remaining),manner:'away'}));
        if(!equal(to.mask,f.assignedPose.mask))clauses.push(action('differ',{subject:noun('outline',{modifier:'selected'}),
          object:noun('outline',{of:assigned(f)})}));
      }else clauses.push(action('match',{subject:noun('movement'),object:noun('prediction'),tense:'past'}));
    }else if(r.learnedEffect)clauses.push(action('support',{subject:noun('return'),object:noun('control',{modifier:'measured',of:command(f)}),tense:'past'}));
    else if(r.sameShape)clauses.push(action('remain',{subject:noun('effect',{of:command(f)}),state:'unconfirmed'}));
  }else if(r.observed==='unverified_completion')clauses.push(action('remain',{subject:noun('fit',{of:noun('frame')}),state:'unconfirmed'}));
  else clauses.push(action('verify',{subject:noun('return'),object:noun('outline',{modifier:'projected'}),negative:true,tense:'past'}),
    action('stop',{subject:such('SIC'),object:noun('route',{of:noun('placement')})}));
  if(r.completedLevel!==null)clauses.push(action('complete',{subject:such('SIC'),object:reference('level',r.completedLevel),tense:'past'}));
  return sentences(...clauses);
}

const record=(x:unknown):Record<string,unknown>|undefined=>x&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:undefined;
const integer=(x:unknown):x is number=>Number.isSafeInteger(x);
const cell=(x:unknown)=>Array.isArray(x)&&x.length===2&&x.every(integer);
const pose=(x:unknown):x is Pose=>{const p=record(x);return !!p&&cell(p.anchor)&&Array.isArray(p.mask)&&p.mask.length>0&&p.mask.every(cell);};
export function readPreviewPlacementReturn(value:unknown,beforeRef:string,afterRef:string):PreviewPlacementReturnFacts|undefined{
  const r=record(value),f=record(r?.choice);
  const before=/^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(beforeRef),after=/^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(afterRef);
  if(!r||r.schema!=='sic.preview-placement-return.v1'||r.beforeRef!==beforeRef||r.afterRef!==afterRef||!before||!after
    ||before[1]!==after[1]||Number(before[2])>Number(after[2])||Number(before[3])>=Number(after[3])
    ||!f||!['select_piece_for_partition','switch_to_complementary_piece','test_preview_control','move_preview_into_partition'].includes(String(f.phase))
    ||!pose(f.currentPose)||!pose(f.addressedPose)||!pose(f.assignedPose)||!cell(f.offset)||!integer(f.pitch)||f.pitch<=0
    ||!integer(f.remainingPieces)||f.remainingPieces<0||!integer(f.placedPieces)||f.placedPieces<0||!integer(f.addressedColor)||!/^ACTION[1-6]$/.test(String(f.input))
    ||!['selection','switch','motion','unchanged','contradicted','completion','unverified_completion'].includes(String(r.observed))
    ||!(r.otherPiecesPreserved===null||typeof r.otherPiecesPreserved==='boolean')
    ||!(r.completedLevel===null||integer(r.completedLevel)&&r.completedLevel>0)||!(r.frameIndex===null||integer(r.frameIndex)&&r.frameIndex>=0))return;
  const candidate=value as PreviewPlacementReturnFacts;
  const selecting=f.phase==='select_piece_for_partition'||f.phase==='switch_to_complementary_piece';
  if((r.observed==='selection'&&f.phase!=='select_piece_for_partition')
    ||(r.observed==='switch'&&f.phase!=='switch_to_complementary_piece')
    ||(['motion','unchanged','completion'].includes(String(r.observed))&&selecting)
    ||(r.observed==='unverified_completion'&&r.completedLevel===null)
    ||(r.completedLevel!==null&&!['completion','unverified_completion'].includes(String(r.observed))))return;
  if(['selection','switch','motion','unchanged','completion'].includes(String(r.observed))){
    if(r.observed==='selection'&&r.pose===null){
      if(!integer(r.selectionColor)||r.selectionColor===f.addressedColor||r.sameShape!==null||r.fitted!==null)return;
      return candidate;
    }
    if(!pose(r.pose)||f.predictedPose!=null&&!pose(f.predictedPose))return;
    const base=r.observed==='selection'||r.observed==='switch'?candidate.choice.addressedPose:candidate.choice.currentPose;
    if(r.sameShape!==equal(base.mask,r.pose.mask)||r.fitted!==samePose(candidate.choice.assignedPose,r.pose))return;
    if((r.observed==='selection'||r.observed==='switch')&&(!integer(r.selectionColor)||r.selectionColor===f.addressedColor||!samePose(base,r.pose)))return;
    if(r.observed==='switch'&&r.otherPiecesPreserved!==true)return;
    if(r.observed==='unchanged'&&!samePose(base,r.pose))return;
    if(r.observed==='motion'&&samePose(base,r.pose))return;
    if(r.observed==='completion'&&(f.remainingPieces!==0||r.completedLevel===null||r.frameIndex===null||r.fitted!==true||r.otherPiecesPreserved!==true))return;
    if(r.learnedEffect!==null){
      const e=record(r.learnedEffect);
      if(!e||!equal(e.evidence,[beforeRef,afterRef])||!(e.kind==='translation'&&cell(e.delta)||e.kind==='transform'&&['rotate_cw','rotate_ccw','reflect_rows','reflect_columns'].includes(String(e.transform))))return;
      const measured=candidate.learnedEffect!;
      if(measured.kind==='translation'){
        if(!equal(base.mask,r.pose.mask)||!equal(measured.delta,[r.pose.anchor[0]-base.anchor[0],r.pose.anchor[1]-base.anchor[1]])
          ||Math.abs(measured.delta[0])+Math.abs(measured.delta[1])!==1)return;
      }else if(!equal(base.anchor,r.pose.anchor)||!equal(previewPackingTransform(base.mask,measured.transform),r.pose.mask))return;
    }
  }
  return candidate;
}

/** Check the entire silhouette, including every vacated and newly occupied
 * cell. The preview can change ink over a slot. In either image all its inks
 * must be exclusive to the mask and every cell must be solid. */
export function measurePreviewTranslation(raw: unknown, id: number, before: NativeRows, after: NativeRows) {
  const f = raw as PreviewPlacementClarityFacts;
  if (f?.phase !== 'move_preview_into_partition' || f.input !== 'ACTION' + id || f.predictedFits !== false
    || !pose(f.currentPose) || !pose(f.predictedPose) || !cell(f.offset) || !integer(f.pitch) || f.pitch <= 0
    || f.measuredControl?.kind !== 'translation' || !cell(f.measuredControl.delta)
    || !equal(f.currentPose.mask, f.predictedPose.mask) || !before.length || !before[0]?.length
    || before.length !== after.length || before.some((row,i) => row.length !== before[0]!.length || row.length !== after[i]?.length)) return;
  const [dr, dc] = f.measuredControl.delta;
  const source = f.currentPose, target = f.predictedPose;
  if (Math.abs(dr) + Math.abs(dc) !== 1 || target.anchor[0] !== source.anchor[0] + dr
    || target.anchor[1] !== source.anchor[1] + dc || f.pitch > Math.min(before.length, before[0].length)) return;

  function exclusive(board: NativeRows, outline: Pose) {
    const inks = new Set<number>(), width = board[0]!.length;
    const occupied = new Set<number>();
    for (const [r,c] of cells(outline)) {
      const top = f.offset[0] + r * f.pitch, left = f.offset[1] + c * f.pitch;
      const ink = board[top]?.[left];
      if (ink === undefined) return false;
      inks.add(ink);
      for (let y = top; y < top + f.pitch; y++) for (let x = left; x < left + f.pitch; x++) {
        if (board[y]?.[x] !== ink || occupied.has(y * width + x)) return false;
        occupied.add(y * width + x);
      }
    }
    return board.every((row,y) => row.every((value,x) => !inks.has(value) || occupied.has(y * width + x)));
  }
  if (!exclusive(before, source) || !exclusive(after, target)) return;
  return sentences(action('move', { subject: command(f), object: noun('outline', { modifier: 'selected' }),
    manner: 'one cell', origin: at(f,source), destination: { preposition: 'to', term: at(f,target) }, tense: 'past' }),
    action('stay', { subject: noun('shape'), state: 'unchanged', tense: 'past' }),
    action('match', { subject: noun('movement'), object: noun('prediction'), tense: 'past' }));
}
