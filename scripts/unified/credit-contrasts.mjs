// Secondary contrasts on the same sample. Equal weight for each
// universe and then each actual decision in that universe. A positive
// and a negative candidate must be available for a comparison.
import {read,evidence,save,digest} from './harness.mjs';
import {equivalentOpening,donorsFor} from './changed-use-audit.mjs';
import {assess,summarize} from './credit-use-audit.mjs';
import {effects} from '../../src/gsa/factors/changed-use.mjs';
import {combined,projections} from '../../src/gsa/factors/projected-relations.mjs';
import {induce,balanced} from '../../src/gsa/factors/induction.mjs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';

export function contrasted(games,metric,filter=()=>true){
  const trees={};
  for(const [k,vocabulary]of Object.entries({effects,projections,combined})){
    const baskets=[];
    for(const g of games){
      const cases=[];
      for(const t of g.tasks){
        const yes=[],no=[];
        for(const c of t.choices)if(filter(c))(c.marks[metric]?yes:no).push(c.masks[k]);
        if(yes.length&&no.length)cases.push({yes,no});
      }
      if(cases.length)baskets.push(balanced(cases));
    }
    trees[k]=induce(baskets,{vocabulary});
  }
  return trees;
}

export function redo(sample,dir){
  const games=sample.details.map(g=>({...g,basis:equivalentOpening(read(join(dir,g.code+'.json.gz')).examples[0].view)}));
  const sets={credit:['credit'],distinct:['distinct'],use:['activatedBeyond'],activation:['activated']};
  return Object.fromEntries(Object.entries(sets).map(([name,[metric]])=>{
    const series=games.map(g=>{
      const donors=donorsFor(games,g);
      const trees=contrasted(donors,metric);
      return {code:g.code,fold:g.fold,trees,
        tasks:g.tasks.map(q=>({code:g.code,...q,...assess(q,trees)}))};
    });
    const all=series.flatMap(g=>g.tasks);
    const groups=Object.fromEntries(Object.entries({all:()=>true,later:t=>t.later&&!t.seen,novel:t=>!t.seen,
      mixed:t=>t.mode==='mixed',click:t=>t.mode==='click',other:t=>t.mode==='other'}).map(([key,filter])=>[key,summarize(all.filter(filter))]));
    return [name,{groups,series}];
  }));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  const input=read(evidence+'U436b-uses.json.gz'),report=redo(input,dir);
  const summary={scope:'Secondary comparisons on the same development trials. Conditioning on variation in the candidate outcomes is allowed only for the other training groups.',input:digest(input),arms:{}};
  for(const [k,r] of Object.entries(report)){
    summary.arms[k]=r.groups;
    console.log(k,...Object.values(r.groups).map(q=>[q.total.credit.effects,q.total.credit.projections,q.total.credit.combined].join('/')));
  }
  save(evidence+'U436c-contrasts.json.gz',{summary,report});
  save(evidence+'U436c-contrasts.json',summary);
}
