// Reuse causal participation as an instrument for reaching an observation.
// Do not transfer the demonstrated action sequence. Recompute a plan in
// the observed arrangement and verify both subjects on every step.
import {at,key,move,unit} from './scene.mjs';
import {opKey} from './effects.mjs';
import {carrierPositions,projectedSupport,reachUsingParticipant} from './projected-support.mjs';

export const names='projects predicted influence inferred independent alternatives calls expanded plans shifted blocked suggestions confirmed moves credited opportunities novel conflicts stale sealed';
export const supportCounts=()=>Object.fromEntries(names.split(' ').map(k=>[k,0]));
function trackDriver(scene,lesson,p){
  return (scene.inks.get(lesson.body.color)??[]).some(t=>t.shape===lesson.body.shape&&key(t.p)===key(p));
}
function trackSupport(scene,lesson,p,binding){
  // An actor standing on the surface can conceal part of its footprint.
  // Verify the visible membership, never the pixels under the actor.
  const actor=binding.actor,t=lesson.partner;
  const x=t.x+p[0]-lesson.body.p[0],y=t.y+p[1]-lesson.body.p[1];
  let seen=0;
  for(const [a,b] of t.mask){
    const at=scene.label([x+a,y+b]);
    if(at===actor)continue;
    if(at?.color!==t.color)return false;
    seen++;
  }
  return seen?true:null;
}
export function consistent(scene,lesson,chart,binding){
  const p=chart.positions[chart.index];
  return trackDriver(scene,lesson,p)&&trackSupport(scene,lesson,p,binding)===true;
}
export class MovingSupport{
  constructor(stats=supportCounts(),{coupled=true,substitution=true,retain=true}={}){
    Object.assign(this,{stats,coupled,substitution,retain});this.boundary();
  }
  boundary(){
    this.crossings=[];this.completedInquiry=false;
    this.complete=this.disabled=false;this.forbidden=new Set();this.pending=this.plan=this.chart=undefined;
  }
  fail(){this.stats.conflicts++;this.disabled=true;this.pending=undefined}
  choose({scene,binding,field,candidates,menu,left,initial,actual,links,blocked,visited,lesson,inactive}){
    if(!lesson||this.complete||this.disabled)return;
    const m=this.stats;
    if(!this.chart){
      m.projects++;
      const graph=carrierPositions(scene,binding,lesson);
      const chart=graph&&projectedSupport(field,binding.actor,lesson,graph);
      if(!chart){this.disabled=true;return}
      chart.excluded=[lesson.body.color,lesson.partner.color,chart.surface];
      m.predicted+=chart.positions.length;m.inferred+=chart.positions.length-lesson.sites.size;
      m.influence+=chart.ids.length;
      if(lesson.suggested)m.suggestions++;
      this.chart=chart;
    }
    const chart=this.chart;
    if(!consistent(scene,lesson,chart,binding)){m.stale++;this.disabled=true;return}
    if(!this.plan){
      const dormant=binding.signatures.filter(t=>inactive?.has(t.role)).map(t=>({input:t.role,signs:[t.subject.color]}));
      const result=reachUsingParticipant({field,binding,chart,menu,blocked,links,dormant,visited,
        remaining:left,forbidden:this.forbidden,excludePartner:!this.coupled,suppress:!this.substitution});
      m.calls+=result.simulations??0;m.expanded+=result.expanded??0;
      if(!result.best){m.sealed++;this.disabled=true;return}
      const {goal,steps,uses}=result.best;
      if(!steps?.length){m.sealed++;this.complete=true;return}
      this.plan={goal,steps,uses:uses??[],index:0};
      m.plans++;if(!this.coupled)m.independent++;
      m.alternatives+=this.plan.uses.length;
    }
    const {goal,steps,uses,index}=this.plan;
    const input=steps[index],choice=candidates.get(input),witness=steps.slice(index);
    if(!choice||witness.length>left){m.stale++;this.disabled=true;return}
    const jump=uses.find(t=>t.index===index)?.relation;
    const destination=jump?jump.to:move(input)?key(at(binding.actor.p,unit[input],field.stride)):field.start;
    const shift=chart.moves.find(t=>t.input===input&&t.from===chart.index);
    const next=shift?.to??chart.index;
    const selected=opKey(actual(choice.command,choice));
    const proof={question:'mobileSupport',actor:binding.actor.p,target:binding.goal.p,
      initial,selected,cost:witness.length,witness,terminal:destination===field.target,
      conditional:witness.filter(t=>!move(t)).length,
      site:goal.at,after:index,positions:chart.positions.length,changes:uses.length,
      forecast:{position:destination,driver:chart.positions[next],linked:!!shift,
        newBinding:input===lesson.suggested?.input},alternative:'motion is local or carrier no longer enabled'};
    this.pending={input,selected,from:chart.index,shift,destination,next,proof};
    return {proof,choice};
  }
  observe({prior,s,scene,after,command,credit,lesson,acquisition}){
    const q=this.pending,m=this.stats;
    this.pending=undefined;
    if(!q||q.selected!==opKey(command)){this.fail();return}
    m.moves++;
    if(credit&&q.proof.terminal){m.credited++;this.complete=true;return}
    if(!after||!scene){this.fail();return}
    const end=key(after.actor.p);
    if(end!==q.destination){this.fail();return}
    const chart=this.chart;
    const old=chart.index;
    chart.index=q.next;
    if(!consistent(scene,lesson,chart,after)){
      chart.index=old;
      if(q.shift&&consistent(scene,lesson,chart,after)){
        m.blocked++;this.forbidden.add(q.from+'@'+q.input);this.plan=undefined;return;
      }
      this.fail();return;
    }
    if(q.shift)m.shifted++;
    const changed=this.plan.uses.find(t=>t.index===this.plan.index);
    if(changed)this.crossings.push(changed.relation);
    if(q.input===lesson.suggested?.input)m.confirmed++;
    if(++this.plan.index===this.plan.steps.length){
      this.complete=true;
      if(q.proof.terminal){this.fail();return}
      m.opportunities++;
      // The destination was chosen before the movement. The material
      // can look uniform in the last view before arrival. Carry the
      // question forward and look for a new input on either appearance.
      if(acquisition&&this.retain)acquisition.focus=this.plan.goal.at;
      const newBinding=acquisition?.after(s,scene,prior.binding,after,end,undefined);
      this.completedInquiry=true;
      if(newBinding?.signatures.length>after.signatures.length)m.novel++;
      return newBinding;
    }
  }
}
