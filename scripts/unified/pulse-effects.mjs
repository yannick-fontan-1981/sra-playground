import {pathToFileURL} from 'node:url';
import {restore} from './pulse-campaign.mjs';
import {arms} from './pulse-subject.mjs';
import {families} from './pulse-draw.mjs';

const empty=()=>({n:0,changed:0,won:0,exact:0,win:0,loss:0,refuted:0,commands:0,
  passive:0,partial:0,wrong:0,checked:0,confirmed:0,contradicted:0,winAfterWithdrawal:0,
  transferred:0,use:0,reassigned:0,studied:0,ambiguous:0,decisive:0,external:0,noContact:0,
  cuts:0,questions:{},forms:{},stops:{}});
const count=(x,k)=>{x[k]=(x[k]??0)+1};
const trait=t=>t.authority==='learner'?'model':'other';

function trial(bank,run,out){
  out.n++;out.won+=Number(run.won);out.commands+=run.commands;
  count(out.stops,run.stop);
  let removed=false,consulted=false;
  for(const [i,{pre,post}]of run.steps.entries()){
    const {choice,prior,command}=bank.read(pre);
    for(const call of run.times[i].calls??[]){
      count(out.questions,call.term);
      for(const k of call.used)count(out.forms,k);
    }
    const p=prior?.proof;
    if(p?.projection?.spending)out.cuts++;
    if(!post||!command)continue;
    if(trait(choice)==='other')out.passive++;
    if(!prior?.issued){out.noContact++;continue}
    const {review,credit}=bank.read(post);
    if(!prior.issued.own)out.external++;
    if(p?.source==='transferred'){
      consulted=true;
      out.use++;
      if(p.projection.window?.relocations.length)out.reassigned++;
    }
    if(credit||!review?.before)continue;
    out.studied++;
    const matched=review.predicted?.length??0;
    if(matched===review.before.length)out.exact++;
    else if(matched)out.partial++;
    else out.wrong++;
    if(review.after.length<review.before.length)out.decisive++;
    if(p?.source!=='transferred')continue;
    if(review.source!=='transferred'&&review.disagreesAt)removed=true;
    const sample=review.records.find(t=>t.at===i+1);
    if(!sample)out.ambiguous++;
    else{
      const y=prior.issued.branches[0].allowed;
      if(y==null)continue;
      out.checked++;
      if(y===Boolean(sample.enabled))out.confirmed++;
      else out.contradicted++;
    }
  }
  out.transferred+=Number(consulted);
  out.refuted+=Number(removed);
  out.winAfterWithdrawal+=Number(removed&&run.won);
}

function divergence(bank,first,second){
  for(let i=0;i<Math.max(first.steps.length,second.steps.length);i++){
    const a=first.steps[i],b=second.steps[i];
    if(!a||!b)throw Error('Unequal prefix without divergence');
    const x=bank.read(a.pre),y=bank.read(b.pre);
    if(x.before!==y.before)throw Error('Different opening');
    if(JSON.stringify(x.command)!==JSON.stringify(y.command))
      return {at:i+1,prior:[a.pre,b.pre],command:[x.command??null,y.command??null],
        explanation:y.prior?.proof?.source};
  }
}
const countWhere=(r,p)=>r.filter(p).length;
export function classify(rows){
  const category=zs=>{
    const holds=zs.filter(t=>t.t&&!t.c).length,losses=zs.filter(t=>t.c&&!t.t).length;
    return {n:zs.length,possible:countWhere(zs,t=>t.can),cold:countWhere(zs,t=>t.c),learned:countWhere(zs,t=>t.t),
      mixed:countWhere(zs,t=>t.m),gains:holds,losses,delta:holds-losses};
  };
  const group=k=>Object.fromEntries([...Map.groupBy(rows,t=>t[k])].map(([n,zs])=>[n,category(zs)]));
  const bases=group('base'),scores=Object.values(bases);
  return {byLaw:group('rule'),byBinding:group('compact'),byAppearance:group('image'),byPublic:group('joint'),
    bases,improved:countWhere(scores,t=>t.delta>0),worse:countWhere(scores,t=>t.delta<0),same:countWhere(scores,t=>!t.delta)};
}

export function analyzeConditions(dir){
  const closed=restore(dir,'closed');
  if(closed.completed.length!==4)throw Error('Unclosed campaign');
  const panel=()=>Object.fromEntries(Object.keys(arms).map(n=>[n,empty()]));
  const all=panel(),diff=[],groups={},bases=[],spec=restore(dir,'draw');
  for(const family of families){
    const {bank,rows,oracles}=restore(dir,family);
    for(const r of rows){
      if(r.force!=null)continue;
      const {cold,transfer,mixed}=r.outputs;
      const w=spec.pairs.find(t=>t.family===family&&t.label===r.label).worlds[r.side];
      const oracle=oracles.find(t=>t.label===r.label);
      bases.push({base:family+'/'+r.label,compact:r.compact,image:r.image,
        rule:r.category==='undecidable'?'hidden':w.reappears?'freed':w.rule,
        can:oracle.full[r.side].possible,joint:oracle.joint.possible,c:cold.won,t:transfer.won,m:mixed.won});
      for(const [name,run]of Object.entries(r.outputs)){
        trial(bank,run,all[name]);
        const o=all[name];
        if(run.trajectory!==cold.trajectory)o.changed++;
        if(cold.won&&!run.won)o.loss++;
        if(!cold.won&&run.won)o.win++;
      }
      const k=family+'/'+(r.category==='undecidable'?'undecidable':r.side?'rival':'ordinary');
      const t=groups[k]??=empty();
      trial(bank,transfer,t);
      if(cold.won&&!transfer.won)t.loss++;
      if(!cold.won&&transfer.won)t.win++;
      if(cold.trajectory!==transfer.trajectory){
        t.changed++;
        const first=divergence(bank,cold,transfer);
        diff.push({family,label:r.label,side:r.side,compact:r.compact,image:r.image,...first,
          difference:Number(transfer.won)-Number(cold.won),cost:transfer.commands-cold.commands,
          alsoWon:Object.keys(arms).filter(k=>r.outputs[k].won)});
      }
    }
  }
  return {seed:closed.seed,all,groups,diff,classes:classify(bases)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(analyzeConditions(process.argv[2])));
