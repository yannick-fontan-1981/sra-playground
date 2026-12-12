/** Compare a choice with its own alternatives, and only then with the public
 * observation. A local match never certifies control of a particular object. */
import { geometricComponents as parts, type GeometricComponent as Part } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows as Rows, NativePoint as P, NativeBox as Box } from '../logos-engine/v6-native-types.ts';
import { at, ensure, ink, key, name, natural, prose, units } from './intent-language.ts';
import { bySignature, type Sample, type Reading } from './return-evidence.ts';
import { describeDisplacement, measureComponentTranslations } from './observed-translation.ts';
import { measureCompletionBars, observeFinalInputReaction } from './completion-evidence.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Example=Sample & {sequence:number;officialCompletion:boolean;
  receipt:Sample['receipt'] & {nativeCheck:Sample['receipt']['nativeCheck'] & {observationRef?:string;observationFacts?:unknown}}};
type Before=Pick<Example,'command'|'choice'|'publicBefore'|'palette'>;
type Trial={comparison:ObservedCommandChoice;depth:number};
type Move={command:string;prior:{command:string;color:number;from:Box;to:Box;displacement:P}};
type Ranked={command:{action_ref:string};score:number[]};
type Sequence={chosen:Ranked;alternative:Ranked;depth:number;difference:number};
type Probe={a:string;phase:string;cause:{connection:string;cycle:{word:string[]}};selected:{at:P;peers:P[]};
  selection:{repeatedInput:boolean;tied:number};otherSites:number};
type Last={ordinal:number;level:number;op:string;frame:Rows;keys:readonly number[];steady:boolean;family:string};
const same=(x:unknown,y:unknown)=>JSON.stringify(x)===JSON.stringify(y);
const center=({bbox:b}:Part):P=>[b[0]+b[2],b[1]+b[3]];
const top=([x,y]:readonly number[])=>at([x!,y!]);
const label=(p:P)=>at(p,2);
const shapeAt=(rows:Rows,p:P)=>{
  const hits=parts(rows).filter(c=>same(center(c),p));
  ensure(hits.length===1);return hits[0]!;
};
const colors=(p:Part,rows:Rows)=>p.mask.map(([i,j])=>rows[p.bbox[1]+j]![p.bbox[0]+i]!);
const color=(c:Part,x:Before)=>ink(c.color,x.palette);
function samples(x:Before){
  const {comparison:t,depth}=x.choice.facts as unknown as Trial;
  ensure(natural(depth)>=0 && x.choice.criterion.split('.')[1]===t.criterion);
  ensure(x.command.id<=4 && /^ACTION[1-4]$/.test(t.probe));
  const a=name(t.probe);
  if(t.criterion==='only'){
    ensure(!t.alternative && t.otherInputs===0 && !t.nearestAlternatives.length);
    if(depth>0)return {reason:prose('the nearest known arrangement with an untried command is '+units(depth,'step')+' away',
      'use '+name(key(x.command))+' to retrace the route before testing '+a+', the only remaining option there')};
    ensure(t.probe===key(x.command));
    return {reason:prose('only '+a+' still needs testing in this comparison','try it here to see which shapes respond'),
      expectation:prose('compare the moving outlines during '+a+' with the settled board','check for any change in the available commands')};
  }
  ensure(depth===0 && key(x.command)===t.probe && t.criterion==='encounter_order' && t.alternative && t.alternative!==t.probe
    && /^ACTION[1-4]$/.test(t.alternative) && natural(t.witnessedReturns)===0 && t.alternativeReturns===0 && t.otherInputs===1
    && t.nearestAlternatives.length===1 && t.nearestAlternatives[0]?.action===t.alternative
    && !t.nearestAlternatives[0].deferred && !t.nearestAlternatives[0].returns);
  return {reason:prose('this comparison has no tests of '+a+' or '+name(t.alternative)+' yet',
    'the test order puts '+a+' first, so look for a shape that responds to it'),
    expectation:prose('compare the animation with the board after '+a+' settles','check which changes last and whether the same controls remain available')};
}
function intent(x:Before,last?:Last):Reading{
  const {criterion:k,facts:f}=x.choice,op=key(x.command),cmd=name(op);
  ensure(x.publicBefore.availableActionIds.includes(x.command.id));
  if(k==='controls.compare_observed_motion'){
    const {command,prior:p}=f as unknown as Move;
    ensure(command===op && p.command!==op && parts(x.publicBefore.frame).some(c=>same(c.bbox,p.to)&&c.color===p.color));
    return {expectation:prose('watch the '+ink(p.color,x.palette)+' outline at '+top(p.to)+' after '+cmd,
      'check whether it shifts again, a different shape responds or the board settles as before')};
  }
  if(k==='composition.fewer_matching_suffix_trials'){
    const {chosen:a,alternative:b,depth,difference:i}=f as unknown as Sequence;
    ensure(i===2 && natural(depth)>0 && op===a.command.action_ref && b.command.action_ref!==op &&
      a.score[0]===b.score[0] && a.score[1]===b.score[1] && natural(a.score[i]!)<natural(b.score[i]!));
    const peer=name(b.command.action_ref);
    return {reason:prose('after the same preceding command, SIC recorded '+units(a.score[i]!,'response')+' to '+cmd+' and '+b.score[i]+' to '+peer,
      'try '+cmd+' to learn more about the less familiar continuation'),
      expectation:prose('compare the shapes and controls just before and after '+cmd,
        'look for a change that remains once the animation ends')};
  }
  if(k==='prepared.measure_untried_mobility'){
    const p=f as unknown as Probe;
    ensure(p.phase==='testMechanismMobility' && p.a===op && p.cause.connection==='closed_public_cycle' && !p.selection.repeatedInput &&
      !p.selection.tied && p.cause.cycle.word.length===2 && natural(p.otherSites)>0);
    const c=shapeAt(x.publicBefore.frame,p.selected.at);
    const site='the '+color(c,x)+' shape at '+top(c.bbox);
    return {reason:prose(p.cause.cycle.word.map(name).join(' then ')+' brought back a familiar arrangement',
      'test '+cmd+' here to see whether any of the nearby parts can move'),
      expectation:prose('watch '+site+' and '+units(p.otherSites,'other part'),
        'compare their positions after '+cmd+' and check for identical outlines that could make tracking uncertain')};
  }
  if(!k.startsWith('input.'))return {};
  const answer=samples(x);
  if(last && last.op===op && last.steady && last.family.startsWith('controls.') && k==='input.encounter_order.input_order'){
    answer.reason=prose('the settled board and controls were unchanged after '+cmd,
      'that was a separate test','this comparison starts with no results, so the test order puts '+cmd+' first again');
  }
  return answer;
}

