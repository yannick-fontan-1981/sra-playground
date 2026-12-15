/** Observe the two effects of a reader independently. The scoped hypothesis
 * belongs to this observer. It never populates the family's changedLink. */
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { pythonEqual as equal } from '../logos-engine/v6-operations.ts';
import type { Fact, Scene, Trial } from './expected-coherence.ts';
import { fieldState, observeLinks, portSignature, type Interface } from './linked-displays.ts';
import { measurementId } from './measure-and-match.ts';
import { repeat, review, type Dialogue, type VoiceAdapter, type VoiceFact, type VoiceRead } from './inner-voice-common.ts';

type Role = { signature:string; before:string; after:string };
type Measurement = Fact & { control:string };
const key = (c:{x:number;y:number}) => [c.x,c.y].join(',');
function side(m:Interface, source:string) {
  const a=m.fields.find(c=>key(c)===source), b=m.fields.find(c=>c!==a);
  if(!a || !b || m.fields.length!==2) return;
  return a.y===b.y ? (a.x<b.x?'left':'right') : (a.y<b.y?'upper':'lower');
}

function pair(scene:Scene|null) {
  if(!scene || scene.requests.length || scene.choices.length ||
    scene.links.length!==2 || scene.sources.length!==2 ||
    !scene.links.every(link=>scene.sources.includes(link.source))) return;
  const controls=new Set(scene.links.map(l=>l.control)), sources=new Set(scene.sources);
  if(controls.size===2 && sources.size===2)
    return {controls,sources,together:scene.links[0]!.source===scene.links[1]!.source};
}

function same(a:Set<string>,b:Set<string>) {
  return a.size===b.size && [...a].every(id=>b.has(id));
}

function roleRef(session:string,{signature,before,after}:Role):VoiceRead {
  return {session,scope:'initial tie in a session',subject:signature,property:'split',version:after,before,after};
}

function repeatQuestion(q:Trial,last:Measurement,source:string):Dialogue|undefined {
  const candidate=q.alternatives.find(a=>a.control===last.control);
  if(!candidate || !q.alternatives.some(a=>a.control===q.control && a.source===q.source && a.gain===1) ||
    !q.alternatives.some(a=>a.control!==q.control && a.source===last.source && a.gain===0) ||
    q.known.some(f=>f.source===q.source)) return;
  const result=repeat({repeated:true,terminal:candidate.source,tried:q.known.map(f=>f.source),
    gain:candidate.gain===1,comparable:true});
  const again=result.verdict==='progress';
  if((!again && result.verdict!=='redundant') || again!==(q.control===last.control)) return;
  return {onRequest:true, question:'Should I click the same reader again?',
    answer:again?'Yes. It now points to the unread '+source+' source.':
      'No. It would measure the same source again. The other reader points to the unread '+source+' source.'};
}

