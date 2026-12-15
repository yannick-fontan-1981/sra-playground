/** Only reads the evidence already selected by the family. This presentation
 * never assigns a source or changes a command, a score or a verdict. */
import {action, noun, site, sentences, renderSentence} from './reasoning-english.ts';
import type {Result} from './inner-voice-port-evidence.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { Trial, Fact } from './expected-coherence.ts';
import { observeLinks, reading, fieldState, type Interface } from './linked-displays.ts';

type Cell=Interface['fields'][number];
const key=(c:Cell)=>[c.x,c.y].join(',');
const title=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const at=(id:string)=>{ const [x,y]=id.split(',').map(Number); return 'row '+(y!+1)+', column '+(x!+1); };

function name(bank:Cell[],id:string,role:string) {
  const ix=bank.findIndex(c=>key(c)===id);
  if(ix<0 || bank.length!==2) return role+' at '+at(id);
  const a=bank[ix]!, b=bank[1-ix]!;
  const side=a.y===b.y?(a.x<b.x?'left':'right'):(a.y<b.y?'upper':'lower');
  return side+' '+role;
}

// The word is a visual aid only. Matching uses the entire observed sample.
// Keep an unnamed motif when a geometric description would be misleading.
export function describeSample(value:string,background:number):string {
  const rows=value.split('/').map(row=>row.split(',').map(v=>Number(v)!==background));
  const n=rows.length, c=(n-1)/2;
  if(n<3 || n%2===0 || rows.some(r=>r.length!==n)) return 'symbol';
  const fits=(rule:(dx:number,dy:number)=>boolean)=>rows.every((row,y)=>
    row.every((pixel,x)=>pixel===rule(Math.abs(x-c),Math.abs(y-c))));
  if(fits((x,y)=>x+y<=c)) return 'diamond';
  for(let w=0; w<c; w++) {
    if(fits((x,y)=>x<=w || y<=w)) return 'cross';
    if(fits((x,y)=>x>w && y>w)) return 'four blocks';
  }
  if(!rows[c]![c] && rows[0]![c] && rows[n-1]![c] && rows[c]![0] && rows[c]![n-1] &&
      fits((x,y)=>rows[c+y]![c+x]!)) {
    const queue=[[c,c]], seen=new Set<number>();
    for(const point of queue) {
      const x=point[0]!,y=point[1]!,k=y*n+x;
      if(rows[y]![x] || seen.has(k)) continue;
      if(!x || !y || x===n-1 || y===n-1) return 'symbol';
      seen.add(k);
      queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
    }
    return 'ring';
  }
  return 'symbol';
}

// The link marks and the measurement occupy opposite edges of a field.
// A new connection can be visible even when the field supplied no reading.
function stateEdge(m:Interface) {
  return m.fields[0]?.vertical?(m.direction<0?'left':'right'):(m.direction<0?'top':'bottom');
}

function focus(label:string,b:Cell) {
  return {label,box:[b.x-b.w-1,b.y-b.h-1,b.x+b.w+1,b.y+b.h+1]};
}

function explainContrast(against:Result,selected:string) {
  const position=(id:string)=>{
    const [x,y]=id.split(',').map(Number);
    return site(x!+1,y!+1,'pixel');
  };
  const control=(id:string)=>noun('control',{location:position(id)});
  const target=noun('source',{location:position(against.site)});
  const subject=control(against.input);
  const reason=against.property==='reading'?
    action('measure',{subject,object:target,tense:'past',negative:true}):
    action('change',{subject,object:noun('connection',{plural:true,of:target}),tense:'past',negative:true});
  return renderSentence(sentences(reason,action('test',{object:control(selected)})));
}

