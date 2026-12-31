import {pathToFileURL} from 'node:url';
import {campaign} from './sign-comparison.mjs';
import {save} from './harness.mjs';

export const inferred={reconstruct:true,align:true};
export const repaired={
  stable:{},boundary:{reconstruct:true},relation:{align:true},
  inferred,plain:{...inferred,direct:true},nearest:{reconstruct:true,aid:'method'},
  noCoupling:{...inferred,withdraw:['reasoning.constraints.inject']},
  noGoal:{...inferred,ignorePurpose:true},noHistory:{...inferred,forget:true},
  noResearch:{...inferred,immediate:true},split:{...inferred,bySplits:true},
  simple:{basic:true},assisted:{aid:'both'}
};

export function contrasts(){
  const list=[];
  function pair(name,change,a={},b={law:'class'}){
    for(const [id,delta]of [a,b].entries())list.push({
      pair:name,id,goal:'same',law:'one',arity:2,sign:1,marker:'first',
      values:[0,1,1,1],targets:[0,0,0,0],budget:4,...change,...delta});
  }
  pair('interruption',{broken:true,longer:true});
  pair('false-neighbour',{detached:true,distance:10,closer:true});
  pair('both-obstacles',{broken:true,longer:true,detached:true,distance:10,closer:true});
  pair('double-population',{detached:true,twin:true,values:[0,1,0,0],budget:1},{side:-1},{side:1});
  pair('equal-information',{values:[0,0,1,1],budget:2});
  return list;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const old=campaign({defs:repaired});
  const extra=campaign({defs:repaired,situations:contrasts()});
  save(process.argv[2],{old,extra});
  for(const [k,r]of Object.entries(old.arms)){
    const x=extra.arms[k];
    console.log(k,r.metrics.credits,r.metrics.actions,x.metrics.credits,x.metrics.actions,
      Object.values(x.contrasts).join('/'),x.metrics.peak);
  }
}
