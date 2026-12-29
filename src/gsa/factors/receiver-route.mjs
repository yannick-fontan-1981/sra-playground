// Take a projected receiver seriously enough to test it. Keep approach,
// visit and public credit separate. No complete navigation problem has
// to be recognised before an inherited relationship can enter the search.
import {alternatives,costGoal,uniform} from './search.mjs';
import {valueOfTests} from './decision-value.mjs';
import {proposal,Passage,answer} from './passage.mjs';
import {receiverScores} from './receiver-map.mjs';
import {attributesOf,recognitions} from './receiver-attributes.mjs';
import {Reliability} from './reception-evidence.mjs';
import {move,key,at,unit} from './scene.mjs';

export const receiverFields='checked missing ready isolated explored proposed cases expanded accessible choices aligned alternative active conflicts probes deferred taken avoided interrupted moves blocked shifted absent reached refused terminal loss revised observations questions recalibrated invalid';
export const receiverCounts=()=>Object.fromEntries(receiverFields.split(' ').map(k=>[k,0]));
const eligible=t=>t&&!t.route&&!t.inputProjection&&['response','responseTo','activation'].includes(t.relation);
const reverse=[0,2,1,4,3];
const address=(v,d)=>key(at(v.actor.p,unit[d]));
const limit=384;
const score=(x,y)=>(x+y)/2;

export function routes(view,tracker,rules,prior,allowed,left,refusals=new Set(),visits=new Set(),evidence){
  const {origin,map,edges}=receiverScores(view,tracker,allowed,rules);
  const features=attributesOf(view,tracker);
  const goals=new Map(),surface=new Map();
  for(const [name,entry]of map){
    const {t}=entry,upstream=recognitions(features.get(name),prior);
    const description=name+'|'+t.code;
    const visited=visits.has(description);
    const revealed=tracker.revealed.has(t.code);
    const known=revealed||tracker.classes.get(t.code)?.free>0;
    const ordinary=t.flat&&t.copies**2>map.size;
    const ancestral=entry.transferred,early=upstream.mean;
    const consensus=score(ancestral,early);
    surface.set(name,{known,ordinary,description});
    if(visited||ordinary&&revealed||Math.max(ancestral,early)<=.5)continue;
    const goal=costGoal(()=>true,{risk:1});
    goals.set(name,Object.assign(goal,{name,ancestral,early,consensus,common:Math.min(ancestral,early),description}));
  }
  const stats={cases:goals.size,expanded:0,accessible:0};
  if(!goals.size||left<1)return {plans:[],stats};
  const operators=(name,remaining,first)=>{
    const choices=[];
    for(const edge of edges.get(name)??[]){
      const {d,to,pass}=edge;
      const tile=surface.get(to);
      if(refusals.has(name+'>'+tile.description))continue;
      const estimate=first&&evidence?evidence.read(proposal(view,d,tracker),'advance').selective:pass;
      const uncertain=!tile.known;
      // A possible terminal encounter can be proposed even when
      // traversing the site as ordinary ground is unsupported.
      const transit=tile.known||estimate>.5;
      if(!transit&&!goals.has(to))continue;
      const risk=tile.known?0:(1-estimate)*(tile.ordinary?1:2);
      choices.push({command:d,project:()=>({state:to,risk,uncertain,estimate,transit,description:tile.description})});
    }
    return choices;
  };
  // A blocked receiver may be reached as a question, but it cannot
  // be the origin of a step into the room behind it.
  const search=alternatives({name:origin,transit:true},
    (state,remaining,first)=>!state.transit?[]:
      operators(state.name,remaining,first).map(op=>({command:op.command,project:()=>{
        const e=op.project();return {...e,state:{name:e.state,transit:e.transit}};
      }})),[],{identify:v=>v.name+'|'+Number(v.transit),remaining:left,estimate:uniform,limit,
        eligible:state=>goals.has(state.name)?[goals.get(state.name)]:[]});
  stats.expanded=search.expanded;
  const plans=search.paths.map(({goal,path,value})=>{
    const risk=-value-path.length;
    const back=path.every(t=>allowed.includes(reverse[t.command]));
    return {...goal,path,steps:path.length,risk,back,uncertain:path.filter(t=>t.edge.uncertain).length};
  });
  stats.accessible=plans.length;
  return {plans,stats};
}

