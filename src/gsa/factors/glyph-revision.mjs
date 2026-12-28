// Compare the same commands over all interpretations still consistent
// with the measurements. Do not vote by multiplicity of past histories.
import {sameEncoding as equal} from './collections.mjs';
import {Rates,Reserves,quantityModel,signsForChoice} from './rates.mjs';
import {separate} from './emergent-units.mjs';
import {assignment} from './glyph-contexts.mjs';
import {horizon,advance} from './horizon.mjs';
import {admissible} from './tides.mjs';

const id=JSON.stringify;
const everySame=xs=>xs.length&&xs.every(t=>t!=null&&equal(t,xs[0]));

export function continued(history,options,unit,bind,g,left,avoid){
  const rivals=history.result?.answers;
  if(history.exhausted||!rivals?.length||rivals.length>24)return;
  const models=rivals.map(row=>{
    const read=(raw,turn)=>{
      const scene=bind(raw,assignment(row,turn));
      return unit?separate(scene,unit):scene;
    };
    const scene=read(g,Infinity),book=new Rates(options);
    let last;
    for(const {g,turn,i,next,context}of history.samples){
      if(context!==last)book.study.orders?.boundary();
      last=context;
      const before=read(g,turn),after=read(next,turn);
      book.see(before,i,undefined,after);
    }
    if(history.fresh)book.study.orders?.boundary();
    return {scene,book};
  });
  const choices=models.map(({scene,book})=>{
    const problem=quantityModel(scene,book);
    const reader=new Reserves(options);
    reader.book=book;
    const normal=reader.propose(undefined,scene.directions,left,{...scene});
    return scene.directions.map((d,i)=>{
      const first=problem?.sequence[0].find(t=>t.i===i);
      const values=first&&advance(problem.state,first).values;
      const safe=values&&admissible(values,scene.limits);
      const path=safe&&left>=scene.choices.length&&scene.choices.length<=32&&
        horizon(problem.state,[[first],...problem.sequence.slice(1)]);
      return {i,safe,values,plan:path?.choice?.map(t=>t.i),preferred:normal?.command.d===d};
    });
  });
  const proposals=g.directions.flatMap((d,i)=>{
    if(avoid?.has(i))return [];
    const cases=choices.map(m=>m[i]);
    if(cases.every(t=>t.safe===false))return [];
    const unique=[...new Map(cases.map(t=>[id(t),t])).values()];
    const plans=unique.filter(t=>t.plan).length/unique.length;
    const safe=unique.filter(t=>t.safe).length/unique.length;
    const unsafe=unique.filter(t=>t.safe===false).length/unique.length;
    const recommended=unique.filter(t=>t.preferred).length/unique.length;
    const separates=new Set(unique.filter(t=>t.values).map(t=>id(t.values))).size;
    const certain=everySame(cases.map(t=>t.values));
    return [{i,cases,plans,safe,unsafe,recommended,separates,projection:certain?cases[0].values:undefined}];
  });
  proposals.sort((a,b)=>b.plans-a.plans||b.safe-a.safe||a.unsafe-b.unsafe||
      b.recommended-a.recommended||b.separates-a.separates);
  const choice=proposals[0];
  if(!choice)return;
  const {i,projection}=choice;
  const evidence=models.map(({scene,book})=>signsForChoice(scene,i,book));
  const used=evidence[0].filter((t,j)=>everySame(evidence.map(items=>items[j])));
  const proof={law:'viability',phase:'revision',selection:i,values:g.values,limits:g.limits,
    remaining:g.choices.length,used,projection,winning:choice.plans===1,
    correspondence:{alternatives:history.last,proposals,evidence}};
  return {command:{d:g.directions[i]},projection,proof,terminal:proof.winning&&g.choices.length===1,
    utility:2+Math.log2(1+g.choices.length)+Number(proof.winning)};
}