function settling(x:Example){
  const {publicBefore:b,publicAfter:d}=x;
  ensure(same(b.availableActionIds,d.availableActionIds) && same(b.frame,d.frame));
  const cmd=name(key(x.command));
  if(d.frames.length===1) return prose('after '+cmd+' the board and all '+units(d.availableActionIds.length,'command')+' were unchanged',
    'there is no visible change here to support a new route');
  const i=d.frames.findIndex(frame=>!same(frame,b.frame));
  ensure(i>=0 && i<d.frames.length-1);
  const rows=d.frames[i]!.flatMap((row,y)=>row.some((p,j)=>p!==b.frame[y]?.[j])?[y+1]:[]);
  const bounds=rows.length===1?'row '+rows[0]:'rows '+rows[0]+' to '+rows.at(-1);
  return prose('the first visible changes during '+cmd+' were in '+bounds+' of frame '+(i+1),
    'by frame '+d.frames.length+' the original picture was back','with the same controls available, there is no lasting move to reuse');
}

function completion(x:Example){
  const {publicBefore:b,publicAfter:d}=x;
  ensure(x.receipt.nativeCheck.reason==='official_boundary');
  const reaction=observeFinalInputReaction(b.frame,d.frames,{palette:x.palette,settledNext:d.frame});
  const e=reaction?.resolutionCompletion;
  ensure(e && e.effectOnly && e.frameIndex>=0 && e.frameIndex+1<d.frames.length-1);
  const matches=parts(b.frame).filter(c=>same(c.bbox,e.bounds));
  ensure(matches.length===1);
  const p=matches[0]!,c=colors(p,d.frames[e.frameIndex]!)[0]!;
  ensure(c!==p.color && [e.frameIndex,e.frameIndex+1].every(i=>colors(p,d.frames[i]!).every(v=>v===c)));
  const bars=measureCompletionBars(b.frame,d.frames,x.officialCompletion);
  const evidence=prose('in frames '+(e.frameIndex+1)+' and '+(e.frameIndex+2)+', '+ink(c,x.palette)+' covered the full outline of the '+color(p,x)+' shape at '+top(p.bbox));
  return [evidence,bars?.observation,prose('the game confirmed completion, but the winning condition is still uncertain')].filter(Boolean).join(' ');
}

