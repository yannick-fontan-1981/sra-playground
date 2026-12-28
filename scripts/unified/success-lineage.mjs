// Attribution audit for the fixed winning cohort. A live module in the
// same game is weaker evidence than a witnessed prediction. Keep the
// resolution of the two reporting systems explicit.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {readJournal,journal} from './hid-review.mjs';
import {course,archive} from './teaching-sources.mjs';
import {repetitionEvidence} from './success-repetitions.mjs';

const folder='docs/unified/distillation/';
const path=evidence+'U215c-lineage.json.gz';
const counts=values=>Object.fromEntries(Object.entries(Object.groupBy(values,t=>t)).map(([k,rows])=>[k,rows.length]));
const distinct=xs=>[...new Set(xs)].sort();
function corrected(links){
  const {visits,summary}=repetitionEvidence();
  assert(visits.some(t=>t.credit.join()==='true,false,true'));
  assert(visits.every(t=>t.forecasts[1].join()==='alternating'));
  const codes=distinct(summary.filter(t=>t.active&&t.probes).map(t=>t.code));
  assert.equal(codes.length,1);
  const [code]=codes;
  const row=links[code].links.find(t=>t.relation==='residual');
  assert.equal(row.model,'excluded');
  // A corrected hypothesis never mutates the original rejection.
  const rules=new Set(['manque','fini']);
  return {applies:(c,name,link)=>c===code&&rules.has(name)&&link===row,
    files:['scope-study','setting-study','setting-pairs'],evidence:digest(visits)};
}

export function lessons(rows,links){
  const from=corrected(links);
  return rows.map(({code,history,actions,levels})=>{
    const items=links[code].links;
    let events,records;
    const guided=history.format==='guided';
    if(guided){
      const log=readJournal(journal(code));
      assert.equal(log.proof,history.proof);
      records=items.map(t=>({name:t.relation,unit:[t.index]}));
      const revisions=log.events.filter(t=>t.type==='revision');
      events=log.events.filter(t=>t.type==='assessment').map((t,i)=>{
        assert.equal(t.prediction,revisions[i].proof);
        return {name:revisions[i].rule,verdict:t.verdict};
      });
    }else{
      const book=read(course+code+'.json');
      const packet=read(archive+'decisions/'+code+'.json.gz');
      assert.equal(packet.summary.proof,history.proof);assert.equal(packet.head.script,digest(book));
      records=Object.entries(book.rules).map(([name,r])=>({name,unit:r.unit}));
      events=packet.events.map(({proposal,assessment,revision})=>{
        assert.equal(revision.rule,digest(book.rules[proposal.role]));
        return {name:proposal.role,verdict:assessment.status};
      });
    }
    assert.equal(events.length,actions);assert.equal(records.length,history.distinctions);
    const used=Object.groupBy(events,t=>t.name);
    const rules=records.map(({name,unit})=>{
      const trials=used[name];
      assert(trials?.length&&unit.length);
      const references=unit.map(i=>{
        const link=items.find(t=>t.index===i);
        assert(link);
        if(link.model!=='excluded')return {index:i};
        assert(from.applies(code,name,link));
        return {index:i,correction:from.evidence,files:from.files};
      });
      return {name,references,events:trials.length,verdicts:counts(trials.map(t=>t.verdict))};
    });
    const units=items.filter(t=>t.model!=='excluded');
    assert(units.every(t=>rules.some(r=>r.references.some(v=>v.index===t.index))));
    assert.equal(sum(rules,r=>r.events),actions);
    return {code,guided,levels,actions,accepted:units.length,rules};
  });
}

export function linkEvidence(){
  const progress=read(evidence+'U211-progress.json');
  const links=read(folder+'common-review.json');
  const tasks=lessons(progress.rows,links);
  const byReview=new Map(progress.changes.map(t=>[t.ref,t]));
  const rows=tasks.map(row=>{
    const units=links[row.code].links.flatMap(t=>{
      if(t.model==='excluded')return [];
      return ['model','principle'].map(kind=>{
        const changed=byReview.get([row.code,t.index,kind].join('/'));
        if(!changed)assert.equal(t[kind],'full');
        const files=distinct([...t.modules,...changed?.files??[]]);
        assert(files.length);
        return {index:t.index,kind,files,relation:t.relation,revision:!!changed};
      });
    });
    return {...row,units};
  });
  const rules=rows.flatMap(t=>t.rules);
  const files=rows.flatMap(t=>distinct(t.units.flatMap(r=>r.files)));
  const cited=Object.entries(counts(files));
  const corrections=rules.filter(t=>t.references.some(u=>u.correction));
  const summary={games:rows.length,levels:sum(rows,t=>t.levels),decisions:sum(rows,t=>t.actions),
    guided:sum(rows.filter(t=>t.guided),t=>t.rules.length),
    symbolic:sum(rows.filter(t=>!t.guided),t=>t.rules.length),
    units:sum(rows,t=>t.units.length),rules:rules.length,references:sum(rules,t=>t.references.length),
    corrected:corrections.length,correctionDecisions:sum(corrections,t=>t.events),
    cited:cited.length,citedInSeveral:cited.filter(([,n])=>n>1).length};
  return {source:digest(progress),summary,rows};
}
if(import.meta.main){
  const result=linkEvidence();
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(read(path),result);
  console.log(result.summary);
}
