// Open examiner. Find a previously registered counterfactual suffix,
// replay its public prefix, then relinquish the controls entirely.
// The timing and the earlier solution are unavailable to the learner.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {game,joint,read,save,digest} from './harness.mjs';
import {sourceRevision} from './project-occasions.mjs';
import {records,profiles} from './model-stream.mjs';
import {projectedCommands} from './model-alternatives.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
const before=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const prior=read('docs/unified/evidence/U678b-recovery.json.gz');
const both={studyReception:true,traceConversion:true};
const controls={prior:{},late:{traceConversion:true},early:{studyReception:true},
  combined:both,passive:{...both,observeOrigins:true},withheld:{...both,noMaterialPremise:true},
  centre:{preferSupport:true},direct:{...both,direct:true},relaxed:{relaxMark:true}};
const act=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const defined=v=>JSON.parse(JSON.stringify(v));

function occasion(index,at){
  const r=records()[index],w=prior.sources[index];
  assert(r&&w&&w.code===r.code&&r.hash===w.hash);
  const sample=w.trials.find(t=>t.profile==='local'&&t.at===at);
  assert(sample);
  return {w,sample};
}
async function trial(d,w,at,arm,freeze,params){
  const opts={...profiles.local,...(params??controls[arm]),traceProjections:true};
  const channel=new PublicLearner(createLearner(opts));
  let b=await d.send({type:'load',code:w.code,level:1}),used=0,future;
  assert.equal(before(b),w.opening);
  const trace=[],episode=w.path[at-1].level;
  for(let n=1;;n++){
    const remaining=game.get(w.code).budgets[b.level-1]-used;
    const {frame,availableActionIds:menu}=b;
    if(remaining<=0)break;
    const z=channel.consider({frame,menu,remaining});
    const initial=channel.reader.effort(),p=z?.proof;
    if(n===at){
      assert.equal(b.level,episode);
      if(p?.trajectory&&p.evidence?.scope?.states?.length){
        future=projectedCommands(p,menu);
        assert.deepEqual(future[0],z.command);
      }
    }
    const cmd=n<at?act(w.path[n-1]):freeze?future?.[n-at]:z?.command;
    const entry={n,level:b.level,remaining,command:cmd,
      proposal:z?.command,reason:initial.reason,plan:p?.project?.length};
    if(params&&n>=at&&p){
      entry.laws=p.laws;
      entry.actors=p.evidence?.prior;
      entry.models=p.evidence?.alternatives;
      entry.justification=p.comparison;
    }
    if(p?.world?.surface?.reception)entry.receiving=p.world.surface.reception;
    if(!cmd){trace.push(entry);break}
    assert(menu.includes(cmd.d));
    const pending=channel.commit(cmd);
    if(pending?.rivals)entry.forecast=pending.rivals;
    const a=await d.send({type:'action',actionId:cmd.d,...(cmd.p&&{data:{x:cmd.p[0],y:cmd.p[1]}})});
    const credit=a.levelsCompleted>b.levelsCompleted;
    const receipt=channel.receive({credit,frame:a.frame,menu:a.availableActionIds});
    const settled=channel.reader.effort();
    assert(settled.branches<=32&&Object.values(settled.effort).every(x=>x>=0));
    const result={after:before(a),credit,review:receipt?.distinction,
      continued:receipt?.continued,explained:receipt?.explained};
    if(params&&n>=at&&receipt){
      result.status=receipt.status;
      result.prior=receipt.prior;
      result.left=receipt.left;
      result.revised=receipt.revised;
      result.valid=receipt.compatible;
    }
    if(n<at)assert.equal(result.after,w.path[n-1].after);
    if(b.level===episode)trace.push({...entry,branches:settled.branches,effort:settled.effort,result});
    b=a;used=credit?0:used+1;
    if(n>=at&&(credit||a.state!=='NOT_FINISHED'||freeze&&n-at+1===future?.length))break;
  }
  const suffix=trace.filter(t=>t.n>=at&&t.command);
  const searches=channel.reader.report().projections.filter(t=>t.at>=at);
  return defined({arm,freeze,configuration:digest(opts),future,trace,searches,
    accepted:suffix.length,credit:!!suffix.at(-1)?.result.credit});
}
const saved={separateOnly:true};
const known={...saved,traceConversion:true};
const ready={...known,seekEarlier:true};
const resumption={
  conventional:{traceConversion:true},
  withOneChange:saved,revised:known,analogous:{...saved,seekEarlier:true},both:ready,
  simulated:{...ready,auditEarlier:true},untimed:{...ready,untimed:true},early:{...ready,sameLawFirst:true},
  shorter:{...ready,durationFirst:true},direct:{...ready,direct:true},
  noInduction:{...ready,withdraw:['reasoning.induction.mode']},
  noComparison:{...ready,withdraw:['mobilization.attention.coverage']},
  noSaving:{...ready,separateOnly:false},prevent:{...known,studyReception:true}
};

export async function compareResumption(index,at){
  const {w}=occasion(index,at);
  const d=dispatcher(joint.witnesses.find(t=>t.code===w.code).joint.seed);
  const source=sourceRevision(),runs=[];
  try{
    for(const [arm,params] of Object.entries(resumption)){
      const a=await trial(d,w,at,arm,false,params);
      assert.deepEqual(a,await trial(d,w,at,arm,false,params));
      runs.push(a);
    }
  }finally{d.close()}
  assert.equal(sourceRevision(),source);
  return {source,code:w.code,anchor:w.hash,at,repetitions:2,runs};
}

export async function compareReception(index,at){
  const {w,sample}=occasion(index,at);
  const arms=Object.keys(controls);
  const d=dispatcher(joint.witnesses.find(t=>t.code===w.code).joint.seed),runs=[];
  try{
    for(const k of arms)for(const freeze of [true,false]){
      const a=await trial(d,w,at,k,freeze);
      assert.deepEqual(a,await trial(d,w,at,k,freeze));
      if(freeze&&k==='prior'){
        assert.deepEqual(a.future,sample.prior.commands);
        assert.deepEqual(a.trace.filter(t=>t.n>=at&&t.command).map(t=>t.result.after),
          sample.result.observed);
      }
      runs.push(a);
    }
  }finally{d.close()}
  return {source:'253ca9f31668d7d9f3400d37438ba5fa1ca3236a',code:w.code,
    anchor:w.hash,at,repetitions:2,runs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [i,at,path,mode]=process.argv.slice(2);
  assert(mode===undefined||mode==='resumption');
  assert(path&&!existsSync(path));
  const examine=mode==='resumption'?compareResumption:compareReception;
  const data=await examine(Number(i),Number(at));
  for(const r of data.runs)console.log(r.arm,r.freeze,r.future?.length,r.accepted,r.credit);
  save(path,data);
}
