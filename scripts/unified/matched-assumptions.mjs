// Sensitivity check: a common cap on proposals may still leave one
// generator with fewer distinct alternatives. Match the number of
// retained positions for each exercise before looking at any answer.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {library,generate,sources} from './assumption-comparison.mjs';
import {changedTerms,effectsOf} from '../../src/gsa/factors/argument-invention.mjs';
import {investigate} from './widening-inquiry.mjs';

export function balance(){
  const protocol=read(evidence+'U427b-protocol.json'),reference=read(evidence+'U427c-contrasts.json.gz').equal;
  const rows=library(),list=rows.map((q,i)=>{
    const memory=sources(rows,q).flatMap(t=>effectsOf(t.c.formula,t.first,t.second));
    const slate=generate(q.c.formula,q.first,memory,protocol,true);
    const slots=Math.min(...Object.values(slate).map(t=>t.kept.length));
    const equal=Object.fromEntries(protocol.arms.map(k=>{
      assert.equal(digest(slate[k].kept),reference.results[i].arms[k].proposals);
      return [k,slate[k].kept.slice(0,slots)];
    }));
    return {q,slots,equal};
  });
  const result={};
  for(const arm of protocol.arms){
    const counts={slots:0,abstentions:0,hit:0,terms:0,exact:0,selected:0};
    for(const {q,slots,equal}of list){
      const options=equal[arm];
      counts.slots+=slots;
      if(!slots){counts.abstentions++;continue}
      const outputs=options.map(t=>t.values);
      const witness=options.find(t=>digest(t.values)===digest(q.contrast));
      const choices=[q.expected,...outputs];
      const choice=investigate(q.c.method,choices,q.expected,q.contrast,0);
      if(choice!=null&&digest(choices[choice])===digest(q.contrast))counts.selected++;
      if(!witness)continue;
      counts.hit++;
      if(digest(changedTerms(q.first,witness.model))===digest(changedTerms(q.first,q.second)))counts.terms++;
      if(digest(witness.model)===digest(q.second))counts.exact++;
    }
    result[arm]=counts;
  }
  return {scope:'Post hoc cardinality control, no new trial. Keep only as many proposals per case as are present in all four earlier menus. An empty menu is a miss in every arm.',source:reference.frozen,n:rows.length,result};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=balance();
  console.log(JSON.stringify(r));
  if(process.argv[2])save(process.argv[2],r);
}
