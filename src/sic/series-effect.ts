import { expectationFor } from './expected-coherences.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { discriminatingTests } from './coherence-probe.ts';
import { review, type VoiceVerdict } from './inner-voice-common.ts';
import type { ObservedCommandGraph } from './observed-command-frontier.ts';

type Target = {box: NativeBox | null; shape?: {color:number; area:number}; marker:boolean; repeated:boolean};
type Cell = {x:number; y:number};
type Series = {
  ink:number; empty:number; width:number; height:number; pitch:number; length:number;
  vertical:boolean; side:number; support:number;
};
export type SeriesEvidence = Series & {
  before:string; after:string; ref:string; evidence:string; actionTested:string; origin:Cell;
  direction:Cell; verdicts:Record<string,VoiceVerdict>;
};
type Extension = {cell:Cell; direction:Cell; supported:boolean; action:string};
const axes = [-1,0,1].flatMap(x=>[-1,0,1].map(y=>({x,y}))).filter(p=>p.x||p.y);
const shift=(p:Cell,d:Cell,n:number)=>({x:p.x+d.x*n,y:p.y+d.y*n});
const contains=(rows:NativeRows,p:Cell,s:Pick<Series,'width'|'height'>,ink:number)=>{
  for(let y=p.y;y<p.y+s.height;y++)for(let x=p.x;x<p.x+s.width;x++)if(rows[y]?.[x]!==ink)return false;
  return true;
};
function footprint(box:NativeBox,cell:Cell,s:Pick<Series,'width'|'height'|'vertical'>){
  const [l,t,r,b]=box;
  return s.vertical ? {start:t,end:b,at:cell.y,size:s.height,lo:l,hi:r,cross:cell.x,span:s.width}
    : {start:l,end:r,at:cell.x,size:s.width,lo:t,hi:b,cross:cell.y,span:s.height};
}

// The changed patch must abut the actuator. Neither its center nor its ink
// is a proxy for where a second actuator can have an effect.
function relation(box:NativeBox,cell:Cell,s:Pick<Series,'width'|'height'|'vertical'>){
  const {start,end,at,size,lo,hi,cross,span}=footprint(box,cell,s);
  if(at<start||at+size-1>end)return 0;
  return cross+span===lo?-1:cross===hi+1?1:0;
}

function atFrontier(rows:NativeRows,box:NativeBox,cell:Cell,s:Series,sign:number){
  const {start,end,at,size}=footprint(box,cell,s);
  const axis=s.vertical?{x:0,y:sign}:{x:sign,y:0};
  const inside=sign>0?at+s.pitch+size-1<=end:at-s.pitch>=start;
  if(inside&&contains(rows,shift(cell,axis,s.pitch),s,s.empty))return false;
  // Empty approach on the other side, with an occupied neighbour or
  // a boundary on the side inferred from the first successful extension.
  const open=shift(cell,axis,-s.pitch);
  return relation(box,open,s)===s.side && contains(rows,open,s,s.empty);
}

function run(rows:NativeRows,cell:Cell,d:Cell,s:Series){
  let n=0;
  while(contains(rows,shift(cell,d,(n+1)*s.pitch),s,s.ink))n++;
  return n;
}

export function learnSeries(before:NativeRows,after:NativeRows,box:NativeBox,
  receipt:Pick<SeriesEvidence,'before'|'after'|'actionTested'|'ref'|'evidence'>):SeriesEvidence|undefined{
  if(!receipt.before||!receipt.after||!receipt.ref||!receipt.evidence||receipt.ref===receipt.evidence||receipt.before===receipt.after)return;
  const [l,t,r,b]=box;
  if(r-l===b-t)return;
  const vertical=b-t>r-l;
  const parts=geometricComponents(after);
  const possible:SeriesEvidence[]=[];
  for(const p of parts){
    const [x,y,u,v]=p.bbox,origin={x,y},empty=before[y]?.[x];
    if(empty===undefined||empty===p.color||p.area!==(u-x+1)*(v-y+1))continue;
    const size={width:u-x+1,height:v-y+1,vertical};
    const side=relation(box,origin,size);
    if(!side||!contains(before,origin,size,empty))continue;
    const along=vertical?size.height:size.width;
    const distance=parts.filter(q=>q.color===p.color&&q.area===p.area&&q!==p
      &&(vertical?q.bbox[0]===x:q.bbox[1]===y))
      .map(q=>Math.abs(vertical?q.bbox[1]-y:q.bbox[0]-x)).sort((a,b)=>a-b);
    const pitch=distance[0];
    if(!pitch||pitch<along)continue;
    for(const support of [-1,1]){
      const direction=vertical?{x:0,y:support}:{x:support,y:0};
      const s={...size,empty,ink:p.color,side,pitch,support,length:0};
      const length=run(before,origin,direction,s);
      if(length<2||!atFrontier(before,box,origin,s,support))continue;
      const kept=Array.from({length},(_,i)=>shift(origin,direction,pitch*(i+1)))
        .every(q=>contains(after,q,s,p.color));
      const voice=review({premises:{contact:!!side,repeated:length>=2},goal:'extends',boundary:true,handled:false,
        claims:['replaces','extends'].map(id=>({id,needs:['contact','repeated'],tested:true,witness:id==='extends'?kept:!kept}))});
      if(voice.propose.keep.includes('extends'))possible.push({...receipt,...s,length,origin,direction,verdicts:voice.verdicts});
    }
  }
  return possible.length===1?possible[0]:undefined;
}

