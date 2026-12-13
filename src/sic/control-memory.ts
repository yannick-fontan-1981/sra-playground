import type { NativeBox, NativeCommand, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { rasterComponents } from '../logos-engine/v6-native-observer.ts';
import { discriminatingTests } from './coherence-probe.ts';
import { review } from './inner-voice-common.ts';

type Button = {box:NativeBox; ink:number; rim:number; signature:string};
type Bank = {key:string; buttons:Button[]};
type Witness = {
  owner:string; ref:string; evidence:string; actionTested:string; ink:number;
  verdicts:ReturnType<typeof review>['verdicts'];
};
type RecordOfBank = {key:string; effects:Witness[]; rejected:number[]};
const inside=([l,t,r,b]:NativeBox,x:number,y:number)=>l<=x&&x<=r&&t<=y&&y<=b;
const actions=(o:NativeObservation)=>[...o.available_action_refs].sort().join(',');

// Bind a strip of framed choices by its geometry and palette. Neither screen
// position nor order of the different labels is part of its identity.
function banks(rows:NativeRows): Bank[] {
  const buttons:Button[]=[];
  for(const {bbox:box,color:rim,pixels} of rasterComponents(rows)){
    const [l,t,r,b]=box;
    if(r-l<4||b-t<4||pixels.length!==2*(r-l+b-t))continue;
    const fill=rows[t+1]![l+1]!;
    let ink:number|undefined,ok=true;
    const mask:number[]=[];
    for(let y=t;y<=b&&ok;y++)for(let x=l;x<=r;x++){
      const v=rows[y]![x]!;
      if(x===l||x===r||y===t||y===b){if(v!==rim)ok=false;continue;}
      if(v===fill)continue;
      if(x===l+1||x===r-1||y===t+1||y===b-1||v===rim||ink!==undefined&&ink!==v){ok=false;break;}
      ink=v;
      mask.push((y-t)*(r-l+1)+x-l);
    }
    if(ok&&ink!==undefined)buttons.push({box,rim,ink,signature:JSON.stringify([r-l,b-t,rim,fill,mask])});
  }
  const groups:Bank[]=[];
  for(const axis of [0,1] as const){
    const lines=new Map<string,Button[]>();
    for(const button of buttons){
      const id=button.signature+':'+button.box[1-axis];
      if(!lines.has(id))lines.set(id,[]);
      lines.get(id)!.push(button);
    }
    for(const line of lines.values()){
      if(line.length<2||new Set(line.map(b=>b.ink)).size!==line.length)continue;
      line.sort((a,b)=>a.box[axis]-b.box[axis]);
      const pitch=line[1]!.box[axis]-line[0]!.box[axis];
      if(!line.every((b,i)=>b.box[axis]===line[0]!.box[axis]+i*pitch))continue;
      const key=JSON.stringify([line[0]!.signature,axis,pitch,line.map(b=>b.ink).sort((a,b)=>a-b)]);
      groups.push({key,buttons:line});
    }
  }
  return groups;
}

export class ControlMemory {
  private roles=new Map<string,RecordOfBank>();
  get present(){return this.roles.size>0;}
  snapshot(){return [...this.roles.values()];}
  observe(continuous:boolean,owner:string,command:NativeCommand,before:NativeObservation,after:NativeObservation,
    rows:NativeRows,next:NativeRows,frames:readonly NativeRows[]){
    const gained=after.levels_completed-before.levels_completed;
    const valid=!!before.observation_ref&&!!after.observation_ref&&before.observation_ref!==after.observation_ref
      &&before.available_action_refs.includes(command.action_ref)&&actions(before)===actions(after)
      &&(gained===1||gained===0&&before.level_epoch===after.level_epoch&&before.state===after.state)
      &&/^ACTION[1-6]$/.test(command.action_ref);
    if(!continuous||!valid)this.roles.clear();
    if(!valid||gained||command.action_ref!=='ACTION6'||!frames.length)return;
    const {x,y}=command.data;
    if(x===undefined||y===undefined||rows.length!==next.length||!rows.every((row,i)=>next[i]?.length===row.length))return;
    const groups=banks(rows);
    const matches=groups.filter(g=>g.buttons.some(b=>inside(b.box,x,y)));
    const group=matches[0];
    if(!group||matches.length!==1||groups.filter(g=>g.key===group.key).length!==1)return;
    const {key,buttons}=group;
    const ink=buttons.find(b=>inside(b.box,x,y))!.ink;
    const remote=rows.some((row,j)=>row.some((v,i)=>v!==next[j]![i]&&!buttons.some(b=>inside(b.box,i,j))));
    const persists=buttons.every(b=>{
      const [l,t,r,bottom]=b.box;
      for(let j=t+1;j<bottom;j++)for(let i=l+1;i<r;i++)if(rows[j]![i]!==next[j]![i])return false;
      return true;
    });
    const checked=review({goal:'remote',boundary:true,handled:false,premises:{persists},
      claims:[{id:'remote',needs:['persists'],tested:true,witness:remote},
        {id:'local',needs:['persists'],tested:true,witness:!remote}]});
    const prior=this.roles.get(key);
    // An independent confirmation must not erase the original producer.
    // A failed binding, however, invalidates that label for every reader.
    const confirmed=checked.propose.keep.includes('remote');
    const effects=prior?.effects.filter(e=>e.ink!==ink||confirmed&&e.owner!==owner)??[];
    const rejected=prior?.rejected.filter(i=>i!==ink)??[];
    if(confirmed){
      effects.push({owner,ink,ref:before.observation_ref,evidence:after.observation_ref,actionTested:'ACTION6:'+x+','+y,verdicts:checked.verdicts});
    }else rejected.push(ink);
    if(effects.length)this.roles.set(key,{key,effects,rejected});
    else this.roles.delete(key);
  }
}

// Only break an existing tie. The producer witnessed a response, not the
// utility of that response or a winning order of commands.
export function compareControls(memory:readonly RecordOfBank[]|undefined,reader:string,rows:NativeRows,
  tied:readonly string[],targets:ReadonlyMap<string,{command:NativeCommand}>){
  if(!memory?.length)return;
  const groups=banks(rows);
  const possible=groups.flatMap(group=>{
    const record=memory.find(r=>r.key===group.key);
    const witness=record?.effects.find(e=>e.owner!==reader);
    return record&&witness?[{group,record,witness}]:[];
  });
  if(possible.length!==1)return;
  const {group,record,witness}=possible[0]!;
  const options=tied.flatMap(action=>{
    const c=targets.get(action)?.command;
    if(c?.action_ref!=='ACTION6'||c.data.x===undefined||c.data.y===undefined)return [];
    const button=group.buttons.find(b=>inside(b.box,c.data.x!,c.data.y!));
    if(!button||record.rejected.includes(button.ink))return [];
    return [{action,ink:button.ink,known:record.effects.some(e=>e.ink===button.ink)}];
  });
  const novel=options.some(o=>!o.known);
  const tests=discriminatingTests(tied,options.flatMap(({action,known})=>[
    {action,model:'family',outcome:'changed' as const},
    {action,model:novel?'observed_labels':'inactive',outcome:novel&&known?'changed' as const:'stable' as const}
  ]));
  const selected=tests[0];
  if(!selected||selected.action===tied[0])return;
  const option=options.find(o=>o.action===selected.action)!;
  return {...selected,original:tied[0]!,producer:witness.owner,ref:witness.ref,evidence:witness.evidence,
    actionTested:witness.actionTested,verdicts:witness.verdicts,
    controlBank:{source:witness.ink,target:option.ink,novel:!option.known,rejected:record.rejected}};
}
export type ControlTest=NonNullable<ReturnType<typeof compareControls>>;
