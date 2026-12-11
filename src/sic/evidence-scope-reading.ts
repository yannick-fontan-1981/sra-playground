// A repeated count is only a count. Compare the changed pixels independently
// before describing a repeated spatial pattern, and keep its causal scope open.
import {at,ensure,ink,key,list,name,natural,prose,units,type Point} from './intent-language.ts';
import {createPlanEvidenceReading} from './plan-evidence-reading.ts';
import {createImpactReading} from './impact-reading.ts';
import {createChoiceEvidenceReading} from './choice-evidence-reading.ts';
import type {Reading,Sample} from './return-evidence.ts';

type Row=Sample & {sequence:number;publicAfter:{level:number};officialCompletion:boolean};
type Box=readonly [number,number,number,number];
type Trial={target:{box:Box;shape:{area:number;color:number}}};
type Exposure={kind:string;origin:Point;target:Point;routeLength:number;samples:number;period:number|null;
  failedSites:Point[];exposedSites:string[];compared:{lit:number;toward:number;length:number;nearFailure:boolean}[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const settled=(x:Row)=>!!x.publicAfter?.frames?.length&&
  same(x.publicAfter.frames.at(-1),x.publicAfter.frame)&&x.publicBefore.level===x.publicAfter.level&&!x.officialCompletion;
const continuous=(a:Row,b:Row)=>a.sequence+1===b.sequence&&
  a.publicBefore.level===b.publicBefore.level&&a.publicAfter.level===b.publicBefore.level&&
  same(a.publicAfter.frame,b.publicBefore.frame)&&same(a.publicAfter.availableActionIds,b.publicBefore.availableActionIds)&&
  same(a.palette,b.palette);

function changes(x:Row){
  const {target:{box:[l,t,r,b],shape}}=x.choice.facts as unknown as Trial;
  [l,t,r,b].forEach(natural);ensure(l<=r&&t<=b&&x.publicBefore.frame[b]?.[r]!==undefined);
  const pattern:number[][]=[],counts=new Map<string,number>();let outside=0;
  x.publicBefore.frame.forEach((row,y)=>{
    ensure(row.length===x.publicAfter.frame[y]?.length);
    row.forEach((from,u)=>{
      const to=x.publicAfter.frame[y]![u]!;
      if(from===to)return;
      if(u<l||u>r||y<t||y>b){outside++;return;}
      pattern.push([u-l,y-t,from,to]);
      const k=ink(from,x.palette)+' to '+ink(to,x.palette);counts.set(k,(counts.get(k)??0)+1);
    });
  });
  ensure(pattern.length>1&&outside>1);
  return {shape,size:[r-l,b-t],pattern,outside,counts:[...counts].sort(([a],[b])=>a.localeCompare(b))};
}

function repeatedPattern(x:Row,prior:Row):Reading{
  const a=changes(prior),b=changes(x);
  ensure(same(a.shape,b.shape)&&same(a.size,b.size)&&same(a.pattern,b.pattern));
  const click=(r:Row):Point=>[natural(r.command.data!.x!),natural(r.command.data!.y!)];
  ensure(!same(click(prior),click(x)));
  const detail=b.counts.map(([pair,n])=>n+' from '+pair).join(' and ');
  return {result:prose('the clicked pixel at '+at(click(x))+' ended as it began, '+ink(b.shape.color,x.palette),
    'inside the box, the changed positions and colors repeat the pattern around '+at(click(prior))+' ('+detail+')',
    'outside the box, '+units(b.outside,'pixel')+' changed, '+(a.outside===b.outside?'as before':'versus '+a.outside+' before'),
    'the same '+units(x.publicAfter.availableActionIds.length,'command')+' remained available',
    'this repeated pattern alone does not establish that the click controls these changes')};
}

// Restart the phase measurement after the failed wait while retaining the
// independently recorded exposure sites used to choose another observation post.
function restart(x:Row,prior:Row):Reading{
  const a=prior.choice.facts as unknown as Exposure,b=x.choice.facts as unknown as Exposure;
  ensure(a.kind==='sample'&&b.kind==='refuge'&&!a.period&&!b.period&&!b.samples&&a.samples>0);
  ensure(a.exposedSites.length>0&&new Set(a.exposedSites).size===a.exposedSites.length&&
    new Set(b.exposedSites).size===b.exposedSites.length&&a.exposedSites.every(p=>b.exposedSites.includes(p)));
  ensure(a.failedSites.every(p=>b.failedSites.some(q=>same(p,q)))&&
    b.failedSites.some(p=>same(p,a.origin))&&!b.exposedSites.includes(b.target.join(',')));
  const longer=b.compared.map(c=>c.length).filter(n=>n>b.routeLength).sort((u,v)=>u-v);
  ensure(longer.length&&b.compared.filter(c=>c.length===b.routeLength).length===1);
  return {reason:prose('the wait at '+at(a.origin)+' interrupted the '+a.samples+'-observation count before any repeat was confirmed',
    'keep the recorded exposure sites, but restart the count at a different stop',
    'from '+at(b.origin)+', click '+at(b.target)+' to resume watching the patrols',
    'its '+b.routeLength+'-step route is the shortest of '+b.compared.length+' unlit options ('+longer[0]+' steps for the next), and no exposure was recorded at that stop')};
}

export function createEvidenceScopeReading(){
  const plan=createPlanEvidenceReading(),impact=createImpactReading(),choice=createChoiceEvidenceReading();
  let last:Row|undefined,gaps:{level:number;boxes:unknown;seen:Set<string>}|undefined;
  return (x:Row):Reading=>{
    const prior=last;last=undefined;
    const p=plan(x),i=impact(x),c=choice(x);
    if(!x.choice?.evidence?.length||!x.publicBefore.availableActionIds.includes(x.command.id)){gaps=undefined;return {};}
    if(settled(x))last=x;
    try{
      const k=x.choice.criterion,joined=prior&&continuous(prior,x)?prior:undefined;
      if(k.startsWith('input.encounter_order.')&&p.result&&joined&&settled(x)&&
        joined.choice.criterion.startsWith('input.encounter_order.'))return repeatedPattern(x,joined);
      if(k==='lit-route.exposure-ranking-and-measured-phase.v1'&&i.reason&&joined&&
        (x.choice.facts as unknown as Exposure).kind==='refuge')return restart(x,joined);
      if(k==='cavity-access.measured-stop-or-contrasting-control.v1'&&c.expectation){
        const f=x.choice.facts as {openings:Box[]};
        if(!joined||!gaps||gaps.level!==x.publicBefore.level||!same(gaps.boxes,f.openings))
          gaps={level:x.publicBefore.level,boxes:f.openings,seen:new Set()};
        const action=key(x.command),repeat=gaps.seen.has(action);gaps.seen.add(action);
        if(!repeat||gaps.seen.size<4)return {};
        const columns=[...new Set(f.openings.map(([l,,r])=>natural((l+r)/2)+1))].sort((a,b)=>a-b);
        return {expectation:prose('watch the gaps in columns '+list(columns.map(String))+' during '+name(action),
          'check whether a shape passes through, stops inside or stays outside')};
      }
      gaps=undefined;
    }catch(error){if(!(error instanceof RangeError||error instanceof TypeError))throw error;}
    return {};
  };
}
