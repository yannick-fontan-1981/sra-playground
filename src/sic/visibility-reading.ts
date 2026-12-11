// Compare what is visible at the selected sites. Coordinates in a preview
// are doubled centres. Material routes instead record row first.
import { geometricComponents as parts } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows as Rows, NativeBox as Box } from '../logos-engine/v6-native-types.ts';
import { at, ensure, ink, key, name, point, prose, units, type Point } from './intent-language.ts';
import { describeDisplacement, measureComponentTranslations } from './observed-translation.ts';
import { bySignature, type Sample, type Reading } from './return-evidence.ts';

type Example = Sample & {officialCompletion?:boolean};
type Prior = Pick<Sample,'choice'|'command'|'publicBefore'|'palette'>;
type Component = ReturnType<typeof parts>[number];
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const only=<T>(a:T[])=>{ensure(a.length===1);return a[0]!};
const mid=([l,t,r,b]:Box):Point=>[l+r,t+b];
const corner=([l,t]:Box):Point=>[l,t];
const rc=([y,x]:Point|Box):Point=>[x,y];
const offset=([x,y]:Point,[u,v]:Point):Point=>[u-x,v-y];
const cell=([x,y]:Point,s:number):Box=>[x,y,x+s-1,y+s-1];
const within=([l,t,r,b]:Box,[x,y]:Point)=>x>=2*l&&x<=2*r&&y>=2*t&&y<=2*b;
const center=(p:Point)=>{
  const [x,y]=point(p);
  const axis=(k:number,s:string)=>k%2?'between '+s+'s '+Math.ceil(k/2)+' and '+(Math.ceil(k/2)+1):s+' '+(k/2+1);
  if(y%2&&x%2)return 'the centre of rows '+Math.ceil(y/2)+'–'+(Math.ceil(y/2)+1)+', columns '+Math.ceil(x/2)+'–'+(Math.ceil(x/2)+1);
  return y%2===1&&x%2===0?axis(x,'column')+', '+axis(y,'row'):axis(y,'row')+', '+axis(x,'column');
};
function crop(a:Rows,[l,t,r,b]:Box) {
  ensure(l>=0&&t>=0&&l<=r&&t<=b&&a[b]?.[r]!==undefined);
  return a.slice(t,b+1).flatMap(row=>row.slice(l,r+1));
}
function direction([x,y]:Point) {
  ensure(!!x!==!!y);
  return x?(x>0?'Right':'Left'):(y>0?'Down':'Up');
}
const uniform=(a:number[])=>a.length>0&&a.every(c=>c===a[0]);
const align=(a:Component,b:Component)=>a.color===b.color&&same(a.mask,b.mask)&&same(a.bbox,b.bbox);
const complete='the game recorded the level as complete';

