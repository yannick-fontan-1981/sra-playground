// A clean decision entry. No programme registry, definition of a level,
// preset recognizer or fallback decision engine is loaded on this path.
import {Knowledge} from '../knowledge.mjs';
import {scan,representation,move,key,unit,at,displacements} from './scene.mjs';
import {checkPrior,readings,predict,checkTree} from './induction.mjs';
import {Forecaster} from './forecaster.mjs';
import {family,vocabulary} from './interaction.mjs';
import {add,assimilate,episode,opKey} from './effects.mjs';
import {propose,pointRole} from './relations.mjs';

export function configuration(name){
  if(!['factored','factoredraw','factoredroles','factoredverbs','factoredlocal','factoredteach','factoredbroad',
       'factoredsilent','factoredreactive','factoredforward'].includes(name))
    throw Error('Unknown experiment');
  return {silent:name==='factoredsilent',noPlan:name==='factoredreactive',noRecovery:name==='factoredforward',fresh:name==='factoredraw'};
}
export function agent(options,examples=[]){
  if(examples.length!==(options.fresh?0:1))throw Error('Expected one anonymous role model or an empty control');
  const packet=examples[0]??{};
  if(Object.keys(packet).some(k=>!['roles','methods','conditions'].includes(k)))throw Error('Unexpected lesson');
  return new Reasoner(checkPrior(packet.roles??{}),options,packet.methods&&checkTree(packet.methods,vocabulary),packet.conditions);
}

