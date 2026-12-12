// A test changes the status of one prediction. Keep the rest of the route open.
// Intent constructors take no returned board, receipt, archive key or review text.
import {bySignature,type Reading,type Sample} from './return-evidence.ts';
import {observeCarriedStep,type CarriedStep,type CarriedMeasurement,type CarriedSupport} from './carried-support-route.ts';
import {at,ensure,ink,key,name,point,prose,units,type Command,type Point} from './intent-language.ts';
import type {NativeBox as Box} from '../logos-engine/v6-native-types.ts';
import {describeDisplacement} from './observed-translation.ts';
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';

type Guard=Sample['receipt']['nativeCheck'] & {observationRef:string;observationFacts?:unknown};
type Prior=Pick<Sample,'choice'|'command'|'palette'|'publicBefore'>;
const eq=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const centre=([l,t,r,b]:Box):Point=>[l+r,t+b];
const corner=([x,y]:Box):Point=>[x,y];
const click=(cmd:Command,p:Point)=>cmd.id===6&&eq([cmd.data?.x,cmd.data?.y],p);
const middle=(b:Box):Point=>centre(b).map(n=>Math.floor(n/2)) as [number,number];
const position=(p:Point)=>at(p,2);
type Test={prediction:Reading;observe:(end:Sample['publicAfter'],guard:Guard)=>string|undefined|Promise<string|undefined>};

function gripTest({choice,command,publicBefore:{frame}}:Prior):Test|undefined {
  const {step:s,model:m}=choice.facts as {step:CarriedStep;model:CarriedSupport};
  if(choice.facts.kind!=='carried'||!('point' in s)||!click(command,s.point))return;
  const {field,actorInk,pitch,toolInk,handleArea,handleInk}=m.layout;
  const visible=geometricComponents(frame).filter(({bbox:[l,t,r,b]})=>l>=field[0]&&t>=field[1]&&r<=field[2]&&b<=field[3]);
  const only=(list:typeof visible)=>{ensure(list.length===1);return corner(list[0]!.bbox);};
  const cursor=only(visible.filter(c=>c.color===actorInk&&c.area===pitch*pitch&&c.rectangular&&c.bbox[2]-c.bbox[0]+1===pitch));
  const tool=only(visible.filter(c=>c.color===toolInk&&!c.rectangular));
  const support=only(visible.filter(c=>c.color===handleInk&&c.area===handleArea));
  if(choice.criterion==='remote.closest_measured_grip_approach'){
    ensure(m.grip==='open'&&s.kind==='button'&&s.approachesGrip&&eq(s.point,middle(m.layout.buttons[s.index]!)));
    const v=m.vectors[s.index]!;
    ensure(v.every(Number.isSafeInteger)&&(!!v[0]!==!!v[1]));
    return {prediction:{expectation:prose('look for the tool at '+at(tool)+' to move '+describeDisplacement(v)+' towards the handle',
      'the support at '+at(support)+' and the cursor at '+at(cursor)+' should stay put')},observe:()=>undefined};
  }
  if(choice.criterion==='remote.test_aligned_grip'){
    ensure(s.kind==='grip'&&m.grip==='open'&&eq(s.point,middle(m.layout.latch)));
    return {prediction:{expectation:prose('check whether the opening closes around the handle',
      'a change in shape alone leaves the grip uncertain',
      'on the first move, the support must travel as far as the tool in the same direction')},observe:()=>undefined};
  }
  if(choice.criterion!=='remote.measure_tool_control'||m.grip!=='pending')return;
  ensure(s.kind==='button'&&s.probe&&eq(s.point,middle(m.layout.buttons[s.index]!))&&m.heldOrigin&&m.gripTests.length);
  const start=m.heldOrigin;
  ensure(eq(tool,start));
  const prediction={expectation:prose('watch the tool at '+at(start)+' and check that the cursor stays at '+at(cursor),
    'if the tool moves, the support must follow by the same amount to confirm the grip','if neither moves, the test is inconclusive')};
  return {prediction,observe:({frame:last,frames},guard)=>{
    ensure(guard.matched===true&&guard.reason==='tool_and_support_translation_confirmed'&&guard.observationRef);
    const readings:CarriedMeasurement[]=[];
    const next=observeCarriedStep(m,s,frame,last,guard.observationRef,frames,v=>readings.push(v));
    const {from,to,toolFrom:a,toolTo:b,buttonSites:sites}=readings[0]!;
    ensure(readings.length===1&&next?.grip==='held'&&sites&&eq(from,to)&&eq(a,start));
    const [c,d]=sites.support.map(corner) as [Point,Point];
    const dx=b[0]-a[0],dy=b[1]-a[1];
    ensure(!!dx!==!!dy&&dx===d[0]-c[0]&&dy===d[1]-c[1]);
    const move=units(Math.abs(dx||dy),'pixel')+' '+(dx?(dx>0?'right':'left'):(dy>0?'down':'up'));
    return prose('the tool moved '+move+' from '+at(a)+' to '+at(b),
      'the support followed from '+at(c)+' to '+at(d)+' while the cursor stayed at '+at(to),
      'this shared movement confirms the grip');
  }};
}