function shift(x:Example,c:Part,to:Part){
  return 'the '+color(c,x)+' outline at '+top(c.bbox)+' has a match at '+top(to.bbox);
}
function localPatch(x:Example) {
  const {translation:t}=x.receipt;
  const crop=(r:Rows,box:number[])=>r.slice(box[1],box[3]!+1).map(row=>row.slice(box[0],box[2]!+1));
  const a=x.publicBefore.frame,b=x.publicAfter.frame;
  if(t && same(crop(a,t.from),t.sprite) && same(crop(b,t.to),t.sprite) && !same(crop(a,t.to),t.sprite) && !same(crop(b,t.from),t.sprite)){
    return 'the pattern at '+top(t.from)+' has a match at '+top(t.to)+' and no longer matches its starting position';
  }
  const p=x.receipt.changes?.samples[0];ensure(p && p.stride===1 && p.pixels===p.before.flat().length);
  const i=p.before[0]![0]!,j=p.after[0]![0]!;
  ensure(i!==j && same(crop(a,p.box),p.before) && same(crop(b,p.box),p.after) &&
    p.before.flat().every(v=>v===i) && p.after.flat().every(v=>v===j));
  return 'the patch starting at '+top(p.box)+' changed from '+ink(i,x.palette)+' to '+ink(j,x.palette)+' across '+units(p.pixels,'pixel');
}

type Preview={from:P;indicated:P;peers:P[];command:string;witness:{subjectForm:string;indicatorForm:string;before:string;after:string}};
type Recorded={from:P;indicated:P;status:string;schema:string;actual:P|null;beforeRef:string;afterRef:string;peers:number};
async function forecast(x:Example,p:Preview) {
  const {publicBefore:b,publicAfter:d}=x,check=x.receipt.nativeCheck;
  const o=check.observationFacts as Recorded;
  ensure(p.command===key(x.command) && check.experimentVerdict==='undecided' && o.schema==='sic.preview-return.v1'
    && x.choice.facts.rule==='subject_reaches_visible_indicator'
    && [p.witness.before,p.witness.after,o.beforeRef].every(ref=>x.choice.evidence.includes(ref))
    && o.status==='unobserved' && o.actual===null && o.afterRef===check.observationRef &&
    same(o.from,p.from) && same(o.indicated,p.indicated) && o.peers===p.peers.length);
  const [old,markers,found]=await Promise.all([bySignature(b.frame,p.witness.subjectForm),
    bySignature(b.frame,p.witness.indicatorForm),bySignature(d.frame,p.witness.subjectForm)]);
  // When several matching outlines keep some of their positions, the
  // visibility reader compares their individual locations instead.
  if(p.peers.length && old.length===p.peers.length+1 && found.length>1){
    const fixed=old.filter(c=>found.some(v=>same(c.bbox,v.bbox)&&same(c.mask,v.mask))).length;
    ensure(!fixed || fixed===old.length);
  }
  const m=markers.find(c=>same(center(c),p.indicated));
  ensure(m && new Set([p.from,...p.peers].map(v=>v.join(','))).size===p.peers.length+1);
  // A prior witness can differ in orientation. In that case describe only
  // pixels verified at each of the captured sites, never a transferred identity.
  const a=shapeAt(b.frame,p.from);
  if(old.length){
    ensure(old.length===p.peers.length+1 && [p.from,...p.peers].every(q=>old.some(c=>same(center(c),q))));
  }else{
    ensure(p.peers.length>0 && p.peers.every(q=>{
      const peer=shapeAt(b.frame,q);
      return peer.color===a.color && same(peer.normalized,a.normalized) && peer.area===a.area;
    }));
  }
  const retained=colors(a,d.frame).filter(c=>c===a.color).length;
  const changed=colors(m,d.frame).filter(c=>c!==m.color);
  const now=parts(d.frame).filter(c=>same(center(c),p.from)&&c.color===a.color);
  const spread=retained===a.area && now.length===1 && now[0]!.area>a.area;
  const start='at '+label(p.from)+', ';
  const evidence=spread?start+'a '+color(a,x)+' outline covers '+now[0]!.area+' pixels instead of '+a.area:
    retained===a.area?start+'the original '+color(a,x)+' pixels are still visible':
    !retained?start+'none of the original '+color(a,x)+' pixels kept their color':
    start+'only '+retained+' of '+a.area+' original pixels kept their color';
  const mark='the marker at '+label(p.indicated);
  const effect=changed.length===0?mark+' kept its colors':
    changed.length===m.area && new Set(changed).size===1?mark+' is now covered in '+ink(changed[0]!,x.palette):
      changed.length===m.area?'every pixel of '+mark+' changed color':'part of '+mark+' changed color';
  return prose(evidence,effect,found.length>1?found.length+' outlines now match the earlier shape and color, so the arrival remains unverified':
    p.peers.length?'with several similar outlines, the intended arrival remains unverified':
      'the original outline cannot be followed to the marker, so the prediction is still open');
}

