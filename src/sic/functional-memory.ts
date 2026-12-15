import type { NativeBox, NativeCommand, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { discriminatingTests } from './coherence-probe.ts';
import { review } from './inner-voice-common.ts';
import { checkSeries, learnSeries, type SeriesEvidence, type SeriesTest } from './series-effect.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';

import { observeRole, type VisibleRole } from './visible-relations.ts';
import { ControlMemory } from './control-memory.ts';

type Scope = {universe_ref:string; focus:readonly number[]; boxes:readonly NativeBox[]};
type Site = {point:NativePoint;group:readonly number[];shape?:string};
/** A control can address a new question even when the union of visible sites stays fixed.
 * A direct site and saved attempts without group evidence retain their original identity. */
export function scopeAttempt(focus: readonly number[], point: NativePoint, group?: readonly number[]) {
  return JSON.stringify(group?.length ? [focus, point, group] : [focus, point]);
}
export function scopeQuestion(scene:Scope, choice:Site, rows:NativeRows){
  const [x,y]=choice.point;
  const group=choice.group.map(i=>scene.boxes[i]!);
  const features=group.map(([l,t,r,b])=>rows.slice(t,b+1).map(line=>line.slice(l,r+1)));
  return {point:choice.point, key:JSON.stringify([scene.universe_ref,scene.focus,choice.point,choice.shape??null,group]),
    projection:JSON.stringify([rows[y]?.[x],features])};
}
export type ScopeQuestion = ReturnType<typeof scopeQuestion>;
type Fact={owner:string;before:string;after:string;question:ScopeQuestion;frame:string;
  settled:boolean; frames:number; transient:boolean};
export type SeriesSource={owner:string;role:SeriesEvidence;alternative?:SeriesEvidence;objection?:string};
export type FunctionalView={role?:VisibleRole;controls?:ReturnType<ControlMemory['snapshot']>;tests:readonly Fact[];series?:SeriesSource;frame:string};
const same=(a:NativeRows,b:NativeRows)=>a.length===b.length&&a.every((row,y)=>
  row.length===b[y]!.length&&row.every((v,x)=>v===b[y]![x]));
const state=(o:NativeObservation)=>JSON.stringify([o.level_epoch,o.levels_completed,o.state,o.frame_hash,
  [...o.available_action_refs].sort()]);

// Session-local. Read only at the exact next revision in the witnessed chain.
// A reset, undo, gap or interface change invalidates scope facts. A credited
// role must be rebound to a unique visible instance on the following level.
export class FunctionalMemory {
  private ref?:string;
  private context?:string;
  private facts=new Map<string,Fact>();
  private series?:SeriesSource;
  private role?:VisibleRole;
  private controls=new ControlMemory();
  read(o:NativeObservation):FunctionalView|undefined{
    if(this.ref!==o.observation_ref||this.context!==state(o))return;
    if(this.facts.size||this.series||this.controls.present||this.role)return {...(this.role?{role:this.role}:{}),controls:this.controls.snapshot(),tests:[...this.facts.values()],series:this.series,frame:o.frame_hash};
  }
  record(owner:string,question:ScopeQuestion|undefined,command:NativeCommand,
    before:NativeObservation,after:NativeObservation,rows:NativeRows,next:NativeRows,frames:readonly NativeRows[],trial?:SeriesTest){
    const prior=this.ref===before.observation_ref&&this.context===state(before);
    this.role=observeRole(prior?this.role:undefined,command,before,after,rows,next);
    this.controls.observe(prior,owner,command,before,after,rows,next,frames);
    if(!this.role&&!question&&!trial&&!this.facts.size&&!this.series&&!this.controls.present)return;
    this.ref=after.observation_ref;
    this.context=state(after);
    const priorSeries=prior?this.series:undefined;
    this.series=undefined;
    if(!prior)this.facts.clear();
    const click=command.action_ref==='ACTION6' && !!before.observation_ref && !!after.observation_ref
      && before.observation_ref!==after.observation_ref && before.level_epoch===after.level_epoch
      && before.levels_completed===after.levels_completed && before.state===after.state;
    if(!click||JSON.stringify([...before.available_action_refs].sort())!==JSON.stringify([...after.available_action_refs].sort())){this.facts.clear();return;}
    const {x,y}=command.data;
    if(x===undefined||y===undefined){this.facts.clear();return;}
    // A later test of the same command supersedes its own reading only.
    for(const [key,f] of this.facts)if(f.question.point[0]===x&&f.question.point[1]===y)this.facts.delete(key);
    const receipt={before:before.frame_hash+':'+[...before.available_action_refs].sort().join(','),
      after:after.frame_hash+':'+[...after.available_action_refs].sort().join(','),ref:before.observation_ref,
      evidence:after.observation_ref,actionTested:'ACTION6:'+x+','+y};
    if(trial && trial.action===receipt.actionTested && trial.extension.role.after===receipt.before){
      const checked=checkSeries(trial,rows,next);
      if(checked.propose.keep.includes('extend')){
        const {role,chosen}=trial.extension;
        this.series={owner,role:{...role,...receipt,origin:chosen.cell,direction:chosen.direction,verdicts:checked.verdicts}};
      } else if(priorSeries?.alternative && checked.verdicts.extend==='contradicted' &&
        checked.verdicts.site==='confirmed' && same(rows,next) && frames.length){
        // A transient reaction is not silence. It does, however, refute a
        // predicted persistent fill when the original board returns.
        const remaining=priorSeries.role.side===trial.extension.role.side?priorSeries.alternative:priorSeries.role;
        this.series={owner:priorSeries.owner,role:remaining,objection:receipt.evidence};
      }
    }
    if(!question||question.point[0]!==x||question.point[1]!==y)return;
    const settled=state(before)===this.context&&same(rows,next);
    this.facts.set(question.key,{owner,before:before.observation_ref,after:after.observation_ref,question,
      frame:before.frame_hash,settled,frames:frames.length,transient:frames.some(f=>!same(rows,f))});
    if(settled||before.frame_hash===after.frame_hash)return;
    const parts=geometricComponents(rows);
    const selected=parts.find(p=>{
      const [l,t,r,b]=p.bbox;
      return l<=x&&x<=r&&t<=y&&y<=b&&p.area===(r-l+1)*(b-t+1);
    });
    if(!selected)return;
    const [l,t,r,b]=selected.bbox;
    if(r-l!==b-t){
      const role=learnSeries(rows,next,selected.bbox,receipt);
      if(role)this.series={owner,role};
      return;
    }
    // A click on an existing member can extend its series between two
    // rails. Keep both possible bindings, never count either as confirmed.
    const roles:SeriesEvidence[]=[];
    for(const p of parts){
      const [a,c,u,v]=p.bbox;
      if(p.area!==(u-a+1)*(v-c+1))continue;
      const rail=v-c>u-a ? (u+1===l||r+1===a)&&c<=t&&b<=v
        : (v+1===t||b+1===c)&&a<=l&&r<=u;
      if(!rail)continue;
      const role=learnSeries(rows,next,p.bbox,receipt);
      if(!role||role.ink!==selected.color||role.width!==r-l+1||role.height!==b-t+1)continue;
      if(role.origin.x+role.direction.x*role.pitch===l&&role.origin.y+role.direction.y*role.pitch===t)roles.push(role);
    }
    const [first,second]=roles;
    if(first&&second&&roles.length===2&&first.vertical===second.vertical&&first.side===-second.side)
      this.series={owner,role:first,alternative:second};
  }
}

// An observed silence contradicts both *visible* responses to the same
// experiment. It proves nothing about hidden state or which site is correct.
export function reuseScope(view:FunctionalView|undefined,reader:string,question:ScopeQuestion){
  const fact=view?.tests.find(f=>f.question.key===question.key&&f.owner!==reader);
  if(!fact||!view)return;
  const conserved=fact.question.projection===question.projection;
  const repeated=fact.frame===view.frame;
  const action='ACTION6:'+question.point.join(',');
  const [test]=discriminatingTests([action],[
    {action,model:'visible',outcome:'changed'},
    {action,model:'silence',outcome:'stable'}
  ]);
  if(!test)return;
  const observed=fact.settled&&!fact.transient?'stable':'changed';
  const verdict=review({goal:'visible',boundary:true,handled:false,
    premises:{source:!!fact.before&&!!fact.after&&fact.before!==fact.after,
      comparable:conserved,readable:fact.frames>0},
    claims:test.predictions.map(p=>({id:p.model,needs:['source','comparable','readable'],tested:true,
      witness:p.outcome===observed}))});
  if(!verdict.propose.keep.includes('silence'))return;
  return {action,owner:fact.owner,reader,before:fact.before,after:fact.after,rule:test.rule,repeated,conserved,verdicts:verdict.verdicts};
}