type Preview={command:string;from:Point;indicated:Point;peers:Point[];witness:{subjectForm:string;indicatorForm:string;before:string;after:string}};
type Observed={schema:string;status:string;actual:Point|null;from:Point;indicated:Point;peers:number;afterRef:string;beforeRef:string};
async function preview(x:Example){
  const {choice,receipt,publicBefore:{frame:a},publicAfter:{frame:b}}=x;
  const p=choice.facts.preview as Preview, w=p.witness;
  const check=receipt.nativeCheck as typeof receipt.nativeCheck&{observationRef:string;observationFacts:Observed};
  const o=check.observationFacts;
  ensure(!x.officialCompletion&&p.command===key(x.command)&&choice.facts.rule==='subject_reaches_visible_indicator'&&
    check.reason==='measure_prepared_return'&&o.schema==='sic.preview-return.v1'&&o.afterRef===check.observationRef&&
    choice.evidence.includes(o.beforeRef)&&choice.evidence.includes(w.before)&&choice.evidence.includes(w.after)&&
    same(o.from,p.from)&&same(o.indicated,p.indicated)&&o.peers===p.peers.length);
  const [actors,marks,found]=await Promise.all([bySignature(a,w.subjectForm),bySignature(a,w.indicatorForm),bySignature(b,w.subjectForm)]);
  const mark=only(marks.filter(c=>same(mid(c.bbox),p.indicated)));
  const place=center(p.indicated), changed=!same(crop(a,mark.bbox),crop(b,mark.bbox));
  if(o.status==='unobserved'){
    ensure(check.experimentVerdict==='undecided'&&o.actual===null&&o.peers>0&&actors.length===o.peers+1&&found.length>1&&changed);
    const stationary=actors.filter(u=>found.some(v=>align(u,v))).length;
    ensure(stationary>0&&stationary<actors.length);
    return prose('the marker at '+place+' changed',stationary+' of the '+actors.length+' matching shapes kept their positions',
      'the remaining shapes do not identify which piece, if any, reached the marker');
  }
  ensure(o.actual&&found.length===1&&same(mid(found[0]!.bbox),o.actual)&&!o.peers);
  const result=found[0]!, start=only(parts(a).filter(c=>c.color===result.color&&c.area===result.area&&same(mid(c.bbox),p.from)));
  const label='the '+ink(result.color,x.palette)+' shape', end=center(o.actual);
  if(o.status==='contradicted'){
    ensure(check.experimentVerdict==='refuted'&&!changed&&!within(result.bbox,p.indicated)&&!same(o.actual,o.from));
    return prose(label+' ended at '+end,'the marker at '+place+' stayed visible',
      name(p.command)+' did not reproduce the earlier landing');
  }
  ensure(check.experimentVerdict==='supported'&&o.status==='realized'&&changed&&within(result.bbox,p.indicated)&&
    actors.length===1&&align(start,actors[0]!)&&!same(o.actual,o.from));
  const neighbours=parts(a).filter(c=>c.color!==start.color&&same(c.mask,start.mask)&&!same(c.bbox,mark.bbox));
  const after=parts(b);
  const unclear=neighbours.find(c=>!after.some(other=>align(c,other)));
  const [dx,dy]=offset(p.indicated,o.actual);
  const coverage=same(o.actual,p.indicated)?label+' landed squarely on the marker at '+end:
    label+' covered the marker at '+place+(dx===0&&Math.abs(dy)===1?', with its centre half a pixel '+(dy>0?'below':'above')+' it':', with its centre offset');
  return prose(coverage,
    unclear?'the similar '+ink(unclear.color,x.palette)+' outline could no longer be matched at '+center(mid(unclear.bbox)):
      neighbours.length?'the other matching outlines stayed in place':'this confirms the landing on this move');
}

type Terminal={before:string;op:string;from:Point;to:Point;goal:Point;site:Point;distance:number;pitch:Point;
  contactBoxes:{piece:Box;marker:Box};currentMotionWitness:boolean;
  witness:{before:string;after:string;at:Point;destination:Point;offset:Point;support:number}};
function terminal({choice,command,publicBefore:{frame:a},palette}:Prior){
  const f=choice.facts.terminal as Terminal,w=f.witness,box=f.contactBoxes;
  ensure(f.op===key(command)&&choice.facts.rule==='approach_the_visible_contact_that_preceded_official_completion'&&
    f.distance===1&&f.currentMotionWitness&&same(f.goal,f.to)&&same(mid(box.piece),f.from)&&same(mid(box.marker),f.site)&&
    choice.evidence.includes(f.before)&&choice.evidence.includes(w.before)&&choice.evidence.includes(w.after)&&
    w.support>0&&same(offset(w.destination,w.at),w.offset)&&name(f.op)===direction(offset(f.from,f.to)));
  const c=parts(a);
  const actor=only(c.filter(v=>same(v.bbox,box.piece))),marker=only(c.filter(v=>same(v.bbox,box.marker)));
  const target='the '+ink(marker.color,palette)+' mark at '+center(f.site), move=name(f.op);
  const [u,v]=offset(f.from,f.to);
  ensure(f.pitch[0]>0&&f.pitch[1]>0&&(u?Math.abs(u)===f.pitch[0]:Math.abs(v)===f.pitch[1]));
  return {reason:prose('a previous level ended as a piece reached a similar mark',
    'try '+move+' from '+center(f.from)+' to test whether the '+ink(actor.color,palette)+' shape can touch '+target+' on its way past'),
    expectation:prose('look for the shape near '+center(f.to)+' and check whether it touches the mark',
      'check separately whether the level ends')};
}
function contactResult(x:Example){
  const f=x.choice.facts.terminal as Terminal;
  const {frame:b}=x.publicAfter,a=x.publicBefore.frame;
  ensure(!x.officialCompletion&&x.receipt.nativeCheck.reason==='measure_prepared_return'&&f.op===key(x.command)
    &&f.distance===1&&same(mid(f.contactBoxes.marker),f.site)&&same(mid(f.contactBoxes.piece),f.from)
    &&same(crop(a,f.contactBoxes.marker),crop(b,f.contactBoxes.marker)));
  if(same(a,b))return prose('the board looked the same after '+name(f.op),'there was no visible step onto the mark and the level stayed open');
  const changed=a.flatMap((row,y)=>row.flatMap((v,u)=>b[y]?.[u]!==v?[[u,y] as Point]:[]));
  ensure(changed.length===2);
  const [p,q]=changed as [Point,Point];
  const [u,v]=p,[r,s]=q;
  ensure(a[v]![u]===b[s]![r]&&a[s]![r]===b[v]![u]&&changed.some(([x,y])=>within(f.contactBoxes.piece,[2*x,2*y])));
  return prose('only two pixels exchanged colours, at '+at(p)+' and '+at(q),
    'the mark at '+center(f.site)+' stayed visible and the level stayed open');
}