function mobility(x:Example,p:Probe) {
  const {publicBefore:b,publicAfter:d}=x,check=x.receipt.nativeCheck;
  ensure(p.a===key(x.command) && p.phase==='testMechanismMobility');
  const source=shapeAt(b.frame,p.selected.at);
  if(same(b.frame,d.frame) && same(b.availableActionIds,d.availableActionIds) && check.experimentVerdict==='refuted')
    return prose('after '+name(p.a)+', the whole board and the available controls matched the starting view',
      'this test produced no lasting shift of the tracked parts');
  ensure(check.experimentVerdict==='undecided');
  const matches=(r:Rows)=>parts(r).filter(c=>c.color===source.color && same(c.normalized,source.normalized) && c.area===source.area);
  const old=matches(b.frame),now=matches(d.frame);
  const retained=colors(source,d.frame).every(v=>v===source.color);
  const spot='the '+color(source,x)+' outline at '+top(source.bbox);
  if(old.length!==now.length) return prose(retained?'the colors of '+spot+' still match there':spot+' no longer matches there',
    'the number of matching shapes changed from '+old.length+' to '+now.length,
    'that leaves the movement of the original part unresolved');
  ensure(retained && now.some(c=>same(c.bbox,source.bbox)));
  const m=motions(x);ensure(m.length===1);
  return prose(spot+' still matches there',shift(x,m[0]!.from,m[0]!.to),'that other shift does not show that the tested part can move');
}
function motions(x:Example) {
  const a=x.publicBefore.frame,b=x.publicAfter.frame;
  const limit=a.length*a[0]!.length/8;
  return measureComponentTranslations(a,b,p=>p.area>1&&p.area<limit).sort((a,b)=>b.from.area-a.from.area);
}
async function prepared(x:Example){
  const {criterion:k,facts:f}=x.choice,op=key(x.command),cmd=name(op);
  const {frame:a}=x.publicBefore,{frame:b}=x.publicAfter,check=x.receipt.nativeCheck;
  ensure(check.reason==='measure_prepared_return');
  if(k==='prepared.recheck_witnessed_preview')return forecast(x,f.preview as Preview);
  if(k==='prepared.measure_untried_mobility')return mobility(x,f as unknown as Probe);
  if(k==='prepared.probe_known_arrangement' && (f.frontier as {question:{probe:string}}).question.probe===op &&
    check.experimentVerdict==='undecided' && x.publicAfter.frames.length===1)
    return settling(x);
  const moves=motions(x);
  if(k==='prepared.compare_visible_indicator'){
    const {origin,site}=f.cue as {origin:P;site:P};
    ensure(f.phase==='unreadIndicator' && f.a===op);
    const piece=shapeAt(a,origin);
    const marker=shapeAt(a,site);
    const found=moves.find(m=>same(center(m.from),origin));
    if(found && check.experimentVerdict==='refuted' && !same(center(found.to),site))
      return prose('the '+color(piece,x)+' outline from '+label(origin)+' matches at '+label(center(found.to)),
        'the marker was elsewhere, at '+label(site),
        'this test contradicts the predicted arrival');
    ensure(!found && check.experimentVerdict==='undecided' && colors(piece,b).every(v=>v===piece.color)
      && colors(marker,b).some(v=>v!==marker.color));
    return prose('the '+color(piece,x)+' pixels at '+label(origin)+' still match there after '+cmd,
      'the marker at '+label(site)+' changed appearance','that does not show that the piece reached it');
  }
  if(k==='prepared.approach_mechanism_test'){
    const s=f.step as {op:string;stage:string;p:P;c:P;placed:P;to:P};
    ensure(s.op===op && s.stage==='move' && same(s.placed,s.c) && check.experimentVerdict==='undecided');
    const m=moves.find(m=>same(center(m.from),s.p)&&same(center(m.to),s.to));ensure(m);
    const c=shapeAt(a,s.c);
    ensure(!parts(b).some(p=>same(center(p),s.c)&&p.color===c.color&&same(p.mask,c.mask)));
    return prose('the controlled outline matches '+describeDisplacement(m.displacement)+' at '+label(s.to)+', as expected',
      'the other outline no longer matches at '+label(s.c),'its predicted position still needs checking before the next test');
  }
  if(k==='prepared.comparison_confirmA' && f.phase==='confirmA' && op===f.a){
    const tally=new Map<string,number>();
    for(const [y,row] of a.entries())for(const [j,u] of row.entries()){
      const v=b[y]![j]!;if(v===u)continue;
      const pair=u+'>'+v;tally.set(pair,(tally.get(pair)??0)+1);
    }
    const marker='edit:'+Array.from(tally,([k,n])=>k+'x'+n).sort().join(',');
    ensure(f.prepEffect===marker);
    return prose(localPatch(x),'the color changes match the earlier counts, so '+name(String(f.b))+' can now be compared with its earlier response');
  }
  if(k==='prepared.comparison_confirmB' && f.phase==='confirmB' && op===f.b){
    const pattern=/^move:([a-f0-9]{64})\/(-?\d+)\/(-?\d+)$/.exec(String(f.expected));ensure(pattern);
    const [original,current]=await Promise.all([bySignature(a,pattern[1]!),bySignature(b,pattern[1]!)]);
    const m=moves.find(m=>same(m.from.bbox,original[0]?.bbox)&&same(m.to.bbox,current[0]?.bbox));
    ensure(original.length===1 && current.length===1 && m && same(m.displacement,[Number(pattern[2]),Number(pattern[3])]));
    return prose('the '+color(m.from,x)+' outline at '+top(m.from.bbox)+' has a match '+describeDisplacement(m.displacement),
      'this repeats the predicted shift after '+name(String(f.a))+' then '+cmd,
      'the match alone cannot show whether '+name(String(f.a))+' was necessary');
  }
  if(k==='prepared.boundary_interact' && f.phase==='territorialAccess'){
    const s=f.step as {op:string;stage:string;from:P;to:P},t=f.next as {op:string;stage:string};
    ensure(s.op===op && s.stage==='interact' && t.stage==='land');
    const moved=moves.find(m=>same(m.from.bbox.slice(0,2),s.from)&&same(m.to.bbox.slice(0,2),s.to));ensure(moved);
    return prose('the '+color(moved.from,x)+' outline reached the proposed contact point at '+at(s.to),
      'this does not confirm a crossing','the landing near '+at(f.landing as P)+' still needs a separate '+name(t.op)+' test');
  }
}

