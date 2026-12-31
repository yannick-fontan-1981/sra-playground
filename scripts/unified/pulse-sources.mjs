import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {inferCondition,consolidate} from '../../src/gsa/knowledge/atlas/condition-induction.mjs';
import {families,channels,digest} from './pulse-draw.mjs';
import {attempt,replay,archive} from './pulse-attempt.mjs';

const source=Object.freeze({flow:'lag',signs:'record',lag:'signs',record:'flow'});
const pooled=f=>families.filter(k=>k!==f);

export function prepare(spec){
  const bank=archive(),runs=[],rotations=[],atlas=compileAtlas();
  let replayed=0;
  const trial=(compact,x,expect)=>{
    const world={...x.world,compact};
    const result=attempt({world,style:x.style,name:'induce',bank,expect});
    replayed+=replay(world,x.style,result,bank);
    runs.push({compact,...x,result});
  };
  const examples=(rotation,split)=>runs.filter(x=>x.compact===rotation.compact&&
    x.split===split&&rotation.donors.includes(x.family));
  const samples=(r,k)=>examples(r,k).flatMap(x=>x.result.samples);
  for(const compact of channels){
    const train=spec.inputs.filter(t=>t.split==='induce');
    for(const x of train)trial(compact,x);
    for(const target of families)for(const kind of ['pooled','single']){
      const donors=kind==='pooled'?pooled(target):[source[target]];
      if(donors.includes(target))throw Error('Contaminated source');
      const r={target,kind,compact,donors},rows=samples(r,'induce');
      const q=account(atlas);
      const fit=inferCondition(rows,q);
      if(digest(fit)!==digest(inferCondition(rows)))throw Error('Direct fit mismatch');
      r.sourceSeal=bank.stamp({fit,training:digest(rows),calls:q.records,cost:q.cost});
      rotations.push(r);
    }
    for(const x of spec.inputs.filter(t=>t.split==='challenge')){
      const active=rotations.filter(r=>r.compact===compact&&r.donors.includes(x.family));
      const forecasts=active.map(r=>bank.read(r.sourceSeal).fit.relation);
      // Some rotations may be fitted by the same evidence. Their
      // forecasts are identical; pin the position on the episode as well.
      trial(compact,x,forecasts);
      runs.at(-1).expect=active.map(r=>r.sourceSeal);
    }
    for(const r of rotations.filter(r=>r.compact===compact)){
      const support=samples(r,'induce'),challenge=samples(r,'challenge');
      const q=account(atlas);
      const result=consolidate(support,challenge,q);
      if(digest(result)!==digest(consolidate(support,challenge)))throw Error('Direct control mismatch');
      const all=examples(r,'challenge');
      if(result.fit.relation){
        let i=0;
        for(const e of all){
          const j=e.expect.indexOf(r.sourceSeal);
          if(j<0)throw Error('Untested source');
          for(const item of e.result.samples){
            const {challenge:probe}=bank.read(e.result.steps[item.at-1].pre);
            if(probe.expect[j]!==result.predictions[i++]||digest(item.inputs)!==digest(probe.inputs))
              throw Error('Retrospective prediction mismatch');
          }
        }
      }
      if(digest(result.fit)!==digest(bank.read(r.sourceSeal).fit))throw Error('Changed prior');
      r.admission=bank.stamp({result,calls:q.records,cost:q.cost});
      r.memory=result.memory;
    }
  }
  return {runs,rotations,replayed,bank};
}