// C02. Enumerate visible gaps independently of the appearance of the controls.
export function gapQuestion(source:string, series:string, place:string, count:number, vacant:boolean) {
  if (!Number.isSafeInteger(count)) return;
  return expectationFor('C02', source, ['place',series,place],
    ...(count>=2 ? [['répétition',series]] : []), ...(vacant ? [['vide',place]] : []));
}

function extensions(rows:NativeRows,tied:readonly string[],targets:ReadonlyMap<string,Target>,s:SeriesEvidence){
  const options:Extension[]=[];
  for(const action of tied){
    const target=targets.get(action);
    if(!target?.box||target.marker||target.repeated||!target.shape)continue;
    const box=target.box;
    const {start,end,size,lo,hi,span}=footprint(box,{x:0,y:0},s);
    const cross=s.side<0?lo-span:hi+1;
    for(let i=start;i+size-1<=end;i++){
      const cell=s.vertical?{x:cross,y:i}:{x:i,y:cross};
      const vacant=contains(rows,cell,s,s.empty);
      if(!vacant)continue;
      for(const direction of axes){
        const count=run(rows,cell,direction,s);
        if(!count)continue;
        const series=[s.ink,s.width,s.height,s.pitch,direction.x,direction.y].join('/');
        const q=gapQuestion(s.after,series,cell.x+','+cell.y,count,vacant);
        // The opening concerns the visible line. Transfer additionally
        // requires the measured length and the learned frontier.
        if(q?.id!=='C02'||count!==s.length)continue;
        options.push({action,cell,direction,supported:atFrontier(rows,box,cell,s,s.support)});
      }
    }
  }
  return options;
}

export function compareSeries(tied:readonly string[],targets:ReadonlyMap<string,Target>,graph:ObservedCommandGraph,
  source:string,rows:NativeRows,s?:SeriesEvidence){
  if(!s||s.after!==source||!tied.length)return;
  const edge=graph[s.before]?.find(e=>e.action===s.actionTested);
  if(!edge||edge.destination!==source||edge.evidence!==s.evidence)return;
  const gaps=extensions(rows,tied,targets,s);
  // The visible line alone can point to several empty cells. Challenge every
  // proposed transfer with the approach and support learned at acquisition.
  const claims=gaps.map((g,i)=>({id:String(i),needs:['witness'],tested:true,witness:g.supported}));
  if(!claims.length)return;
  const verdict=review({premises:{witness:s.verdicts.extends==='confirmed'||s.verdicts.extend==='confirmed'},
    claims,goal:claims[0]!.id,boundary:true,handled:false});
  const viable=gaps.filter((_,i)=>verdict.propose.keep.includes(String(i)));
  const forecasts=tied.flatMap(action=>[
    {action,model:'site',outcome:'stable' as const},
    {action,model:'extend',outcome:viable.some(g=>g.action===action)?'changed' as const:'stable' as const}
  ]);
  const tests=discriminatingTests(tied,forecasts,source);
  for(const test of tests){
    const options=viable.filter(g=>g.action===test.action);
    const first=options[0];
    if(!first||options.some(g=>g.cell.x!==first.cell.x||g.cell.y!==first.cell.y))continue;
    if(test.action===tied[0])return;
    return {...test,original:tied[0]!,actionTested:s.actionTested,ref:s.ref,evidence:s.evidence,
      extension:{role:s,chosen:first,gaps,verdicts:verdict.verdicts}};
  }
}
export type SeriesTest=NonNullable<ReturnType<typeof compareSeries>>;

export function checkSeries(test:SeriesTest,rows:NativeRows,after:NativeRows){
  const {role,chosen}=test.extension;
  const before=contains(rows,chosen.cell,role,role.empty);
  const filled=contains(after,chosen.cell,role,role.ink);
  const maintained=run(after,chosen.cell,chosen.direction,role)>=role.length && run(rows,chosen.cell,chosen.direction,role)===role.length;
  return review({premises:{before,readable:!!after.length},boundary:true,handled:false,goal:'extend',
    claims:[{id:'extend',needs:['before','readable'],tested:true,witness:filled&&maintained},
      {id:'site',needs:['before','readable'],tested:true,witness:contains(after,chosen.cell,role,role.empty)}]});
}