export function createDisplayVoice():VoiceAdapter {
  const roles=new Map<string,VoiceFact>();
  let last:Measurement|undefined, proposed:VoiceFact|undefined;
  return ({session,n,level,ref,index,before:first,proposal:p,plan})=>{
    if(p.kind!==measurementId || index!==0 || p.binding?.observation_ref!==ref ||
       p.binding.level_epoch!==level) return;
    const c=plan.resolutionEvidence?.choice;
    const reason=p.steps?.[index]?.resolutionExplanation as {primaryEvidence?:string[]}|undefined;
    const m=p.layout as Interface, q=p.trial as Trial, command=p.actions[index]?.data;
    if(!m || !q || q.kind!=='measure' || !command || q.control!==[command.x,command.y].join(',') ||
       !c || c.capturedAt.observationRef!==ref || !c.evidence.includes(ref) ||
       !equal(c.facts,p.coherenceForecast) || !equal(c.facts,{...q,prior:c.facts.prior,mask:c.facts.mask,...(p.preference?{preference:p.preference}:{})})) return;
    const scene=observeLinks(first,m), start=pair(scene), source=side(m,q.source);
    const signature=portSignature(first,m,q.control);
    if(!source || !signature || !start || !scene?.links.some(l=>l.control===q.control && l.source===q.source)) return;
    const unique=(rows:NativeRows)=>portSignature(rows,m,q.control)===signature &&
      m.ports.filter(c=>portSignature(rows,m,key(c))===signature).length===1 && !fieldState(rows,m).includes(-1);
    const identified=unique(first), empty=q.known.length===0;
    const cites=(a:string,b:string)=>c.evidence.includes(a) && c.evidence.includes(b) &&
      reason?.primaryEvidence?.includes(b);
    const prior=c.facts.prior as Role|null;
    const origin=prior && roles.get(prior.after);
    const recalled=prior && start.together && empty && identified && origin?.session===session &&
      origin.order<n && origin.subject===signature && prior.signature===signature &&
      prior.before===origin.before && cites(prior.before,prior.after) ? origin : undefined;
    const checking=proposed?.session===session && proposed.subject===signature &&
      proposed.after.startsWith(session+':epoch:'+level+':');
    let before:Dialogue|undefined;
    if(recalled) before={onRequest:true,question:'Why try this shape first when both readers point to one source?',
      answer:'At action '+recalled.order+' it separated the connections. I still need a separate sign that the source gave a reading.'};
    else if(!prior && !p.preference && last?.returned===ref && last.source!==q.source && cites(last.prior,last.returned) &&
      q.known.some(f=>f.source===last!.source && f.value===last!.value && f.prior===last!.prior && f.returned===last!.returned))
      before=repeatQuestion(q,last,source);
    else if(!prior && !p.preference && empty && start.together && q.alternatives.length===2 &&
      q.alternatives.every(a=>a.source===q.source && a.gain===1))
      before={onRequest:true,question:'Does either reader promise more information?',
        answer:'Both point to the same unread source. I have no recalled switch to break this tie.'};
    return {before,use:recalled ? 'The choice compares the reader shapes using the earlier switch.' : undefined,
      read:recalled && prior ? roleRef(session,prior) : undefined, acquire({after:second,outcome,credit}){
      const after=outcome.observationRef, observed=outcome.observationFacts;
      if(!after || after===ref || !after.startsWith(session+':epoch:'+level+':') || credit ||
         outcome.family!==p.kind || observed?.source!==q.source) return;
      const end=pair(observeLinks(second,m));
      const comparable=!!end && same(start.controls,end.controls) && same(start.sources,end.sources);
      const split=comparable ? !end!.together : null;
      const status=observed.status;
      const reading=status==='confirmed' && typeof observed.value==='string' ? true : status==='contradicted'?false:null;
      const {verdicts:v}=review({premises:{identity:identified && unique(second)},goal:'reading',
        boundary:!!recalled || checking,handled:reading===true && split===true,claims:[
          {id:'reading',needs:[],tested:true,witness:reading},
          {id:'split',needs:['identity'],tested:start.together,witness:split},
          {id:'initial',needs:['identity'],tested:start.together && empty,witness:split}]});
      last=reading===true ? {source:q.source,value:observed.value as string,prior:ref,returned:after,control:q.control}:undefined;
      let fact:VoiceFact|undefined, dialogue:Dialogue|undefined;
      if(v.initial==='confirmed') {
        fact={...roleRef(session,{signature,before:ref,after}),order:n,verdict:'confirmed'};
        roles.set(after,fact);
      }
      if(recalled && v.reading==='contradicted' && fact) {
        proposed=fact;
        dialogue={question:'Did the failed reading also rule out the switch?',
          answer:'The readers now point to different sources. The '+source+' source gave no verified reading.',
          revision:'Keep this shape as a possible switch when both readers point to one source and no reading is known.'};
      } else if(checking && v.reading==='contradicted' && v.split==='not-tested') {
        dialogue={question:'Did this click test the switch again?',
          answer:'The readers already pointed to different sources before the click.',
          revision:'Keep the earlier result until the readers point to the same source again.'};
      } else if(checking && v.split==='contradicted' && !empty) {
        dialogue={question:'Does this shape always separate the connections?',
          answer:'No. They stayed together. This time I already had a reading.',
          revision:'Drop the broader claim. Keep the initial tie-break only when no reading is known.'};
      } else if((checking || recalled) && v.initial==='contradicted') {
        proposed=undefined;
        dialogue={question:'Did this reader separate the connections on an initial tie?',
          answer:'No. Both readers still point to one source.', revision:'Withdraw the proposed preference for this shape.'};
      } else if((checking || recalled) && (v.split==='suspended' || v.split==='unknown')) {
        dialogue={suspended:true,question:'Can I verify this switch?',
          answer:'I cannot verify both connections for the same reader.'};
      }
      return {after:dialogue,fact,verdicts:v};
    }};
  };
}