function directional(x:Example) {
  const {criterion:k,facts:f}=x.choice,op=key(x.command),cmd=name(op);
  const {publicBefore:b,publicAfter:d}=x;
  const check=x.receipt.nativeCheck;
  const input=k.startsWith('input.'),suffix=k==='composition.fewer_matching_suffix_trials';
  ensure(input||suffix||k==='controls.compare_observed_motion'||k==='controls.first_unmeasured');
  ensure(x.command.id>=1 && x.command.id<=4 && b.availableActionIds.includes(x.command.id));
  if(input){
    const {comparison:t,depth}=f as unknown as Trial;
    ensure(natural(depth)>=0 && (depth>0||t.probe===op) && /^ACTION[1-4]$/.test(t.probe));
  }else if(suffix){
    ensure((f.chosen as Ranked).command.action_ref===op);
  }else ensure(f.command===op);
  if(x.officialCompletion)return completion(x);
  ensure(['observe_response_to_available_input','control_changed_interface','control_left_interface_unchanged',
    'observed_public_input_return','sequence_return_observed'].includes(check.reason));
  if(same(b.frame,d.frame))return settling(x);
  const moved=motions(x);
  if(k==='controls.compare_observed_motion'){
    const p=f.prior as Move['prior'];
    const selected=parts(b.frame).find(c=>same(c.bbox,p.to)&&c.color===p.color);ensure(selected);
    const m=moved.find(v=>same(v.from.bbox,p.to)&&v.from.color===p.color);
    if(m && same(m.to.bbox,p.from)){
      const other=moved.find(v=>v!==m);
      return prose('after '+cmd+', the '+color(m.from,x)+' outline matches its position before '+name(p.command)+' at '+top(p.from),
        other&&shift(x,other.from,other.to),'that first match alone cannot establish whether the whole board was restored');
    }
    ensure(!m && moved.length>0);
    if(parts(d.frame).some(c=>same(c.bbox,p.to)&&c.color===p.color&&same(c.mask,selected.mask)))
      return prose('the '+color(selected,x)+' outline at '+top(p.to)+' still matches there after '+cmd,
        'elsewhere, '+shift(x,moved[0]!.from,moved[0]!.to),'the two outlines give different evidence about what moved');
    ensure(!colors(selected,d.frame).every(v=>v===selected.color));
    return prose('the '+color(selected,x)+' outline at '+top(p.to)+' no longer matches there and cannot be followed uniquely',
      shift(x,moved[0]!.from,moved[0]!.to),'it remains unclear which shape '+cmd+' controls');
  }
  const one=moved[0],two=moved[1];
  const evidence=one?shift(x,one.from,one.to):localPatch(x);
  if(input && natural(Number(f.depth))>0){
    ensure(check.matched===true && k==='input.only');
    const remaining=Number(f.depth)-1, pending=name((f.comparison as ObservedCommandChoice).probe);
    return prose(evidence,'the settled board and controls match the earlier step',
      remaining?units(remaining,'known step')+(remaining===1?' remains':' remain')+' before testing '+pending:
        'this restores the arrangement for the pending '+pending+' test');
  }
  const controls=same(b.availableActionIds,d.availableActionIds);
  return prose(evidence,two&&shift(x,two.from,two.to),
    !controls&&'the available controls changed too',
    suffix?'this records what followed '+cmd+' in this sequence, without isolating its effect':
      'the visible changes do not establish which part '+cmd+' controls directly');
}

