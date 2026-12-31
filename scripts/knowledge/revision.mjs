import {fileURLToPath} from 'node:url';
import {inspect} from './returns.mjs';
import {at,unit,move,key} from '../../src/gsa/factors/scene.mjs';
import {compilePremises} from '../../src/gsa/knowledge/premises.mjs';
import {reviewNeeds} from '../../src/gsa/knowledge/scope.mjs';

const catalog=compilePremises();
export function project(selection,command,before,library=catalog){
  if(!selection||!move(command.d))return;
  const items=[],diagnostics={spent:0,methods:[]};
  const {id,rights,observation}=before;
  for(const {p,size,now} of selection.group){
    const dest=at(p,unit[command.d],size),b=library.binding(id);
    b.record('selection',{selection:observation.rows[p[1]]?.[p[0]]===now,stride:size>0});
    b.record('input',{direction:observation.menu.includes(command.d),fixed:true,
      observe:rights.observe,predict:rights.predict});
    const {holder}=selection;
    if(observation.rows[holder.p[1]]?.[holder.p[0]]===holder.now)
      b.record('geometry',{occupied:key(dest)===key(holder.p)});
    const {items:[need],spent}=reviewNeeds(b,[{goal:'watch',from:id,until:id}],id,32-diagnostics.spent);
    diagnostics.spent+=spent;
    if(need.state!=='maintain')return {diagnostics};
    const method=need.answer.proof.premises.find(x=>x.key==='forecast').id;
    diagnostics.methods.push(method);
    items.push({expected:method==='method.hold'?p:dest,color:now});
  }
  return {items,diagnostics};
}

// Synthetic withdrawals are performed separately from replay. No future
// observations or examiner labels enter the projection.
export function perturb(){
  const b=catalog.binding();
  b.record('switch',{selection:true});
  b.record('command',{direction:true,fixed:true,observe:true,predict:true});
  b.record('size',{stride:true});
  b.record('holder',{occupied:true});
  const needs=['response','arrival','stationary','watch','compare'].map(goal=>({goal,from:1,until:2}));
  const see=t=>Object.fromEntries(reviewNeeds(b,needs,t).items.map(x=>[x.goal,x.state]));
  const defer=see(0),initial=see(1);
  b.withdraw('holder',['stationary','watch']);
  const hidden=see(1);
  b.record('vacated',{occupied:false});
  const moved=see(1);
  b.withdraw('switch',['response']);
  return {defer,initial,hidden,moved,lostControl:see(2),expired:see(3)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const run of inspect(project))console.log(run.group,JSON.stringify(run.rows));
  console.table(perturb());
}
