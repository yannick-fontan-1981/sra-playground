// A counterfactual is a read-only interpretation of the model acquired
// before the decision. No imagined scene, corroboration or success can
// reach either witness. Location and support must be rebound after each step.
import {scan} from './scene.mjs';
import {aftermath} from './functional-roles.mjs';
import {RelativeEdits} from './relative-edits.mjs';
import {future} from './situated-effects.mjs';
import {opKey} from './effects.mjs';

function reader(source,past){
  const copy=new RelativeEdits(source);
  copy.rules=source.rules;copy.tree=source.tree;copy.past=past;
  return copy;
}
export function imagine(s,source){
  const {here,anywhere}=source;
  return {s,fixed:reader(here,here.past),transfer:reader(anywhere,anywhere.past)};
}
export function stepView(current,c,{transfer=true}={}){
  const {s,fixed,transfer:wide}=current;
  const q=fixed.predict(s,c)??(transfer?wide.predict(s,c):undefined);
  if(!q)return;
  const rows=future(s.rows,q.changes);
  if(!rows)return;
  const next=scan(rows);
  const past=aftermath(s,next,c,fixed.past);
  const state={s:next,fixed:reader(fixed,past),transfer:reader(wide,past)};
  return {state,changes:q.changes,origin:q.path,transferred:q.transfer,
    support:q.rule.observed,score:q.score};
}
export function anticipatePath(s,model,sequence,options){
  const answers=[];
  let state=imagine(s,model);
  for(const c of sequence){
    const z=stepView(state,c,options);
    if(!z)break;
    state=z.state;
    answers.push(z);
  }
  return answers;
}

const seal=({s,fixed})=>JSON.stringify([s.rows.map(r=>String.fromCharCode(...r)),
  fixed.past?.actor?.signature,fixed.past?.authority]);
export function reachable(s,model,commands,{depth=4,limit=48,transfer=true,stop}={}){
  const root={state:imagine(s,model),path:[],depth:0};
  const queue=[root],seen=new Set([seal(root.state)]),open=[];
  let tested=0,cut=false,loops=0,matched=0;
  for(const a of queue){
    if(a.depth>=depth)continue;
    const distinct=new Map(commands(a.state.s,a).map(c=>[opKey(c),c]));
    for(const c of distinct.values()){
      if(tested>=limit){cut=true;break}
      tested++;
      const z=stepView(a.state,c,{transfer}),path=a.path.concat(c);
      if(!z){open.push({source:a,c,path});continue}
      matched++;
      const stamp=seal(z.state);
      if(seen.has(stamp)){loops++;continue}
      seen.add(stamp);
      const next={state:z.state,path,depth:path.length,edge:z,previous:a};
      queue.push(next);
      if(stop?.(next))return {queue,open,tested,cut,loops,matched,reached:next};
    }
    if(cut)break;
  }
  return {queue,open,tested,cut,loops,matched};
}