export function explainSelection(m:Interface,q:Trial,prior:{after:string}|null|undefined,
    excluded:readonly string[],last?:string,against?:Result) {
  const reply=q.kind==='reply',bank=reply?m.buttons:m.ports;
  const source=name(m.fields,q.source,'source');
  const control=name(bank,q.control,reply?'answer':'reader');
  const fact=q.known.find(f=>f.source===q.source);
  const peer=q.known.find(f=>f.source!==q.source);
  const same=!!fact && peer?.value===fact.value;
  const symbol=(f:Fact)=>describeSample(f.value,m.background);
  const remembered=peer?'The '+name(m.fields,peer.source,'source')+' already gave the '+symbol(peer)+'. ':'';
  const alternative=q.alternatives.find(a=>a.control!==q.control);
  const target=m.fields.find(b=>key(b)===q.source)!;
  const button=bank.find(b=>key(b)===q.control)!;
  const refused=excluded.find(id=>id!==q.control && bank.some(b=>key(b)===id));
  let why:string, expected:string;
  if(reply && fact) {
    why='The border highlights the '+source+'. '+
      (same?'Both sources gave the '+symbol(fact)+'. The highlight tells us which source to answer for. ':
        'Its recorded reading is the '+symbol(fact)+'. ')+
      'Only the '+control+' matches that reading.';
    expected='If the highlighted border identifies the request, choosing the '+symbol(fact)+
      ' should move the highlight to another source or complete the level.';
  } else if(q.kind==='reconfigure') {
    why='The '+source+' is already measured. Try the '+control+' to see if it can change the connections.';
    expected='Check whether a reader gains access to a previously unreachable source.';
  } else {
    const mark='The '+control+' now points to the unread '+source+'.';
    if(refused) {
      why=remembered+'The '+name(bank,refused,'reader')+' has already been tried with these connections. '+
        'Try the '+control+' for the '+source+'.';
    } else if(prior) {
      why='Both readers point to the '+source+'. The shape of the '+control+
        ' matches a reader that previously separated their connections. Try it first.';
    } else if(alternative?.source===q.source) {
      why=remembered+'Both readers point to the unread '+source+'. They appear equally informative. Try the '+control+' first.';
    } else if(alternative && alternative.gain===1) {
      why='Each reader points to a different unread source. Either could add one reading. Start with the '+control+'.';
    } else {
      why=remembered+mark+(alternative?' The other reader would revisit a known source.':'');
    }
    expected='Watch the '+source+' at '+at(q.source)+'. Its '+stateEdge(m)+' edge should change while the display shows a symbol. '+
      (prior?'Check whether the readers then point to different sources.':'A symbol alone cannot confirm which source it came from.');
  }
  if(against)why=explainContrast(against,q.control);
  return {why,expected,primaryEvidence:[...(against?[against.after]:[]),...(fact?[fact.returned]:peer?[peer.returned]:[]),...(prior?[prior.after]:[])],
    boardFocus:[focus(title(source),target),focus(title(control),button),...(!reply?[focus('Display',m.display)]:[])],
    retainDecisionBoard:true,
    ...(against?{revision:{observationRef:against.after,explanation:why}}:refused && last?{revision:{observationRef:last,explanation:why}}:{})};
}

export function explainReturn(m:Interface,q:Trial,status:string,first:NativeRows,second:NativeRows) {
  const source=name(m.fields,q.source,'source'), reader=name(m.ports,q.control,'reader');
  if(status==='credit') return 'The game credited the level after the answer for the '+source+'.';
  if(status==='unreadable') return 'The return was ambiguous. It provides no new confirmed reading.';
  if(status==='conflict') return 'The new reading conflicts with the one saved for the '+source+'. Set that reading aside.';
  const next=observeLinks(second,m);
  if(status==='next_request' && next?.requests.length===1) {
    const id=next.requests[0]!;
    const other=q.known.find(f=>f.source===id);
    const same=other && q.known.some(f=>f.source===q.source && f.value===other.value);
    return 'The highlight moved from the '+source+' to the '+name(m.fields,id,'source')+'. '+
      (same?'The new request has the same recorded symbol.':'Use the reading saved for that source next.');
  }
  if(q.kind==='reply') return 'The request did not advance and the level was not credited. Reconsider the match.';
  if(q.kind==='reconfigure') return status==='access'?'A previously unreachable source is now connected.':
    'No new source became accessible through this reader.';
  const value=reading(second,m);
  const links=next?.links.filter(l=>l.control===q.control);
  const rerouted=links?.length===1 && links[0]!.source!==q.source;
  const route=rerouted?' The '+reader+' now points to the '+name(m.fields,links![0]!.source,'source')+'.':'';
  const edge='The '+stateEdge(m)+' edge of the '+source;
  if(status==='confirmed' && value) {
    const identical=q.known.some(f=>f.source!==q.source && f.value===value);
    const opening=next?.requests.length===1?' The answers opened with the '+name(m.fields,next.requests[0]!,'source')+' highlighted.':'';
    const other=next?.links.find(l=>l.control!==q.control);
    const split=!rerouted && other && other.source!==q.source && next?.links.length===2?
      ' The other reader points to the '+name(m.fields,other.source,'source')+'.':'';
    return edge+' changed. Its reading is the '+describeSample(value,m.background)+'.'+
      (identical?' The two sources have separate readings of the same symbol.':'')+(opening || route || split);
  }
  const ix=m.fields.findIndex(f=>key(f)===q.source);
  const stable=fieldState(first,m)[ix]===fieldState(second,m)[ix];
  const held=q.known.find(f=>f.source!==q.source);
  const before=observeLinks(first,m);
  const single=before?.links.length===2 && new Set(before.links.map(l=>l.source)).size===1;
  const separated=single && next?.links.length===2 && next.links[0]!.control!==next.links[1]!.control &&
    next.links[0]!.source!==next.links[1]!.source;
  const update=separated?' The readers now point to different sources.':route;
  return (stable?edge+' did not change.':'The change did not confirm the '+source+'.')+
    (value?' The displayed symbol cannot be attributed to it.':' No reading was confirmed.')+
    (held?' Keep the '+describeSample(held.value,m.background)+' already confirmed for the '+name(m.fields,held.source,'source')+'.':'')+update;
}
