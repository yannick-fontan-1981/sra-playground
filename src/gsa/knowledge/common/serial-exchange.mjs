import {sameCommand} from '../../factors/scene.mjs';
import {readSequence,verifySequence} from './serial-fields.mjs';
import {meanings,relations,copyState,achieved} from './reciprocal-steps.mjs';
import {synthesize} from './repeated-protocols.mjs';
import {challenge,verifyContrasts} from './conditional-signs.mjs';
import {generation} from './generation.mjs';

const reading=s=>s.sites.slice(1).map(k=>Number(k<0));
export function perceive(scene,menu,g,memory,options={}){
  const recalled=memory?.read(g)??[];
  const retained=options.forgetSign?[]:recalled;
  const x=readSequence(scene,menu,g,options.noSilentSign?[]:retained);
  if(!x)return;
  const witnesses=x.actors.slice(1).map(t=>t.p);
  return {...x,retained,witnessed:new Map(),mode:'serial',
    features:['separate-repetitions','signed-changes','ordered-sites','active-border','other-series','common-vocabulary'],
    report:{relation:'registration',readings:reading(x.state),requirements:witnesses.map(()=>1),witnesses,maintain:false}};
}

export function reanchor(x,scene,menu,cost){
  const g=generation(cost,'check-series');
  if(!x.failed&&(!menu.includes(5)||!menu.includes(6)||!verifySequence(scene,x,x.state,g)))
    x.failed='unsupported-series';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

function establish(x,remaining,cost,allows,g,options,why){
  const tables=relations(x,g);
  if(!tables)return;
  Object.assign(x,tables,{safe:!!options.ignoreHazards,ignoreResponse:allows('reciprocity','passive'),
    backwards:options.reverseSequence||!allows('succession','ordered')});
  if(options.invertDirections||!allows('expression','relative-axis')){
    const changes=x.controls.cards;
    x.moves=new Map(changes.map(t=>[t.color,tables.moves.get(changes.find(v=>
      v.move.every((z,i)=>z===-t.move[i])).color)]));
  }
  const admitted={noErosion:!allows('contact','erode'),noDisplacement:!allows('contact','displace')};
  if(admitted.noErosion&&admitted.noDisplacement)return;
  const laws=meanings(x,options.noRolePrior?[]:x.retained,g,admitted);
  why.ground={axes:x.basis,junctions:x.crossings,sites:x.sites.length,complete:x.supported,
    directions:x.controls.cards.map(t=>[t.offset,t.move]),scale:x.controls.scale,
    words:x.words,positions:x.actors.map(t=>t.p),hazards:x.danger.size,capacity:x.capacity,
    retained:x.retained,passive:[...x.alphabet.values()].filter(t=>t.passive).map(t=>t.color),
    alternatives:laws.map(({roles,penalty})=>({roles:[...roles],penalty}))};
  why.attempts=[];
  // A contradiction costs more than an unexplained token. Test
  // alternatives of the same standing together, without supplying
  // roles or a particular order of edits to the search.
  const tiers=options.ignoreWitnesses?[laws]:[...new Set(laws.map(t=>t.penalty))].map(k=>laws.filter(t=>t.penalty===k));
  for(const tier of tiers){
    const result=synthesize(x,tier,remaining,cost,options);
    if(!result)return;
    why.attempts.push(result.stats);
    if(result.answer){
      const {roles,word,ticks,edits,states}=result.answer;
      const script=[...edits,...states.map(after=>({after}))];
      why.selected={word,ticks,edits,roles:[...roles]};
      x.plan={roles,script,at:0};
      return;
    }
    if(result.stats.cut)return;
  }
}

function nextChange(x,step){
  if(step.after)return {command:{d:5},next:step.after,edit:'run'};
  const next=copyState(x.state);
  next.word=x.state.word.slice(0,x.state.sizes[0]);
  if(!x.edit.has(x.state.sites[0]))return;
  const insert=step.add!=null;
  const p=insert?x.alphabet.get(step.add)?.at:x.visible[step.remove]?.at;
  if(!p)return;
  if(insert)next.word.push(step.add);
  else next.word.splice(step.remove,1);
  next.sizes[0]=next.word.length;
  return {command:{d:6,p},next,edit:insert?'append':'erase'};
}

export function construct(x,r,{remaining,cost},allows,g,options,why){
  if(x.failed||cost.available<3){why.stop=x.failed??'insufficient-comparison';return}
  if(!x.plan)establish(x,remaining,cost,allows,g,options,why);
  if(!x.plan){why.stop='no-robust-series';return}
  const {at,script,roles}=x.plan;
  if(script.length-at>remaining||at>=script.length||!g.spend('inspected',script.length-at+x.cards.length))return;
  const change=nextChange(x,script[at]);
  if(!change)return;
  const {command,next,edit}=change;
  const finish=achieved(next);
  const rivals=command.d===5&&!options.noSignLearning?challenge(x,roles,cost,g):undefined;
  if(!g.spend('formed',next.sites.length*3+(rivals?.trials.length??0)+4,1))return;
  const effect='execute-shared-alphabet';
  const evidence={edit,finish,sites:next.sites,sizes:next.sizes,word:next.word.slice(0,next.sizes[0]),
    contrasts:rivals?.trials.map(t=>({color:t.color,role:t.role,count:t.results.length,alsoFinish:t.alsoFinish}))??[]};
  why.planned={...evidence,at,left:script.length-at,distinguished:[...x.witnessed.keys()],tests:rivals?.stats??null};
  // A visible append control has a fixed address during editing. A
  // deletion can move other marks. Never invent future click targets.
  const steps=[command];
  for(const op of script.slice(at+1)){
    if(op.remove!=null||options.singleExposure)break;
    if(op.after)steps.push({d:5});
    else steps.push({d:6,p:x.alphabet.get(op.add).at});
  }
  x.projection={command,effect,evidence,next,finish,rivals};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,earliest:steps.length,
    ...options.privateScope&&{shared:1},
    basis:[{id:r.id,operation:effect,remaining:r.law.missing,expected:evidence}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['lose-capability','unanticipated-response'],terminal:finish,revalidated:!!why.rechecked};
}

export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,p.next.sites.length*2+2))return;
  return {owned:true,command,view:{change:p.finish?'credit':p.effect,expected:p.evidence,rival:'independent-marks'}};
}

export function reflect(x,before,after,t,cost){
  const p=x.projection,g=generation(cost,'measure-series');
  const actual=p&&!p.finish&&verifySequence(after,x,p.next,g);
  if(!actual){
    x.failed='unverified-response';
    return {work:g.stats,status:after?'contradicted':'unmeasured',stop:x.failed};
  }
  const distinguished=verifyContrasts(x,p,after,g);
  x.state=p.next;
  x.visible=actual.visible;
  x.report.readings=reading(x.state);
  x.plan.at++;
  return {work:g.stats,status:'confirmed',actual,revision:{distinguished}};
}
