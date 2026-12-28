// A relative address, an object class and its last change are
// complementary descriptions. They share the same local observation.
import {measure,vocabulary} from './comparisons.mjs';
import {key} from './scene.mjs';
import {features,predict,checkTree} from './induction.mjs';
import {predicates,perspective,address} from './action-evidence.mjs';
import {links,continuation,linkMask} from './action-chains.mjs';

export const vocabularies={shape:features,structure:vocabulary,point:predicates,chain:links};
export function targetClasses(scene,previous,projection){
  const seq=previous&&continuation(previous.scene,previous.p,scene);
  const view=seq?.view??perspective(scene);
  const {parts}=projection??measure(scene);
  const table=new Map();
  for(const [i,t]of scene.objects.entries()){
    const [shape,structure]=parts[i];
    const point=address(view,t.point);
    const chain=seq&&linkMask(seq,t.point);
    table.set(key(t.point),{shape,structure,point,...chain!=null&&{chain}});
  }
  return table;
}
export function validateClasses(models){
  if(!models||Object.keys(models).sort().join()!==Object.keys(vocabularies).sort().join())throw Error('Unexpected classes');
  for(const [name,vocab]of Object.entries(vocabularies))checkTree(models[name],vocab);
  return models;
}
export function scoreClasses(input,model,proof){
  let sum=0,n=0;
  for(const [name,vocabulary]of Object.entries(vocabularies)){
    const facts=input[name];
    if(facts==null)continue;
    const path=proof&&[];
    const belief=predict(model[name],facts,path,vocabulary);
    if(proof)proof.push({name,belief,path});
    sum+=belief;n++;
  }
  return n?sum/n:.5;
}