const action=c=>({action_ref:'ACTION'+c.d,data:c.p?{x:c.p[0],y:c.p[1]}:{}});
const tag=s=>s.objects.filter(t=>t.margin>0).map(t=>[t.color,t.area,t.x,t.y]).join('/');
function justification(models,t){
  const clauses=[];
  for(const [name,tree] of Object.entries(models)){
    const guards=[],belief=predict(tree,t.facts,guards);
    if(belief!==.5)clauses.push({role:name,guards,belief});
  }
  return {id:t.i,box:t.bbox,clauses};
}
export class Reasoner{
  constructor(models,options={},methods,conditions){
    this.predictor=new Forecaster(conditions);
    this.models=models;this.options=options;this.methods=methods;this.evidence=new Map();this.hostControls=true;
    this.memory=new Knowledge();this.credits=new Map();
    this.stats={made:0,yes:0,no:0,unknown:0,restored:0,scenes:0,operations:{}};
  }
  boundary(){
    this.predictor.boundary();
    this.world=episode();this.world.credits=this.credits;this.world.activity.evidence=this.evidence;
    this.history=[];this.alternatives=new Map();this.pending=undefined;this.recover=undefined;
    this.initial=undefined;this.known=undefined;this.cached=undefined;this.stats.scenes++;
  }
  report(){return {factored:{...this.stats,forecasts:this.predictor.totals,observations:this.predictor.detail}}}
  modelReceipt(){return this.last}
  view(rows){return readings(scan(rows),this.models)}
  decide(b){
    const {o,rows,left}=b,e=this.world,ref=o.observation_ref;
    if(this.pending)throw Error('Outstanding forecast');
    this.last=undefined;
    const menu=o.available_action_refs.map(k=>Number(k.slice(6)));
    this.initial??={hash:o.frame_hash,ref};
    if(this.recover&&!this.options.noRecovery&&left>1){
      const host=this.history.length&&b.canUndo?'undo':b.canReset?'reset':undefined;
      if(host){
        const before=host==='undo'?this.history.at(-1):this.initial;
        this.pending={host,before,ref};
        return {host,source:ref,strategy:'reconsider',restoration:{reason:this.recover,expected:before.hash}};
      }
    }
    if(o.state==='GAME_OVER')return;
    this.recover=undefined;
    const s=this.cached?.ref===ref?this.cached.scene:this.view(rows);
    const stamp=tag(s);
    if(!this.alternatives.has(stamp))this.alternatives.set(stamp,new Map());
    e.tried=this.alternatives.get(stamp);
    const plan=propose(e,s,menu,left,this.options,this.methods,this.predictor);
    if(!plan||plan.utility<-.8)return;
    const c=plan.command,a=action(c);
    if(!menu.includes(c.d))throw Error('Unlicensed initiative');
    const graph=representation(s,ref,this.stats.made);
    const facts=[];
    const ask=(relation,t,expect,alternative,read)=>{
      const subject=t?'o'+t.i:'input';
      if(!graph.nodes.has(subject))graph.node(subject,'intervention',{input:c});
      const id=this.memory.expect({scope:ref,subject,relation,object:expect,alternative,when:{action:c}});
      this.memory.bind(graph,subject,id);
      facts.push({id,relation,subject,expect,alternative,read});
    };
    const term=pointRole(s,c);
    if(term)ask('addressed-change',term,true,'the addressed role is inert or affects only a remote site',
      n=>!n.objects.some(t=>t.signature===term.signature));
    if(move(c.d)){
      for(const [i,r] of plan.bodies.entries()){
        const p=plan.projection?.[i]??at(r.t.p,unit[c.d],r.sign[+!!unit[c.d][1]]*r.rate);
        ask('placement',r.t,p,'a refusal or another direction changes the destination',n=>{
          const matches=n.kinds.get(r.t.kind)??[];
          if(matches.length===1&&r.t.copies===1)return matches[0].p;
          const hit=matches.find(t=>key(t.p)===key(p));
          return hit?.p;
        });
      }
      if(!plan.bodies.length&&plan.terms[0]){
        const t=plan.terms[0];
        ask('follows',t,true,'another object receives the input',n=>
          displacements(s,n).pairs.some(x=>x.old.i===t.i&&x.d[0]*unit[c.d][0]+x.d[1]*unit[c.d][1]>0));
      }
    }
    if(!facts.length)ask('effect',null,true,'no visual consequence',n=>tag(n)!==stamp);
    const prior=plan.forecast;
    const forecasts=this.predictor.slate(prior.b,c);
    const weighted=this.predictor.question(prior.b,prior.focus,true);
    const question={condition:{...weighted,score:prior.score},operation:plan.operation,relation:plan.relation,alternatives:plan.options,margin:plan.margin,
      expansion:plan.expanded,cut:plan.cut,steps:plan.route,terms:plan.terms.map(t=>justification(this.models,t)),
      echoes:[...new Set(graph.models.map(t=>t.schema))],hypotheses:facts.map(({read,...q})=>q)};
    this.pending={ref,c,s,facts,forecasts,prior,completed:o.levels_completed,terms:plan.terms,
      immediate:!!term||plan.relation==='contact'&&plan.route?.length===1,
      snapshot:{hash:o.frame_hash,tracks:new Map(e.tracks),ref}};
    this.stats.made++;
    this.stats.operations[plan.relation]=(this.stats.operations[plan.relation]??0)+1;
    add(e.tried,opKey(c));add(e.tested,c.d);
    return {action:a,source:ref,strategy:'factorized',prediction:true,modeling:{question}};
  }
  feedback(next){
    const p=this.pending;
    this.pending=undefined;
    const o=next.o,e=this.world,ref=o.observation_ref;
    if(!p||p.ref===ref)throw Error('Unpaired observation');
    if(p.host){
      const exact=o.frame_hash===p.before.hash;
      if(p.host==='reset'||!exact)this.history=[];else this.history.pop();
      e.tracks=exact&&p.before.tracks?p.before.tracks:new Map();
      this.recover=undefined;this.cached=undefined;
      this.last={method:p.host,exact};
      this.predictor.boundary();
      this.stats.restored+=Number(exact);
      return exact?'restored':'changed';
    }
    const credit=o.levels_completed>p.completed;
    const n=credit?undefined:this.view(next.rows);
    const observed=[];
    for(const q of p.facts){
      const actual=n?q.read(n):undefined;
      const matched=actual==null?null:JSON.stringify(actual)===JSON.stringify(q.expect);
      const proof=matched==null?null:this.memory.justify(q.id,matched,{ref,kind:'future-observation',actual});
      this.stats[matched==null?'unknown':matched?'yes':'no']++;
      observed.push({id:q.id,actual:actual??null,matched,proof});
    }
    this.history.push(p.snapshot);
    let effects;
    if(credit){
      const last=p.terms.at(-1);
      if(last&&p.immediate)add(this.credits,last.facts);
      add(this.evidence,family(p.c.d));
    }else{
      const readings=this.predictor.observe(p.s,p.c,n,p.prior.b,p.forecasts);
      effects=assimilate(e,p.s,p.c,n,ref);
      effects.conditional={property:p.prior.focus,actual:readings[p.prior.focus]};
      this.cached={ref,scene:n};
      if(o.state==='GAME_OVER')this.recover='the tested branch ended in failure';
    }
    this.last={observed,effects};
    return credit?'credit':observed.some(x=>x.matched===false)?'refuted':
      observed.some(x=>x.matched)?'confirmed':'unresolved';
  }
}
