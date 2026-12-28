// Two independent changes of description. The values are compared
// as names, never as numeric amounts. Forgetting both order and names
// leaves only the partition of multiplicities. It is a weaker claim.
import {invent,rename} from './contrast-laws.mjs';
const comparable=x=>typeof x==='string'||Number.isSafeInteger(x)||typeof x==='boolean';
export const views=['exact','namesFree','orderFree','bothFree'];

export function representations(values){
  if(!Array.isArray(values)||!values.length||!Array.from(values).every(comparable))return;
  const encoded=values.map(v=>JSON.stringify(v));
  const counts=new Map();
  for(const k of encoded)counts.set(k,(counts.get(k)??0)+1);
  return [values.slice(),rename(values),encoded.sort(),[...counts.values()].sort((a,b)=>a-b)];
}
function response(rows){
  const [strong,renamed,reordered,both]=rows;
  if(rows.some(t=>typeof t!=='boolean'))return {exact:null,implications:null};
  if(strong&&(!renamed||!reordered)||(renamed||reordered)&&!both)
    throw Error('A coarser description contradicted an exact equivalence');
  return {exact:strong,implications:Object.fromEntries(views.map((v,i)=>[v,rows[i]])),
    weaker:!strong&&both};
}
// Compile all and only the Boolean possibilities satisfying the
// implication order. No measured value enters this procedure.
export function theory(){
  const possible=[];
  for(const {row,id,properties:{distinct}} of invent()){
    if(distinct>2)continue;
    for(const polarity of [true,false]){
      const answers=row.map(k=>!!k===polarity);
      const [a,b,c,d]=answers;
      if(a&&(!b||!c)||(b||c)&&!d)continue;
      possible.push({id,answers});
    }
  }
  return possible;
}
// Call the very same comparison as in the original inquiry. Inputs
// are immutable. No projection is allowed to overwrite the exact result.
export function verifyViews({predicted,observed},verify){
  const expected=representations(predicted),real=representations(observed);
  if(!expected||!real)return response([null]);
  const results=expected.map((value,i)=>verify({predicted:value,observed:real[i]}));
  return response(results);
}
export function isolateViews({cases},isolate){
  // Project only the answer. Never omit a control, a counterexample
  // or a differing factor to manufacture an isolated intervention.
  const outputs=cases.map(t=>representations(t.observed));
  if(outputs.some(v=>!v))return;
  const results=views.map((_,j)=>isolate({cases:cases.map((t,i)=>({
    factors:t.factors,observed:outputs[i][j]}))}));
  return results[0].map(({i,j,factor},k)=>{
    const same=results.map(rows=>{
      const v=rows[k];
      if(!v||v.i!==i||v.j!==j||v.factor!==factor||typeof v.changed!=='boolean')throw Error('Changed controls');
      return !v.changed;
    });
    const equality=response(same);
    return {i,j,factor,changed:!equality.exact,equality};
  });
}