type Pair={kind:string;input:string;previous:Box[];sites:{pieces:Point[];matchingAppearance:boolean}};
function comparePair(x:Example){
  const f=x.choice.facts as Pair;
  ensure(f.kind==='probe'&&f.input===key(x.command)&&f.previous.length===2&&f.sites.matchingAppearance&&
    !x.officialCompletion&&x.receipt.nativeCheck.reason==='compare_both_piece_returns');
  const sites=f.previous.map(([t,l,b,r],i):Box=>{ensure(same(f.sites.pieces[i],[l,t]));return [l,t,r,b]});
  const a=x.publicBefore.frame,b=x.publicAfter.frame,[first,second]=sites as [Box,Box];
  ensure(same(crop(a,first),crop(a,second))&&uniform(crop(a,first))&&same(crop(a,second),crop(b,second)));
  if(!same(crop(a,first),crop(b,first))){
    ensure(!uniform(crop(b,first)));
    return prose('a new pattern covered the first square at '+at(corner(first)),
      'the second square at '+at(corner(second))+' looked unchanged','the first piece can no longer be tracked by its original outline');
  }
  const diff=a.flatMap((row,y)=>row.flatMap((v,u)=>b[y]?.[u]!==v?[[u,y] as Point]:[]));
  const edge=diff.filter(([,y])=>y===a.length-1);
  ensure(edge.length);
  const stayed='both matching squares looked unchanged after '+name(f.input);
  if(diff.length===edge.length)return prose(stayed,'only the bottom edge changed, starting at '+at(edge[0]!),
    'this gives no evidence that either square moved');
  const translation=x.receipt.translation, moving:Box[]=[];
  if(translation){
    const bounds=(v:number[]):Box=>{
      ensure(v.length===4&&v.every(Number.isSafeInteger));
      return [v[0]!,v[1]!,v[2]!,v[3]!];
    };
    const from=bounds(translation.from),to=bounds(translation.to);
    ensure(same(crop(a,from),crop(b,to))&&uniform(crop(a,to))&&uniform(crop(b,from))&&!uniform(crop(a,from)));
    moving.push(from,to);
  }
  const other=diff.filter(([u,y])=>y!==a.length-1&&!moving.some(box=>within(box,[2*u,2*y])));
  const ys=other.map(p=>p[1]),xs=other.map(p=>p[0]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),d=Math.max(...ys),s=r-l+1;
  const top=cell([l,t],s),bottom=cell([l,d-s+1],s);
  ensure(s>1&&d-t+1>=2*s&&(same(crop(a,top),crop(b,bottom))||same(crop(a,top).reverse(),crop(b,bottom)))&&uniform(crop(b,top))&&uniform(crop(a,bottom))&&!uniform(crop(a,top)));
  return prose(stayed,'a different pattern shifted from '+at(corner(top))+' to '+at(corner(bottom)),
    moving.length>0?'another moved '+describeDisplacement(offset(corner(moving[0]!),corner(moving[1]!)))+' from '+at(corner(moving[0]!)):'the movement was outside the pair being tested');
}

