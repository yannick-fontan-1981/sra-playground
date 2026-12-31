// Reuse all the same unlabelled episodes for every target. No choice
// of donor (including a leave-one-out choice) is made by the examiner.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {read,save} from './indicator-transfer.mjs';
import {fingerprint} from './indicator-study.mjs';
import {exercise,rules} from './history-study.mjs';
import {openings,distance} from './history-world.mjs';
import {ceiling} from './history-ceiling.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
export const budgets=Array.from({length:17},(_,i)=>i+2);
export function sources(){
  const prior=read('docs/unified/evidence/U713b-history.json.gz');
  const rows=prior.examples.map(t=>t.arms.use.memory);
  assert.equal(fingerprint(rows),'503f93971fcd0ee2ecb20d16c60a2a347a48a63e246923c85200594fccb3688b');
  return rows;
}
export function arms(historyBank){
  const mode=historyChoice=>({historyBank,historyChoice});
  return {
    cold:{},pooled:{historyBank},direct:{historyBank,direct:true},
    generated:{historyBank:[],enumerateHistory:true},
    one:mode('protectOne'),reserve:mode('reserve'),noLinks:mode('compare'),
    noDeadline:mode('noDeadline'),information:mode('split'),immediate:mode('immediate'),
    least:mode('near'),ignore:{historyBank,ignoreHistoryFeedback:true},
    positive:{historyBank,positiveOnly:true},noInduction:{historyBank,withdraw:['reasoning.induction.context']}
  };
}
export const stable=({log,stamps,...r})=>r;
export function timings(runs){
  const values=runs.flatMap(t=>t.stamps);
  return [0,1,2].map(i=>{
    const v=values.map(t=>t[i]).sort((a,b)=>a-b);
    const [p50,p95,max]=[.5,.95,1].map(p=>v[Math.ceil(v.length*p)-1]);
    return {n:v.length,p50,p95,max,total:v.reduce((n,t)=>n+t,0)};
  });
}

function identify(run,paths,decisions,rule){
  let path,prev=[],remaining=run.budget;
  for(const {before:b,after:a}of run.log){
    const state=JSON.stringify([b.visible,prev,remaining--]);
    const choice=JSON.stringify(b.command??null);
    if(decisions.has(state))assert.equal(choice,decisions.get(state));
    decisions.set(state,choice);
    if(!b.command)break;
    const p=b.application;
    if(!path)path=b.plan.slice();
    assert.deepEqual(b.plan,path);
    assert.equal(p.to,path[0]);
    assert.equal(p.request,p.role===1?p.from:p.to);
    assert.equal(p.request===p.from||p.request===p.to,true);
    if(!prev.length)paths.add(JSON.stringify([p.from,...path]));
    const moved=a.credit||a.reply.history?.effect===1;
    if(p.selected){
      const z=p.selected;
      assert.equal(z.forecast.length,z.live.length);
      for(const [i,w]of z.live.entries()){
        const suffix=z.prefix.concat(p.role).join('').endsWith(w.join(''));
        assert.equal(z.forecast[i],Number(suffix));
        if(w.join('')===rule)assert.equal(moved,suffix);
      }
    }
    if(moved)path.shift();
    prev.push([b.command,a.visible]);
  }
}

export function produce(){
  const [,model]=openings(),examples=sources(),settings=arms(examples);
  const groups=[];
  for(const budget of budgets){
    const trials=[],limits=ceiling(rules,distance(model),budget),routes=new Set();
    for(const arm of Object.keys(settings)){
      const seen=new Map();
      for(const rule of rules){
        const result=exercise(model,rule,budget,settings[arm],true);
        identify(result,routes,seen,rule);
        const {log,...run}=result;
        trials.push({arm,rule,run});
      }
    }
    assert.equal(routes.size,1);
    const path=JSON.parse([...routes][0]);
    assert.equal(path.length-1,distance(model));
    groups.push({budget,path,limits,trials});
  }
  return {model,examples,groups};
}
export function audit({model,examples,groups}){
  assert.deepEqual(examples,sources());
  assert.deepEqual(model,openings()[1]);
  assert.deepEqual(groups.map(g=>g.budget),budgets);
  const names=Object.keys(arms(examples)),rows=[];
  const all=groups.flatMap(g=>g.trials);
  for(const {budget,limits,trials,path}of groups){
    assert.equal(path[0],model.start);
    assert.equal(path.at(-1),model.goal);
    assert.equal(path.length-1,distance(model));
    assert.deepEqual(limits,ceiling(rules,path.length-1,budget));
    assert.equal(trials.length,names.length*rules.length);
    const line={budget,ceiling:limits.possible};
    for(const arm of names){
      const group=trials.filter(t=>t.arm===arm);
      assert.deepEqual(group.map(t=>t.rule),rules);
      const score=group.filter(t=>t.run.credit).length;
      assert(score<=limits.possible);
      for(const {rule,run}of group){
        assert(run.peak<=32&&run.commands.length<=budget&&run.budget===budget);
        if(arm==='direct'){
          const alt=trials.find(t=>t.arm==='pooled'&&t.rule===rule).run;
          for(const key of ['credit','commands','memory','roles','spent'])assert.deepEqual(run[key],alt[key]);
        }
      }
      line[arm]=score;
    }
    rows.push(line);
  }
  const pairs=names.map(arm=>{
    const runs=all.filter(t=>t.arm===arm).map(t=>t.run);
    const pooled=all.filter(t=>t.arm==='pooled').map(t=>t.run);
    const count=f=>runs.filter((r,i)=>f(r,pooled[i])).length;
    return {arm,n:runs.length,credit:count(r=>r.credit),gestures:runs.reduce((s,r)=>s+r.commands.length,0),
      gained:count((r,t)=>t.credit&&!r.credit),lost:count((r,t)=>r.credit&&!t.credit),
      changed:count((r,t)=>r.roles!==t.roles),cuts:runs.reduce((s,r)=>s+r.cuts,0),
      branches:Math.max(...runs.map(r=>r.peak)),timeUs:timings(runs)};
  });
  return {n:all.length,gestures:pairs.reduce((s,t)=>s+t.gestures,0),rows,pairs};
}

export function trace(bundle,budget,rule,arm){
  const {groups,examples,model}=bundle;
  const expected=groups.find(t=>t.budget===budget).trials.find(t=>t.rule===rule&&t.arm===arm);
  const x=exercise(model,rule,budget,arms(examples)[arm],true);
  assert.deepEqual(stable(x),stable(expected.run));
  return x;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,name,budget,rule,arm]=process.argv.slice(2);
  if(op==='run'){
    assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
    const bundle={sha:git('rev-parse','HEAD'),...produce()};
    const report=audit(bundle);
    save(name,{...bundle,report});
    console.log(report.n,report.gestures);
  }else if(op==='check'){
    const data=read(name);
    assert.deepEqual(audit(data),data.report);
    console.table(data.report.rows);console.table(data.report.pairs.map(({timeUs,...v})=>v));
  }else{
    assert.equal(op,'trace');
    console.log(JSON.stringify(trace(read(name),Number(budget),rule,arm)));
  }
}
