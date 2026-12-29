// Compare candidates on the same scale as the offline choice experiment.
// The only taught action is the one returned by the public channel.
import {representation} from './scene.mjs';
import {opKey} from './effects.mjs';
import {features,nextContext,assess,interior,quality} from './response-learning.mjs';
import {recognize,readings} from './meaning-branches.mjs';
import {previousView} from './meaning-choice.mjs';
import {ChoiceExposure,available,actionLabels} from './choice-exposure.mjs';

export const recallMetrics=()=>Object.fromEntries(
  'observations credits learnable options compared candidates ranked aliases distinct useful shared ties switches sustained interrupted fresh duplicate won lost protected noAgreement'.split(' ').map(k=>[k,0]));
const free=p=>p&&!p.route&&!p.inference&&!p.course&&!p.movement&&
  ['response','responseTo','activation'].includes(p.relation);

export function chooseEcho(items,fixed,ranked,stats){
  if(!ranked||items.length<2||items.length!==fixed.length)return;
  stats.compared++;stats.candidates+=items.length;
  if(fixed[0]<Math.max(...fixed)){stats.protected++;return}
  const same=fixed.flatMap((v,i)=>v===fixed[0]?[i]:[]);
  if(same.length<2)return;
  stats.ties++;
  const {composed,general,specific,final}=ranked;
  for(const scope of [general,specific,final]){
    stats.aliases+=scope.considered;stats.distinct+=scope.distinct;
  }
  if(same.every(i=>composed[i]===composed[0]))return;
  stats.ranked++;
  const score=i=>composed[i]/3-items[i].price;
  const high=Math.max(...same.map(score));
  const leaders=same.filter(i=>score(i)===high);
  if(same[0]===0&&leaders.includes(0)){stats.shared++;return}
  const gain=high-score(0);
  if(leaders.length!==1||gain<=.05)return;
  const i=leaders[0];
  stats.useful++;
  // A disagreement between levels of the memory is useful for study,
  // but does not establish an advantage over the current hypothesis.
  const backs=t=>t.scores[i]>t.scores[0];
  const contradicts=t=>t.scores[i]<t.scores[0];
  const support=[general,specific,final].filter(backs).length;
  const conflicts=[general,specific,final].filter(contradicts).length;
  if(support<2||conflicts){stats.noAgreement++;return}
  const witnesses=[general,specific,final].flatMap(t=>t.leaders
    .filter(a=>a.vote[i]&&!a.vote[0]).slice(0,1).map(({name,invert,samples})=>({name,invert,samples})));
  return {i,gain,support,witnesses};
}

export class PreferenceRecall{
  constructor(prior,centered=false){
    this.prior=prior;this.centered=centered;
    this.memory=new ChoiceExposure();this.counts=recallMetrics();this.boundary();
  }
  boundary(){
    this.history=this.previous=this.view=this.pending=undefined;
    this.seen=new Set();this.memory.boundary();
  }
  prepare(s,menu){
    // Give the reader the public raster, without proposals from other
    // reasoners or competition-dependent bindings in their graph.
    this.view=recognize(s,representation(s,s.observation,this.counts.observations),this.previous);
    this.menu=menu;
    this.seen.add(interior(s.rows));
  }
  propose(plan,options,tried,convert){
    if(!this.view||!this.memory.completed||!options||!free(plan))return;
    const choices=[],commands=new Set();
    const include=p=>{
      const c=convert(p.command,p),key=opKey(c);
      if(commands.has(key)||!this.menu.includes(c.d))return;
      commands.add(key);
      choices.push({plan:p,c,price:plan.utility-p.utility});
    };
    include(plan);
    if(!choices.length)return;
    for(const p of options){
      if(!free(p)||p.relation!==plan.relation||tried(p.command))continue;
      const price=plan.utility-p.utility;
      if(!Number.isFinite(price)||price<0||price>.2)continue;
      include(p);
      if(choices.length>=16)break;
    }
    if(choices.length<2)return;
    const items=choices.map(q=>actionLabels(this.view,q.c,this.history));
    const initial=items.map(q=>assess(this.prior,undefined,q.info).fixed);
    const ranked=this.memory.rank(items,this.history,{scaled:this.centered});
    const choice=chooseEcho(choices,initial,ranked,this.counts);
    if(!choice)return;
    const {i,gain,support,witnesses}=choice;
    const selected=choices[i];
    this.pending=opKey(selected.c);
    this.counts.switches++;
    return {choice:selected.plan,proof:{law:'preferenceRecall',centered:this.centered,
      completed:this.memory.completed,candidates:items.length,baseline:initial[i],support,
      witnesses,gain,cost:selected.price,prior:ranked.composed[0],value:ranked.composed[i]}};
  }
  observe(c,n,credit,over){
    if(!this.view)return;
    const r=this.counts,s=this.view.scene;
    const q=quality(this.seen,n?.rows,credit,over);
    r.observations++;
    if(this.pending!=null){
      if(opKey(c)!==this.pending)r.interrupted++;
      else{
        r.sustained++;
        if(q!=null)r[q===2?'won':q===1?'fresh':q===0?'duplicate':'lost']++;
      }
    }
    if(credit||n&&!over){
      const offered=available(this.view,this.menu,c,this.history);
      r.learnable+=+!!offered;r.options+=offered?.options.length??0;
      this.memory.record(s.rows,c,this.history,offered?.options,offered?.chosen,credit);
      if(credit)r.credits++;
    }
    if(credit||over||!n){this.boundary();return}
    const claims=readings(this.view,c);
    this.previous=previousView(this.view,n,c,claims,credit,true);
    this.history=nextContext(features(s,c,this.history),q>0,this.history);
    this.view=this.pending=undefined;
  }
}