type ExitRoute={before:{actor:string};route:{pose:{actor:string;pieces:string[]};command:string;certain:boolean}[];
  goal:string;subjects:string[];index:number};
function routeReason({choice,command,publicBefore:{frame:a}}:Prior){
  const f=choice.facts as ExitRoute,[first,next]=f.route;
  ensure(f.goal==='reach_exit'&&f.index===0&&f.route.length===2&&first?.certain&&next?.certain&&first.command===key(command)&&
    f.subjects.includes(next.pose.actor)&&first.pose.pieces.length>0&&same(first.pose.pieces,next.pose.pieces)&&!first.pose.pieces.includes(first.pose.actor));
  const from=point(f.before.actor), p=point(first.pose.actor), q=point(next.pose.actor);
  const step=offset(from,p),s=Math.abs(step[0])+Math.abs(step[1]);
  ensure(direction(step)===name(first.command)&&direction(offset(p,q))===name(next.command)&&uniform(crop(a,cell(p,s))));
  return prose('the plan assumes the piece starts at '+at(from),
    'from there, '+name(first.command)+' should reach the clear square at '+at(p)+' without an exchange',
    name(next.command)+' would then reach the exit at '+at(q));
}
function separation(x:Example){
  const f=x.choice.facts as {actor:string;target:string;departure:string;command:string};
  const a=x.publicBefore.frame,b=x.publicAfter.frame,p=point(f.actor),q=point(f.target),r=point(f.departure);
  const delta=offset(q,r),s=Math.abs(delta[0])+Math.abs(delta[1]);
  ensure(!x.officialCompletion&&key(x.command)===f.command&&name(f.command)===direction(delta)&&s>1&&
    same(offset(p,q),delta.map(n=>n*2))&&same(crop(a,cell(r,s)),crop(b,cell(r,s))));
  const origin=crop(a,cell(p,s)),object=crop(a,cell(q,s));
  ensure(!uniform(origin)&&!uniform(object)&&!same(origin,object)&&same(object,crop(b,cell(p,s)))&&same(origin.reverse(),crop(b,cell(q,s))));
  return prose('the piece appeared turned around at '+at(q)+' and the matching object took its old place at '+at(p),
    'the planned starting square at '+at(r)+' was still clear, so this did not test whether the object would follow');
}
// Use the retained start of a two-leg route, never the first command
// as the name of the step which is actually being executed.
function walk({choice,command,publicBefore:{frame:a}}:Prior){
  const f=choice.facts as {actor:string;target:string;active:{cell:string;goal:boolean};command:string;runner:unknown};
  ensure(f.active.goal&&f.active.cell===f.target&&f.runner===null);
  const p=point(f.actor),r=point(f.target),[dx,dy]=offset(p,r),s=Math.abs(dx);
  ensure(s>1&&Math.abs(dy)===s);
  const q:Point=name(f.command)===direction([dx,0])?[r[0],p[1]]:[p[0],r[1]];
  const first=name(f.command),second=direction(offset(q,r)), move=name(key(command));
  ensure(first===direction(offset(p,q))&&(move===first||move===second)&&!uniform(crop(a,cell(r,s))));
  const start=move===first?p:q,to=move===first?q:r;
  const before=crop(a,cell(start,s));
  ensure(!uniform(before));
  if(move===first)ensure(uniform(crop(a,cell(q,s))));
  const reading=move===first?{
    reason:prose('the piece is now at '+at(p),first+' should reach the open square at '+at(q)+' on the measured route to the mark at '+at(r)),
    expectation:prose('check that the piece reaches the open square and the mark stays one step away in the '+second+' direction')
  }:{
    reason:prose('the piece is now at '+at(q),second+' is the remaining step to the mark at '+at(r)),
    expectation:prose('look for the piece on the mark before the board changes','check whether the level ends')
  };
  return {reading,observe(x:Example){
    const frame=x.publicAfter.frames[0]!, check=x.receipt.nativeCheck;
    const dest=crop(frame,cell(to,s)), center=Math.floor(s*s/2),body=before[center]!;
    const sameBody=(tile:number[])=>tile[center]===body&&tile.filter(c=>c===body).length===before.filter(c=>c===body).length;
    ensure(check.matched&&sameBody(dest)&&!sameBody(crop(frame,cell(start,s)))&&!sameBody(crop(a,cell(to,s))));
    if(move===first){
      ensure(!x.officialCompletion&&check.reason==='walk_confirmed'&&same(frame,x.publicAfter.frame)&&same(crop(frame,cell(r,s)),crop(a,cell(r,s))));
      return prose('the piece reached '+at(to),'the mark stayed in place, so the planned '+second+' step still fits');
    }
    ensure(x.officialCompletion&&check.reason==='official_boundary'&&x.publicAfter.frames.length>1);
    return prose('the first frame showed the piece over the mark at '+at(to),complete);
  }};
}

