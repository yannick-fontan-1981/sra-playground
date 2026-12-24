// Evaluator only. Pair questions frozen before execution with the observed
// projections from the subsequent public return. No aggregate count is a
// certificate that the complete world (or any particular law) is understood.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,save,check,sum,digest,totals} from './harness.mjs';
import {inspect} from './panel.mjs';

const empty=()=>({yes:0,no:0,unresolved:0});
const inc=(a,condition)=>a[condition===null?'unresolved':condition?'yes':'no']++;
const unique=x=>[...new Set(x)];
const file='docs/unified/distillation/';
const catalogue=new Set(Object.keys(read(file+'worlds.json').cases));

export function pairedResults(row,packet){
  const r=packet.receipt,d=r.unified.decisions;
  check(row);
  const verified=inspect(packet);
  assert.equal(verified.hash,row.hash);
  assert.equal(digest(d),row.audit);
  const levels=row.cost.map((cost,i)=>({level:i+1,won:i<row.won,cost,
    selected:{},host:{},observed:0,checks:empty(),reused:0,byLaw:{},bySignal:{}}));
  const first=[],witnesses=[];
  for(const [i,ticket] of d.entries()){
    const step=row.steps[i],level=levels[step.level-1];
    if(typeof step.action==='string'){
      assert(ticket.restoration&&ticket.modelReceipt.method===step.action);
      const host=level.host[step.action]??={issued:0,matched:0};
      host.issued++;
      host.matched+=Number(ticket.modelReceipt.exact);
      continue;
    }
    const issued=ticket.modeling?.questions??[],reviews=ticket.modelReceipt?.reviews??[];
    assert.equal(issued.length,reviews.length);
    for(const [index,request] of issued.entries()){
      const answer=reviews[index],name=request.program;
      assert.equal(answer.program,name);
      assert.equal(answer.participated,request.own);
      if(request.own){
        assert.equal(ticket.strategy,name);
        level.selected[name]=(level.selected[name]??0)+1;
      }else level.observed++;
      assert.equal(answer.results.length,request.questions.length);
      for(const [j,q] of request.questions.entries()){
        const a=answer.results[j];
        assert.equal(a.claim,q.claim);
        assert.equal(a.relation,q.relation);
        if(a.matched!==null)assert(a.proof);
        const match=a.matched;
        inc(level.checks,match);
        if(q.prior)level.reused++;
        inc(level.bySignal[q.relation]??=empty(),match);
        for(const law of q.laws){
          const aggregate=level.byLaw[law]??={...empty(),chosen:0};
          inc(aggregate,match);
          if(request.own)aggregate.chosen++;
        }
        if(!first.some(w=>w.level===step.level&&w.program===name&&w.relation===q.relation&&
          w.matched===match&&!!w.prior===!!q.prior)){
          const point={level:step.level,program:name,ticket:ticket.ticket,relation:q.relation,
            predicted:q.expected,observed:a.actual,matched:match,prior:q.prior,
            proof:a.proof,source:ticket.source,after:ticket.after,claim:q.claim};
          first.push(point);
        }
      }
    }
    witnesses.push({ticket:ticket.ticket,level:step.level,source:ticket.source,after:ticket.after,
      issued,reviews,choice:ticket.modeling?.question,strategy:ticket.strategy,outcome:ticket.outcome});
  }
  const reviews=read(file+'cases/'+row.code+'.json').reviews.map(({law,status,levels:scope},i)=>{
    const trace=levels.filter(v=>scope.includes(v.level)&&v.byLaw[law]);
    return {index:i+1,law,teacherStatus:status,scope,asked:trace.map(v=>v.level),
      checked:trace.filter(v=>v.byLaw[law].yes+v.byLaw[law].no>0).map(v=>v.level),
      remaining:scope.filter(l=>!trace.some(v=>v.level===l&&v.byLaw[law].yes+v.byLaw[law].no))};
  });
  const selected=sum(levels,t=>sum(Object.values(t.selected)));
  return {report:{code:row.code,view:row.view,finished:row.finished,won:row.won,selected,
      cost:row.steps.length,policy:row.policy,summary:r.unified.knowledge?.modeling?.programs,
      methods:row.methods,levels,reviews,first},
    evidence:{trajectory:row,witnesses}};
}

export function audit(directories){
  const entries=[],details=[];
  for(const path of directories){
    const panel=read(join(path,'panel.json.gz')), proof=read(join(path,'checked.json.gz'));
    const rows=panel.rows.filter(g=>catalogue.has(g.code));
    assert.equal(rows.length,panel.rows.length);
    for(const row of rows){
      const tested=proof.runs.find(g=>g.view===row.view&&g.code===row.code);
      assert(tested);
      assert.equal(tested.hash,row.hash);
      assert.equal(tested.count,row.steps.length);
      assert.equal(tested.won,row.won);
      const {report,evidence}=pairedResults(row,read(join(path,row.code+'.json.gz')));
      entries.push(report);
      details.push({...evidence,replay:tested});
    }
  }
  assert.equal(unique(entries.map(x=>[x.policy,x.view,x.code].join('/'))).length,entries.length);
  const stats={};
  for(const run of unique(entries.map(r=>r.policy+'/'+r.view))){
    const list=details.map(t=>t.trajectory).filter(r=>run===r.policy+'/'+r.view);
    stats[run]=totals(list);
  }
  return {stats,entries,details};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [output,...paths]=process.argv.slice(2);
  assert(paths.length&&output.endsWith('.gz'));
  const report=audit(paths);
  save(output,report);
  console.log(report.stats);
}