export function createEvidenceReading(){
  let previous: Last|undefined;
  return async function evidenceReading(x:Example):Promise<Reading>{
    const {command,choice,publicBefore:b,publicAfter:d,sequence}=x;
    const last=previous;
    previous=undefined;
    const answer:Reading={};
    if(!choice?.evidence?.length || !d.frames?.length || !b.availableActionIds.includes(command.id) ||
      !/^(input[.]|controls[.]|composition[.]fewer_matching_suffix_trials|prepared[.])/.test(choice.criterion) ||
      !same(d.frames.at(-1),d.frame))return answer;
    const connected=last && last.ordinal+1===sequence && last.level===b.level && same(last.frame,b.frame) && same(last.keys,b.availableActionIds);
    try{Object.assign(answer,intent({command,choice,publicBefore:b,palette:x.palette},connected?last:undefined));}
    catch(e){if(!(e instanceof TypeError||e instanceof RangeError))throw e;}
    if(!x.officialCompletion && choice.criterion.startsWith('controls.')){
      previous={ordinal:sequence,level:b.level,op:key(command),frame:d.frame,keys:d.availableActionIds,family:choice.criterion,
        steady:same(b.frame,d.frame)&&same(b.availableActionIds,d.availableActionIds)};
    }
    try{
      const observed=choice.criterion.startsWith('prepared.')&&!x.officialCompletion?await prepared(x):directional(x);
      if(observed)answer.result=observed;
    }catch(e){if(!(e instanceof TypeError||e instanceof RangeError))throw e;}
    return answer;
  };
}