type Edge={input:string;from:string;to:string};
type Guard={position:Point;histogram:[number,number][]};
type Scene={patrols:{position:Point}[];pursuer:Point;patrolBody:number;pursuerBody:number};
type Material={mechanism:string;command:string|null;current:{bbox:Box;histogram:[number,number][];size:number};
  projected:Box;controls:Record<string,Point>;clearLanding:boolean;ordinary:boolean;measuredEdges:Edge[];
  guardState?:{input:string;to:Point;guard?:Guard;current?:Scene;expected?:Scene}};
function material({choice,command,publicBefore:{frame:a},palette}:Prior){
  const f=choice.facts as Material,k=key(command),state=f.guardState;
  const p=rc(f.current.bbox),q=rc(f.projected),s=f.current.size,delta=offset(p,q);
  const checkTile=(tile:number[],h:[number,number][])=>h.length>1&&h.reduce((n,[,m])=>n+m,0)===s*s&&
    h.every(([v,m])=>tile.filter(t=>t===v).length===m);
  const fit=(r:Rows,pos:Point)=>checkTile(crop(r,cell(pos,s)),f.current.histogram);
  ensure(f.clearLanding&&s>1&&name(k)===direction(delta)&&same(f.controls[k],rc(delta))&&fit(a,p)&&!fit(a,q));
  if(f.mechanism==='guarded'){
    const last=f.measuredEdges.at(-1);
    ensure(f.command===k&&last&&same(point(last.to),rc(p))&&uniform(crop(a,cell(q,s)))&&
      f.measuredEdges.some(e=>e.input===k&&same(offset(point(e.from),point(e.to)),rc(delta))));
    return {reason:prose(name(last.input)+' brought the piece to '+at(p),
      'use '+name(k)+' again because the measured step of '+units(Math.abs(delta[0])+Math.abs(delta[1]),'pixel')+' leads to '+(f.ordinary?'clear floor':'a clear '+ink(crop(a,cell(q,s))[0]!,palette)+' tile')+' at '+at(q))};
  }
  ensure(state&&state.input===k&&same(rc(state.to),q));
  return {observe(x:Example){
    const {frame:b,frames}=x.publicAfter,check=x.receipt.nativeCheck;
    const arrival=frames.findIndex(r=>fit(r,q)&&!fit(r,p));
    ensure(!x.officialCompletion&&check.matched&&arrival>=0&&fit(b,q)&&!fit(b,p));
    const reached='the piece reached '+at(q)+' in frame '+(arrival+1);
    if(f.mechanism==='encounter_measure'){
      const {current:c,expected:e}=state;
      ensure(c&&e&&check.reason==='combined_encounter_forecast_confirmed'&&c.patrols.length>1&&e.patrols.length===c.patrols.length&&same(c.pursuer,e.pursuer));
      const has=(r:Rows,u:Point,v:number)=>crop(r,cell(rc(u),s)).filter(n=>n===v).length===s*s-1;
      const patrol=(r:Rows,h:Scene)=>h.patrols.every(t=>has(r,t.position,c.patrolBody));
      const departure=frames.findIndex(r=>!patrol(r,c));
      const arrived=frames.findIndex(r=>patrol(r,e));
      ensure(patrol(a,c)&&departure>arrival&&arrived>=departure&&patrol(b,e)&&frames.every(r=>has(r,c.pursuer,c.pursuerBody)));
      return prose(reached,'the patrols first shifted in frame '+(departure+1)+' and all '+e.patrols.length+' occupied their predicted squares in frame '+(arrived+1),
        'the pursuer stayed at '+at(rc(c.pursuer)));
    }
    ensure(state.guard&&['watch','diversion_awake'].includes(f.mechanism));
    const g=rc(state.guard.position),before=crop(a,cell(g,s)),after=crop(b,cell(g,s));
    const [body,count]=[...state.guard.histogram].sort((a,b)=>b[1]-a[1])[0]!;
    ensure(checkTile(before,state.guard.histogram)&&count===s*s-1&&before.every((v,i)=>(v===body)===(after[i]===body)));
    const who=f.mechanism==='watch'?'the guard':'the pursuer',changed=!same(before,after);
    ensure(check.reason===(f.mechanism==='diversion_awake'?'pursuit_diversion_confirmed':changed?'guard_marker_changed_in_place':'guard_remained_in_place'));
    return prose(reached,who+' stayed at '+at(g)+(changed?', but its small mark changed colour':' with the same marking'),
      f.mechanism==='diversion_awake'?'a later move is still needed to test whether it will follow':'the guard did not end up one square ahead');
  }};
}