type Preview={basis:string;from:Point;indicated:Point;command:string;peers:Point[];
  witness:{before:string;after:string;subjectForm:string;indicatorForm:string;command:string;from:Point;arrived:Point;arrivedBox:Box;indicatorChanged:boolean;indicated:Point}};
type Observation={schema:string;status:string;beforeRef:string;afterRef:string;from:Point;actual:Point;indicated:Point;peers:number};
async function markerTest({choice,command,publicBefore:{frame},palette}:Prior):Promise<Test>{
  const p=choice.facts.preview as Preview,w=p.witness;
  ensure(p.basis==='observed_in_previous_level'&&choice.facts.rule==='subject_reaches_visible_indicator'&&
    p.command===key(command)&&p.command===w.command&&!eq(w.from,w.arrived)&&eq(w.arrived,centre(w.arrivedBox))&&w.indicatorChanged&&
    w.indicated.every((coord,i)=>coord>=2*w.arrivedBox[i]!&&coord<=2*w.arrivedBox[i+2]!)&&
    !eq(p.from,p.indicated)&&choice.evidence.includes(w.before)&&choice.evidence.includes(w.after)&&!p.peers.length);
  const [actors,marks]=await Promise.all([bySignature(frame,w.subjectForm),bySignature(frame,w.indicatorForm)]);
  const actor=actors[0],marker=marks.find(m=>eq(centre(m.bbox),p.indicated));
  ensure(actor&&marker&&actors.length===1&&eq(centre(actor.bbox),p.from)&&actor.color!==marker.color);
  const piece='the '+ink(actor.color,palette)+' piece',goal='the '+ink(marker.color,palette)+' marker at '+position(p.indicated);
  // A similar outline in another colour is a neighbour, never another instance of the tracked role.
  const neighbours=geometricComponents(frame).filter(c=>c.color!==actor.color&&
    !eq(c.bbox,marker.bbox)&&eq(c.normalized,actor.normalized)&&c.area===actor.area);
  const distance=(b:Box)=>Math.abs(centre(b)[0]-p.from[0])+Math.abs(centre(b)[1]-p.from[1]);
  const near=neighbours.sort((a,b)=>distance(a.bbox)-distance(b.bbox))[0];
  const prediction={expectation:prose('watch '+piece+' at '+position(p.from),
    'check whether it covers '+goal+' while other pieces of the same shape stay put')};
  return {prediction,observe:async (end,guard)=>{
    const o=guard.observationFacts as Observation;
    ensure(guard.reason==='measure_prepared_return'&&guard.experimentVerdict==='refuted'&&
      o.schema==='sic.preview-return.v1'&&o.status==='contradicted'&&o.peers===0&&
      choice.evidence.includes(o.beforeRef)&&o.afterRef===guard.observationRef&&eq(o.from,p.from)&&
      eq(o.indicated,p.indicated)&&!eq(o.actual,p.indicated)&&end.frames.length===1);
    const found=await bySignature(end.frame,w.subjectForm);
    ensure(found.length===1&&eq(centre(found[0]!.bbox),o.actual));
    const still=near&&geometricComponents(end.frame).some(c=>c.color===near.color&&eq(near.bbox,c.bbox)&&eq(near.normalized,c.normalized));
    return prose(piece+(eq(o.from,o.actual)?' stayed at ':' moved to ')+position(o.actual),
      still&&'the '+ink(near.color,palette)+' shape at '+position(centre(near.bbox))+' stayed in place',
      name(p.command)+' did not bring the piece to '+goal+', so the earlier prediction fails here');
  }};
}

export async function contactComparison(x:Sample & {officialCompletion?:boolean}):Promise<Reading|undefined>{
  try{
    const {choice,command,palette,publicBefore}=x;
    const prior={choice,command,palette,publicBefore};
    const test=choice.criterion==='prepared.recheck_witnessed_preview'?await markerTest(prior):
      choice.criterion.startsWith('remote.')?gripTest(prior):undefined;
    if(!test)return;
    const result={...test.prediction};
    try{
      if(!x.officialCompletion&&x.publicAfter.frames.length&&eq(x.publicAfter.frame,x.publicAfter.frames.at(-1))){
        const text=await test.observe(x.publicAfter,x.receipt.nativeCheck as Guard);
        if(text)result.result=text;
      }
    }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    return result;
  }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
}