export function compareDestinations(plans,remaining,active=true){
  if(!plans.length)return;
  // A common prefix is useful even if the targets do not yet agree.
  // A projected reverse is a budget reserve, never an observed return.
  const scale=Math.max(2,Math.sqrt(remaining));
  const quality=(p,k)=>(p[k]-.5)/(1+(p.steps+p.risk)/scale);
  const ordered=(k)=>plans.map(q=>({q,net:quality(q,k)}))
    .filter(t=>t.net>0).sort((a,b)=>b.net-a.net);
  const direct=ordered('consensus');
  let best=direct[0]?.q;
  if(!best)return;
  const nominees=new Map();
  for(const k of ['ancestral','early','consensus','common']){
    const group=ordered(k);
    for(const {q,net}of group){
      if(Math.abs(net-group[0].net)>1e-8)break;
      nominees.set(q.name,q);
    }
  }
  const options=[...nominees.values()];
  const first=new Set(options.map(t=>t.path[0].command));
  const conflict=first.size>1;
  if(options.length>12)return;
  const tied=direct.filter(t=>Math.abs(t.net-direct[0].net)<=1e-8);
  const divided=tied.some(t=>t.q.path[0].command!==best.path[0].command);
  let investigation;
  if(active&&conflict){
    const probes=options.map(({steps,risk,back,name})=>({name,cost:steps,restore:steps,risk,available:back}));
    const {best:test}=valueOfTests({hypotheses:options,targets:[options],probes,remaining,
      observe:(parent,test)=>parent.name===test.name,achieves:(parent,answer)=>parent.name===answer.name});
    if(test){investigation=test;best=nominees.get(test.probe.name)}
  }
  if(divided&&!investigation)return;
  return {best,first:best.path[0].command,conflict,investigation,parents:options.length,
    value:quality(best,'consensus')};
}

export class ReceiverInquiry{
  constructor(rules,prior,active=true){
    this.rules=rules;this.prior=prior;this.active=active;
    this.counts=receiverCounts();
    this.sensor=new Passage();this.evidence=new Reliability(rules);
    this.boundary();
  }
  boundary(){
    this.sensor.reset();this.evidence.reset();this.visits=new Set();this.refusals=new Set();
    this.pending=this.current=undefined;
  }
  view(s){
    if(this.current?.s!==s)this.current={s,view:this.sensor.read(s)};
    return this.current.view;
  }
  decide(s,plan,alternatives,left,actual){
    const c=this.counts;
    this.pending=undefined;
    c.checked++;
    const view=this.view(s);
    if(!view){c.missing++;return}
    c.ready++;
    if(!eligible(plan)||!alternatives?.length||left<1){c.isolated++;return}
    const allowed=new Map();
    const original=actual(plan.command,plan).d;
    for(const p of [plan,...alternatives]){
      if(!eligible(p))continue;
      const d=actual(p.command,p).d;
      if(!move(d)||allowed.has(d))continue;
      allowed.set(d,p);
    }
    if(!allowed.has(original)||allowed.size<2){c.isolated++;return}
    c.explored++;
    const {plans,stats}=routes(view,this.sensor,this.rules,this.prior,[...allowed.keys()],left,
      this.refusals,this.visits,this.evidence);
    for(const [k,n]of Object.entries(stats))c[k]+=n;
    const answer=compareDestinations(plans,left,this.active);
    if(!answer){c.deferred++;return}
    const {best,first,investigation,conflict,parents,value}=answer;
    const selected=allowed.get(first),gain=value-(plan.utility-selected.utility);
    c.choices++;c.conflicts+=+conflict;
    if(investigation)c.active++;
    const changed=first!==original;
    c[changed?'alternative':'aligned']++;
    if(changed&&gain<=0){c.avoided++;return}
    const proof={changed,first,parents,conflict,projected:best.steps,unknown:best.uncertain,
      arrival:best.name,score:best.consensus,gain,contact:best.ancestral,earlier:best.early,
      ...investigation&&{test:{reserve:investigation.probe.restore,gain:investigation.gain}}};
    c.proposed++;
    this.pending={proof,description:best.description};
    return {choice:selected,proof};
  }
  observe(s,action,n,credit,loss){
    const c=this.counts;
    const pending=this.pending;
    this.pending=undefined;
    const {d}=action;
    if(!move(d))return;
    const view=this.view(s);
    const reading=view&&answer(view,d,n,credit,loss);
    const request=view&&proposal(view,d,this.sensor);
    if(view&&reading.kind!=='missing'){
      const test=this.evidence.read(request,'advance');
      c.observations++;c.questions+=+(test.site!==test.local);
      c.recalibrated+=+(test.selective!==test.mean);
      this.evidence.observe({...request,kind:reading.kind,other:!!reading.effects});
      const to=address(view,d),target=view.m.at(at(view.actor.p,unit[d]));
      if(target){
        const mark=to+'|'+target.code;
        const edge=key(view.actor.p)+'>'+mark;
        if(reading.kind==='stays'&&!reading.effects){
          this.refusals.add(edge);c.revised++;
        }else if(reading.kind==='moves'){
          this.visits.add(mark);this.refusals.delete(edge);
        }
      }
    }
    if(pending){
      const {proof}=pending;
      if(!view||proof.first!==d)c.interrupted++;
      else{
        c.taken++;if(proof.test)c.probes++;
        const event={credit:'terminal',loss:'loss',moves:'moves',stays:'blocked',
          absent:'absent',elsewhere:'shifted',missing:'invalid'}[reading.kind];
        c[event]++;
        if(proof.projected===1){
          c.reached+=+(reading.kind==='moves'||credit);
          c.refused+=+(!credit&&reading.kind==='moves');
        }
      }
    }
    if(!credit&&!loss)this.sensor.observe(s,n,d,view,reading);
    this.current=undefined;
  }
}