// The round indicator can change well after the piece has crossed a
// square. Do not use the frame that starts the new level as evidence.
function round(x:Example){
  const f=x.choice.facts as {actor:Point;to:Point;input:string;open:string[];turns:number;rivals:Point[]};
  const a=x.publicBefore.frame,frames=x.publicAfter.frames.slice(0,-1),check=x.receipt.nativeCheck;
  const delta=offset(f.actor,f.to);
  ensure(x.officialCompletion&&check.reason==='official_boundary'&&check.matched&&f.input===key(x.command)&&
    direction(delta)===name(f.input)&&Math.abs(delta[0])+Math.abs(delta[1])===1&&f.turns===1&&f.open.includes(f.to.join(',')));
  const actor=only(parts(a).flatMap(c=>{
    const [l,t,r,b]=c.bbox,s=r-l+1;
    if(s<3||b-t+1!==s||c.area!==4*(s-1)||!c.mask.every(([u,v])=>!u||!v||u===s-1||v===s-1))return [];
    const origin=[l-s*f.actor[0],t-s*f.actor[1]] as Point;
    const box=([u,v]:Point)=>cell([origin[0]+s*u,origin[1]+s*v],s);
    const valid=([u,v]:Point)=>u>=0&&v>=0&&u+s<=a[0]!.length&&v+s<=a.length;
    const floor=box(f.to);
    if(!valid(corner(floor))||!uniform(crop(a,floor)))return [];
    const vacant=(p:Point)=>valid(corner(box(p)))&&same(crop(a,box(p)),crop(a,floor));
    if(!f.open.every(k=>vacant(point(k)))||!f.rivals.every(p=>valid(corner(box(p)))&&!vacant(p)))return [];
    return [{s,l,t,pattern:crop(a,c.bbox),floor}];
  }));
  const {s,l,t,pattern,floor}=actor;
  ensure(frames.length>s&&frames.slice(0,s).every((r,i)=>same(crop(r,cell([l+delta[0]*(i+1),t+delta[1]*(i+1)],s)),pattern)));
  const marker=only(a.flatMap((row,y)=>{
    if(y<=floor[3])return [];
    const events=frames.flatMap((r,i)=>{
      const cols=row.flatMap((v,u)=>r[y]?.[u]!==v?[u]:[]);
      if(cols.length!==1)return [];
      const u=cols[0]!,v=r[y]![u]!,step=u-row.lastIndexOf(v,u-1);
      if(step<2||row[u-step]!==v||row[u-2*step]!==v||row[u-3*step]!==v||row[u+step]===v||row[u+step]===row[u])return [];
      return [{u,y,i}];
    });
    return events.slice(0,1);
  }));
  ensure(marker.i>=s);
  const present=same(crop(frames[marker.i]!,floor),pattern);
  return prose('the piece reached '+at(f.to)+' in frame '+s,
    'in frame '+(marker.i+1)+', the last mark at '+at([marker.u,marker.y])+' matched the completed marks'+(present?' with the piece visible on that square':''),
    complete);
}

