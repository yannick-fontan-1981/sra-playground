// Field hypothesis experiment, strictly on the B roster of U687.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,check} from './harness.mjs';
import {registry,openCode,openFixed} from './discovery-roster.mjs';
import {series} from './allowed-observations.mjs';
import {play} from './continuous-play.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {createFieldReader} from '../../src/gsa/knowledge/atlas/field-reader.mjs';

export const fields={
  reconstruct:{},direct:{direct:true},rare:{rare:true},
  noTranslation:{noTranslation:true},noReflection:{noReflection:true},noComposition:{noComposition:true},
  noOcclusion:{noOcclusion:true},noMode:{withdraw:['reasoning.induction.mode']},
  frozen:{frozen:true},local:{local:true},noRevision:{withdraw:['reasoning.revision.disprove']}
};
const allow=code=>assert.equal(openCode(code).population,'B');
const cases=registry.filter(t=>t.population==='B');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const sealed=()=>{
  assert.equal(git('diff','--name-only','HEAD','--','src/gsa','scripts/unified'),'');
  return git('rev-parse','HEAD');
};
const counters=()=>({sensors:0,analysis:0,projection:0,revision:0});
const times=a=>{
  const values=a.toSorted((x,y)=>x-y);
  return {calls:a.length,median:values[Math.ceil(a.length/2)-1]??0,
    p95:values[Math.ceil(.95*a.length)-1]??0,max:values.at(-1)??0};
};
function context(k){
  let current;
  const clock=[],questions=[];
  function factory(){
    return createFieldReader({...fields[k],
      charge(kind,time){current[kind]+=time},
      trace(q){questions.push(q)}
    });
  }
  function start(){clock.push(current=counters())}
  return {questions,clock,start,factory,initial(){
    const reader=factory();
    return {...reader,consider(input){start();return reader.consider(input)}};
  }};
}
const micro=()=>performance.now();
const clean=o=>JSON.parse(JSON.stringify(o));

// Predict an outcome before revealing its stable public successor.
// Input and output hashes refer to the exact independently replayed prefix.
export function passive(root,code,k){
  allow(code);
  const inputs=series(root,code),row=openFixed(code);
  const ctx=context(k),channel=new PublicLearner(ctx.factory()),answered=[],opening=[];
  let newEpisode=true;
  const times=[],local=process.cpuUsage();
  for(const [i,t]of inputs.entries()){
    const {input,command,credit}=t;
    const start=micro();
    if(t.host){channel.boundary({host:command.host});continue}
    ctx.start();
    const candidate=channel.consider(input),belief=ctx.questions.at(-1);
    if(newEpisode)opening.push({at:i+1,reason:belief.reason??'offered'});
    newEpisode=credit;
    if(command.host){channel.restore(command.host);continue}
    const receipt=channel.commit(command);
    const prior=clean({at:i+1,frame:i?row.steps[i-1].after:row.opening,belief,command,receipt});
    const seal=digest(prior);
    const ret=channel.receive({...inputs[i+1]?.input,credit});
    assert.equal(digest(prior),seal);
    times.push(micro()-start);
    if(candidate||receipt||ret.measured)answered.push({prior,seal,same:agrees(candidate?.command,command),
      after:row.steps[i].after,credit,ret});
  }
  const cpu=process.cpuUsage(local);
  const hash=digest(row.steps);
  assert.equal(hash,row.hash);
  return {code,k,hash,steps:inputs.length,opening,answered,times,clock:ctx.clock,
    cpuUs:cpu.user+cpu.system};
}

async function active(code,k){
  allow(code);
  const ctx=context(k);
  const row=await play(code,{mode:'solo',view:'native',factory:()=>ctx.initial()});
  assert.equal(row.proof.count,row.steps.length);
  assert.equal(row.proof.hash,row.hash);
  return {code,k,row,clock:ctx.clock,last:ctx.questions.at(-1)?.reason};
}

