// One selector step can predict a pattern without predicting a transfer.
// Reuse measured controls only in the position and phase actually captured.
import type {Sample,Reading} from './return-evidence.ts';
import type {PanelChoiceFacts} from './choice-panel-rationales.ts';
import type {NativeRows as Rows,NativeBox as Box,NativeCommand as Action} from '../logos-engine/v6-native-types.ts';
import {at,ensure,ink,key,natural,point,prose,units,type Point} from './intent-language.ts';
import {visibleCommandPanel} from './visible-command-panel.ts';
import {measureChangedRegions} from '../logos-engine/v6-public-return-visuals.ts';
import {measureComponentTranslations,describeDisplacement} from './observed-translation.ts';
import {matchesPanelTerrain,panelMarkerCode} from './panel-context-probe.ts';

type Prior=Pick<Sample,'choice'|'command'|'publicBefore'|'palette'>;
type Test={intent:Reading;check:(last:Rows,frames:readonly Rows[],g:Sample['receipt']['nativeCheck'])=>string|undefined};
type Control={command:Action;box:Box;evidence:string};
type Program={program:{source:{marker:Box;evidence:string};from:string;code:string;selector:Control;evidence:string};
  peer:Box;distance:number;depth:number;comparison:{distance:number;depth:number}[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const pos=([l,t,r,b]:Box)=>at([Math.round((l+r)/2),Math.round((t+b)/2)]);
const operation=({action_ref,data}:Action)=>action_ref+(data?.x===undefined?'':':'+data.x+','+data.y);
const crop=(frame:Rows,[l,t,r,b]:Box)=>{
  ensure(l>=0&&t>=0&&r>=l&&b>=t&&frame[b]?.[r]!==undefined);
  return frame.slice(t,b+1).map(row=>row.slice(l,r+1));
};
const unchanged=(a:Rows,b:Rows,box:Box)=>same(crop(a,box),crop(b,box));
const matchAt=(first:Rows,last:Rows,from:Box)=>{
  const matches=measureComponentTranslations(first,last,c=>c.area>1).filter(c=>same(c.from.bbox,from));
  ensure(matches.length===1);
  return matches[0]!.to.bbox;
};
function selection(x:Prior,f:PanelChoiceFacts,control:string):Test{
  const a=f.source.programming as Program,{program:p,peer,depth,comparison:rank}=a;
  const mark=p.source.marker,first=x.publicBefore.frame;
  ensure(same(mark,f.target)&&same(peer,f.peer)&&!same(peer,mark)&&depth===f.selectorDepth&&natural(depth)>0&&
    x.choice.evidence.includes(p.evidence)&&x.choice.evidence.includes(p.source.evidence)&&operation(p.selector.command)===key(x.command)&&
    same(rank,f.comparison)&&rank[0]?.distance===a.distance&&rank[0].depth===depth&&
    rank.every(r=>r.distance>a.distance||r.distance===a.distance&&r.depth>=depth));
  const dest=panelMarkerCode(first,peer);
  ensure(dest&&p.from===panelMarkerCode(first,mark)&&p.code!==p.from&&!!p.code&&(depth===1)===(dest===p.code));
  const paint=(code:string)=>{
    const colors=code.split(',').map(k=>ink(natural(Number(k)),x.palette));
    ensure(colors.length===2&&colors[0]!==colors[1]);
    return colors.join(' and ');
  };
  const expected=paint(p.code),source='the mark at '+pos(mark),target='the destination at '+pos(peer);
  const shorter=rank.find(r=>r.distance>a.distance&&r.depth<depth);
  const intent={reason:prose(target+' is the nearest untested match reachable by changing '+source,
      shorter&&'the alternative needs only '+units(shorter.depth,'click')+' but is farther away',
      depth===1?'click at '+control+' to complete the measured sequence':'click at '+control+' next in the measured sequence of '+units(depth,'click')),
    expectation:prose('look for '+source+' to change from '+paint(p.from)+' to '+expected,
      depth===1?'that would match '+target:'that would leave '+units(depth-1,'click')+' to match '+target)};
  return {intent,check(last,_,g){
    ensure(g.experimentVerdict==='supported'&&panelMarkerCode(last,mark)===p.code&&panelMarkerCode(last,peer)===dest);
    return prose(source+' now shows '+expected,depth===1?'it matches '+target+', so the transfer can now be tested':
      'this is the predicted intermediate pattern, with '+units(depth-1,'click')+' still needed to match '+target);
  }};
}

function ground(x:Prior,f:PanelChoiceFacts,control:string):Test{
  const reuse=f.phase==='reuse_terrain_change';
  const t=(reuse?f.source.terrainStep:f.source.terrain) as Control & {region:Box;affected:Box;actor:Box;before:number[];after:number[]};
  const seen=(reuse?t:f.source.contextProbe) as {actor:Box;terrain:Box};
  const b=f.target!,a=f.actor!,first=x.publicBefore.frame;
  ensure(operation(t.command)===key(x.command)&&x.choice.evidence.includes(t.evidence)&&same(a,seen.actor)&&
    same(b,reuse?t.region:t.affected)&&(reuse?matchesPanelTerrain(first,b,t.before,a):same(b,seen.terrain)));
  const ground='the ground near '+pos(b),piece='the piece at '+pos(a);
  const intent={reason:reuse?prose('the route to the marker at '+pos((f.source.composed as {target:{marker:Box}}).target.marker)+' calls for a change to '+ground,
      'with '+piece+', repeat the measured click at '+control):
    prose('an earlier click at '+control+' changed '+ground,
      'test it again with '+piece+' to see whether that effect carries over to this arrangement'),
    expectation:prose('check '+ground+' for '+(reuse?'the predicted pattern':'a change')+' and watch whether '+piece+' stays put')};
  return {intent,check(last){
    ensure(!unchanged(first,last,b)&&unchanged(first,last,a)&&(!reuse||matchesPanelTerrain(last,b,t.after,a)));
    const {totalPixels}=measureChangedRegions(crop(first,b),crop(last,b));
    return prose(units(totalPixels,'pixel')+' changed on '+ground+(reuse?', matching the visible part of the prediction':''),
      'the piece remained at '+pos(a));
  }};
}

function controlTest(x:Prior,f:PanelChoiceFacts,control:string):Test{
  const t=f.source.retestedControl as {control:Control;region:Box;lastTestRef:string;frames:number[]};
  const first=x.publicBefore.frame,intent:Reading={};
  const button=f.source.revealedControl as Control & {observation:string};
  ensure(operation(button.command)===key(x.command)&&x.choice.evidence.includes(button.observation));
  if(f.phase==='retest_transient_control'){
    const c=f.source.controlChange as {box:Box;count:number};
    ensure(t.frames.length&&x.choice.evidence.includes(t.lastTestRef)&&operation(t.control.command)===key(x.command)&&
      c.count===f.changedPixels&&c.count>0&&same(c.box,f.target));
    const where='near '+pos(c.box);
    intent.reason=prose('the last click at '+control+' produced only a temporary change',
      units(c.count,'pixel')+' '+where+' now differ from that test, so try the same control again');
    intent.expectation=prose('watch '+where+' during the animation','compare the final board with the starting board to see whether any change lasts');
  }
  return {intent,check(last,frames,g){
    if(same(first,last)){
      ensure(g.reason==='revealed_control_left_visible_state_unchanged');
      const changes=frames.map(frame=>measureChangedRegions(first,frame).regions[0]);
      const i=changes.findIndex(Boolean),firstPatch=changes[i];
      ensure(firstPatch);
      const [l,t,r,b]=firstPatch.box;
      return prose('in frame '+(i+1)+', '+units(firstPatch.pixels,'connected pixel')+' changed between '+at([l,t])+' and '+at([r,b]),
        'the playing surface and panel both returned to their starting state, so the click at '+control+' had no lasting visible effect');
    }
    const panel=visibleCommandPanel(first);
    ensure(panel&&unchanged(first,last,panel.panel)&&!unchanged(first,last,panel.area));
    const r=measureChangedRegions(first,last).regions[0]!;
    return prose('the final board shows a change on the playing surface',
      'the largest changed area covered '+units(r.pixels,'pixel')+' near '+pos(r.box)+' while the panel stayed the same');
  }};
}

function test(x:Prior,f:PanelChoiceFacts):Test|undefined{
  const first=x.publicBefore.frame;
  ensure(x.choice.criterion==='panel.'+f.phase&&operation(f.command)===key(x.command));
  if(f.phase==='reach_floor_edge'){
    const w=f.source.walk as {target:{box:Box};route:{command:Action;from:Box;to:Box}[]};
    const index=(x.choice as {capturedAt?:{stepIndex:number}}).capturedAt?.stepIndex;
    ensure(index!==undefined&&natural(index)<w.route.length);
    const step=w.route[index]!;
    ensure(f.routeLength===w.route.length&&same(w.target.box,f.target)&&operation(step.command)===key(x.command)&&same(w.route.at(-1)!.to,f.target));
    return {intent:{},check(last,_,g){
      const contact=index===w.route.length-1;
      ensure(g.matched&&g.reason===(contact?'panel_boundary_contact_reached':'panel_walk_step_confirmed')&&
        !unchanged(first,last,step.from)&&!unchanged(first,last,step.to)&&same(crop(first,step.from),crop(last,step.to)));
      const panel=visibleCommandPanel(first),after=visibleCommandPanel(last);
      ensure(panel&&after&&unchanged(first,last,panel.panel));
      return prose('the piece moved from '+pos(step.from)+' to '+pos(step.to),
        contact?'it reached the planned contact, but the panel stayed unchanged':'the panel stayed unchanged on the way to '+pos(w.target.box));
    }};
  }
  if(x.command.id!==6)return;
  const control=at(point([x.command.data!.x!,x.command.data!.y!]));
  if(f.phase==='prepare_selector')return selection(x,f,control);
  if(f.phase==='test_new_terrain_context'||f.phase==='reuse_terrain_change')return ground(x,f,control);
  if(f.phase==='retest_transient_control'||f.phase==='test_new_control')return controlTest(x,f,control);
  if(f.phase==='align_support'){
    const m=f.source.mechanismMove as {motion:{delta:Point;evidence:string;footing:Control};toolFrom:Box;toolTo:Box};
    const [a,b]=[m.toolFrom,m.toolTo],d=m.motion.delta;
    ensure(f.afterDistance!<f.beforeDistance!&&x.choice.evidence.includes(m.motion.evidence)&&operation(m.motion.footing.command)===key(x.command)&&
      a.every((v,i)=>v+(d[i%2]!)===b[i]));
    const movement=describeDisplacement(d);
    return {intent:{reason:prose('from this footing, the control at '+control+' previously moved the tool '+movement,
        'repeating that move would bring it closer to the support at '+pos(f.target!)),
      expectation:prose('look for the tool to move '+movement+' from '+pos(a)+' to '+pos(b))},
      check(last,_,g){
        ensure(g.experimentVerdict==='supported'&&same(crop(first,a),crop(last,b))&&!unchanged(first,last,a));
        return prose('the tool moved '+movement+' from '+pos(a)+' to '+pos(b)+', as predicted');
      }};
  }
  if(f.phase==='compare_marker'&&!f.linked){
    const c=f.source.comparison as {control:Control;marker:Box};
    ensure(same(c.marker,f.target)&&operation(c.control.command)===key(x.command)&&x.choice.evidence.includes(c.control.evidence));
    const origin='the matching marker at '+pos(c.marker);
    return {intent:{reason:prose('the piece is on '+origin,'try the control at '+control+' here to test whether the starting marker determines the landing'),
      expectation:prose('watch for the piece to leave '+origin,'compare its landing with the other marks that share the pattern')},
      check(last,_,g){
        ensure(g.reason==='panel_control_displaced_piece_from_marker'&&g.matched!==false);
        const to=matchAt(first,last,c.marker);
        return prose('the piece left '+origin+' and landed at '+pos(to),'this landing alone cannot establish which feature determined it');
      }};
  }
}

export function panelComparison(x:Sample & {officialCompletion?:boolean}):Reading|undefined{
  if(!x.choice.criterion.startsWith('panel.'))return;
  try{
    const {choice,publicBefore,command,palette}=x;
    const proposal=test({choice,publicBefore,command,palette},choice.facts as unknown as PanelChoiceFacts);
    if(!proposal)return;
    const {frame,frames}=x.publicAfter;
    try{
      if(!x.officialCompletion&&frames.length&&same(frame,frames.at(-1))){
        const result=proposal.check(frame,frames,x.receipt.nativeCheck);
        if(result)return {...proposal.intent,result};
      }
    }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    return proposal.intent;
  }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
}