function openings(x:Example){
  const f=x.choice.facts as {strategy:string;openings:Box[];slots:number;command:string};
  const a=x.publicBefore.frame,d=x.publicAfter.frame,frames=x.publicAfter.frames.slice(0,-1);
  ensure(f.strategy==='compare_access_to_slot'&&f.slots===f.openings.length&&f.command===key(x.command)&&
    x.receipt.nativeCheck.reason===(x.officialCompletion?'official_boundary':'observe_slide_and_stop'));
  for(const slot of f.openings){
    const [l,t,r,b]=slot,s=r-l+1;
    if(!uniform(crop(a,slot))||s!==b-t+1||s<2)continue;
    for(const sign of [-1,1]){
      const start=l-sign*s,end=l+sign*s;
      if(Math.min(start,end)<0||Math.max(start,end)+s>a[0]!.length)continue;
      const atX=(u:number)=>cell([u,t],s);
      const i=frames.findIndex(r=>uniform(crop(r,slot))&&!same(crop(r,slot),crop(a,slot)));
      if(i<s-1)continue;
      const tile=crop(frames[i]!,slot);
      if(!frames.slice(i-s+1,i+1).every((r,j)=>same(crop(r,atX(start+sign*(j+1))),tile)))continue;
      const passes=frames.length>i+s&&frames.slice(i+1,i+s+1).every((r,j)=>same(crop(r,atX(l+sign*(j+1))),tile))
        &&!same(crop(frames[i+s]!,slot),tile);
      const color=ink(tile[0]!,x.palette);
      const prefix=(/^[aeiou]/i.test(color)?'an ':'a ')+color+' square filled the opening at '+center(mid(slot))+' in frame '+(i+1);
      if(passes)return prose(prefix,'by frame '+(i+s+1)+' it had passed through to the '+(sign>0?'right':'left'),
        x.officialCompletion?complete:'the level stayed open, so passing through was not enough here');
      if(same(crop(frames.at(-1)!,slot),tile)&&(x.officialCompletion||same(crop(d,slot),tile)))
        return prose(prefix,x.officialCompletion?'that colour filled the opening again just before the board changed':'that colour still filled the opening at the end of the move',x.officialCompletion?'the game recorded completion, but the role of that opening is still uncertain':'the level stayed open');
    }
  }
  ensure(!x.officialCompletion);
  const shifts=measureComponentTranslations(a,d,c=>c.area>1);
  const first=shifts[0]!,other=shifts.find(v=>!same(v.displacement,first.displacement)&&v.from.color!==first.from.color);
  ensure(first&&other);
  const changed=only(f.openings.filter(slot=>!same(crop(a,slot),crop(d,slot))));
  return prose('the opening at '+center(mid(changed))+' changed colour',
    'the '+ink(first.from.color,x.palette)+' shape shifted '+describeDisplacement(first.displacement)+' while the '+ink(other.from.color,x.palette)+' shape shifted '+describeDisplacement(other.displacement),
    'these shifts do not identify which shape responded directly');
}
function edgeContact(x:Example){
  const f=x.choice.facts as {source:Box;peer:Box;projected:Point};
  const check=x.receipt.nativeCheck,frames=x.publicAfter.frames,a=x.publicBefore.frame;
  ensure(!x.officialCompletion&&check.matched===false&&check.reason==='projected_trajectory_did_not_complete_contact'&&
    x.command.id===6&&same(f.projected,[x.command.data?.x,x.command.data?.y])&&frames.length>2);
  const peer=only(parts(a).filter(c=>same(c.bbox,f.peer)));
  const end=frames.at(-2)!,last=frames.at(-1)!;
  ensure(same(crop(last,f.peer),crop(a,f.peer))&&same(crop(a,f.source),crop(end,f.source)));
  const visible=only(parts(end).filter(c=>c.color!==peer.color&&c.bbox[2]===a[0]!.length-1&&c.area>1&&
    peer.mask.some(([u,v])=>end[f.peer[1]+v]![f.peer[0]+u]===c.color&&c.mask.some(([dx,dy])=>dx+c.bbox[0]===u+f.peer[0]&&dy+c.bbox[1]===v+f.peer[1]))));
  return prose('in frame '+(frames.length-1)+', the '+ink(visible.color,x.palette)+' shape at the right edge covered part of the target at '+center(mid(f.peer)),
    'the target looked intact again in the final frame','the overlap did not confirm the predicted contact');
}
function discontinuity(x:Example){
  const f=x.choice.facts as {target:{box:Box;shape:{color:number;area:number}};peer:{box:Box}};
  const {command,publicBefore:{frame:a},publicAfter:{frames}}=x;
  ensure(command.id===6&&x.officialCompletion&&x.receipt.nativeCheck.reason==='official_boundary'&&frames.length>=4);
  const p=point([command.data!.x!,command.data!.y!]),c=only(parts(a).filter(c=>same(c.bbox,f.target.box)));
  ensure(c.area===f.target.shape.area&&c.color===f.target.shape.color&&within(c.bbox,[p[0]*2,p[1]*2])&&
    !same(crop(a,c.bbox),crop(frames[0]!,c.bbox)));
  const before=parts(a),flight=frames.slice(0,-1).map(r=>parts(r).filter(q=>q.area>1&&!before.some(v=>align(q,v))));
  for(let i=1;i+1<flight.length;i++){
    const prev=flight[i-1]!,now=flight[i]!,next=flight[i+1]!;
    for(const q of now){
      const [l,t,r,b]=q.bbox;
      const overlap=(v:Component)=>v.bbox[0]<=r&&v.bbox[2]>=l&&v.bbox[1]<=b&&v.bbox[3]>=t;
      if(c.color===q.color||l>p[0]||r<p[0]||t>c.bbox[3]||b<c.bbox[1]||!prev.some(v=>v.color===q.color&&overlap(v)))continue;
      const similar=next.filter(v=>v.color===q.color&&v.area===q.area);
      if(similar.length!==1||next.some(v=>v.color===q.color&&overlap(v)))continue;
      const other=similar[0]!;
      if(overlap(other))continue;
      return prose('the clicked shape changed in the first frame',
        'the '+ink(q.color,x.palette)+' shape near the click in frame '+(i+1)+' had a lookalike at '+at(corner(other.bbox))+' in frame '+(i+2),
        'the gap makes it unclear whether this was the same shape',complete);
    }
  }
  return undefined;
}

