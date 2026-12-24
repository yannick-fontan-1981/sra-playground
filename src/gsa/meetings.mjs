import { MethodStudy } from './method-study.mjs';
import { population } from './chambers.mjs';
import { criteria, loci, readEncounters, suggest } from './encounters.mjs';

function changed(m,before,after,i) {
  const next=population(m.graph,after);
  if(!next||!next.opened.has(i)||next.opened.size!==before.opened.size+1||
    ![...before.opened].every(x=>next.opened.has(x)))return;
  return next;
}
const hasControl=b=>b.o.available_action_refs.includes('ACTION6')&&
  !b.o.available_action_refs.some(x=>/^ACTION[1-4]$/.test(x));
const places=({p})=>({x:p%64,y:p>>6});
const track=(state,ink)=>state.bodies.find(t=>t.ink===ink);
const same=(p,a)=>a.action_ref==='ACTION6'&&p.x===a.data.x&&p.y===a.data.y;

// Predict the departure end of the link associated with a future credit.
// An endpoint is an observed relation, not a claim that a particular
// participant won. Forecasts of other methods are made on the same rows.
export class Meetings {
  constructor(world){
    this.world=world;
    this.option=world.options.departure;
    this.study=new MethodStudy(criteria,world.options.editDepth);
    this.boundary();
  }
  boundary(){
    this.field=undefined;
    this.tested=false;
    this.pending=undefined;
    this.stopped=false;
  }
  propose(b){
    if(!this.tested){
      this.tested=true;
      if(hasControl(b))this.field=readEncounters(b.rows);
    }
    const m=this.field;
    if(!m||this.stopped)return;
    const s=population(m.graph,b.rows);
    if(!s)return;
    const root=suggest(m,s,b.left);
    if(!root)return;
    const entries=loci(m,s);
    const source=b.o.observation_ref;
    const study=this.study;
    let trial,pivot;
    if(entries){
      trial=study.forecast(source,this.world.scope,entries.rows);
      if(this.option==='learn'&&trial.version)pivot=entries.rooms[trial.base.pick];
      if(criteria.includes(this.option)){
        const values=entries.rows.map(x=>x[this.option]);
        pivot=entries.rooms[values.indexOf(Math.max(...values))];
      }
    }
    const choice=pivot==null?root:suggest(m,s,b.left,pivot);
    const e=m.graph.gates[choice.k];
    const target=track(s,m.goal.ink);
    const endpoint=target&&e.sides.includes(target.room)?e.sides.find(x=>x!==target.room):undefined;
    const position=entries?.rooms.indexOf(endpoint);
    const data=places(e),command={action_ref:'ACTION6',data};
    const method=study.current();
    const inference={method:'encounter',from:source,choice,default:root,gate:e.p,ends:e.sides,
      pose:entries,trial,terms:method.terms,parent:method.parent,pivot,position,
      initial:m.seed,acts:choice.k!==root.k};
    this.pending={source,s,k:choice.k,data,trial,position};
    return {command,cost:Math.max(1,choice.toGoal?.length??1),support:2+Math.min(5,m.offers.length),
      rule:'encounter',operations:[],induction:{intent:{inference}},
      test:a=>!!changed(m,s,a.rows,choice.k)};
  }
  observe({trial,credit,after}){
    const q=this.pending;
    this.pending=undefined;
    if(!q||q.source!==trial.source)return;
    const used=same(q.data,trial.action);
    const valid=used&&credit&&q.position>=0;
    const ref=after.o.observation_ref;
    const update=q.trial&&this.study.settle(q.source,ref,valid?[q.position]:undefined);
    const table=update?this.study.report():undefined;
    if(credit)return {used,update,table};
    if(!used)return {used};
    const next=changed(this.field,q.s,after.rows,q.k);
    if(!next){this.stopped=true;return {used,opened:false}}
    const {knowledge:k,scope}=this.world;
    const id=k.expect({subject:{site:this.field.graph.gates[q.k].p},relation:'visible-opening',
      object:this.field.graph.gates[q.k].sides,scope,when:{control:'local'},
      alternative:'cosmetic change'});
    k.justify(id,true,{kind:'aperture',ref,source:q.source});
    return {used,opened:true,claim:id};
  }
}