export function summarize(data){
  const {name,rows}=data;
  const n=(l,fn)=>l.reduce((s,t)=>s+Number(fn(t)),0);
  let byArm=Object.groupBy(rows,t=>t.k),metrics={};
  for(const k of Object.keys(fields)){
    const a=byArm[k];
    assert.deepEqual(a.map(t=>t.code),cases.map(t=>t.code));
    const clock=a.flatMap(t=>t.clock);
    const watched={sensor:times(clock.map(c=>c.sensors)),search:times(clock.map(t=>t.analysis)),
      reading:times(clock.map(t=>t.projection+t.revision))};
    if(name==='passive'){
      const list=a.flatMap(t=>t.answered);
      for(const {code,steps,opening,hash,answered}of a){
        const raw=openFixed(code);
        assert.equal(raw.hash,hash);assert.equal(steps,raw.steps.length);
        assert.equal(opening.length,openCode(code).levels);
        for(const item of answered){
          const {prior,seal,after}=item;
          assert.equal(digest(prior),seal);
          assert.equal(after,raw.steps[prior.at-1].after);
          assert.equal(prior.command.d,raw.steps[prior.at-1].action);
          if(prior.belief.project)assert(prior.belief.project.branches<=32);
        }
      }
      metrics[k]={steps:n(a,t=>t.steps),openings:n(a,t=>t.opening.filter(e=>e.reason==='offered').length),
        offers:n(list,t=>!!t.prior.belief.command),same:n(list,t=>t.same),
        predictions:n(list,t=>!!t.prior.receipt),measured:n(list,t=>!!t.ret.measured),
        confirmed:n(list,t=>t.ret.status==='measured'),clock:watched,total:times(a.flatMap(t=>t.times)),cpuUs:n(a,t=>t.cpuUs)};
    }else{
      assert.equal(name,'active');
      const b=a.map(t=>t.row);
      for(const t of b){
        check(t);
        assert.equal(t.view,'native');
        assert.equal(t.proof.hash,t.hash);
        assert.equal(t.proof.count,t.steps.length);
        assert.equal(t.proof.won,t.won);
        assert.equal(t.decisions.length,t.steps.length);
        for(const d of t.decisions){
          assert(d.before.selected&&d.before.candidate.proof.project.branches<=32);
          assert.equal(d.commitment,digest(d.before));
        }
      }
      metrics[k]={games:n(b,t=>t.finished),won:n(b,t=>t.won),steps:n(b,t=>t.steps.length),
        elected:n(b,t=>!!t.steps.length),confirmed:n(b,t=>t.decisions.filter(d=>d.replyA?.status==='measured').length),
        clock:watched,cpuUs:n(b,t=>t.cpuUs)};
    }
  }
  return metrics;
}
export async function run(root,name,part,total,inputs){
  assert(['passive','active'].includes(name));
  assert(Number.isSafeInteger(part)&&Number.isSafeInteger(total)&&part>=0&&part<total);
  const revision=sealed();
  for(const [i,{code}]of cases.entries()){
    if(i%total!==part)continue;
    for(const k of Object.keys(fields)){
      const data=name==='passive'?passive(inputs,code,k):await active(code,k);
      save(join(root,name,code+'-'+k+'.json.gz'),{revision,data});
    }
    console.log(name,code);
  }
  assert.equal(sealed(),revision);
}

export function collect(root,name){
  const rows=[],versions=new Set();
  for(const k of Object.keys(fields))for(const {code}of cases){
    const {revision,data}=read(join(root,name,code+'-'+k+'.json.gz'));
    versions.add(revision);assert.equal(data.k,k);assert.equal(data.code,code);
    rows.push(data);
  }
  assert.equal(versions.size,1);
  const data={source:[...versions][0],name,rows};
  const metrics=summarize(data);
  const path=evidence+(name==='passive'?'U692b':'U692c')+'-fields.json.gz';
  save(path,{...data,metrics});
  for(const [k,m]of Object.entries(metrics))
    console.log(k,Object.values(m).filter(t=>typeof t==='number').join(' '));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,root,name,part,total,inputs]=process.argv;
  if(part==='collect')collect(root,name);
  else await run(root,name,Number(part),Number(total),inputs);
}