function plan(p:Prior):{reading?:Reading;reason?:string;observe?:(x:Example)=>string|undefined}{
  switch(p.choice.criterion){
  case 'prepared.test_terminal_contact':return {reading:terminal(p),observe:contactResult};
  case 'travel.reach_mark_before_contact':return walk(p);
  case 'exchange.preserve_pieces_on_clear_route':return {reason:routeReason(p)};
  case 'material-route.connected-floor-and-timed-clearance.v1':return material(p);
  default:return {};
  }
}
function guard(error:unknown){if(!(error instanceof RangeError||error instanceof TypeError))throw error}
export function createVisibilityReading(){
  return async (x:Example):Promise<Reading>=>{
    const {choice,command,publicBefore,palette}=x;
    const reading:Reading={};
    try{
      const test=plan({choice,command,publicBefore,palette});
      Object.assign(reading,test.reading??(test.reason?{reason:test.reason}:{}));
      if(!x.publicAfter.frames.length||!same(x.publicAfter.frames.at(-1),x.publicAfter.frame))return reading;
      let result=test.observe?.(x);
      switch(choice.criterion){
      case 'prepared.recheck_witnessed_preview':result=await preview(x);break;
      case 'coupled_clarity.measure_direction':result=comparePair(x);break;
      case 'travel.approach_separation':result=separation(x);break;
      case 'survival.only_open_adjacent_cell':
      case 'survival.lower_immediate_exposure':result=round(x);break;
      case 'cavity-access.measured-stop-or-contrasting-control.v1':result=openings(x);break;
      case 'animation_contact.test_regulated_contact':result=edgeContact(x);break;
      case 'input.encounter_order.input_order':result=discontinuity(x);break;
      }
      if(result)reading.result=result;
    }catch(e){guard(e)}
    return reading;
  };
}
