import {aligned,consequence} from './diagram-effects.mjs';
import {unit} from './scene.mjs';
import {finance} from './route-finance.mjs';

// Distinguish logical sites, physical buttons and a response away from them.
export function transcription(panel,card,order){
  const map=card.keys.map(k=>({site:[k%panel.w,Math.floor(k/panel.w)],source:panel.keys[k].source}));
  return {map,form:card.id,scale:[...card.step,...panel.step],order:order.slice()};
}
export function contrastDrawing(past,trial){
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const out=[];
  for(const earlier of past){
    if(earlier.context!==trial.context||earlier.form!==trial.form)continue;
    const difference=['scale','order','cleared'].filter(k=>!same(trial[k],earlier[k]));
    if(difference.length!==1)continue;
    out.push({factor:difference[0],change:!same(earlier.response,trial.response),
      before:earlier.response,after:trial.response});
  }
  return out;
}
export function readDrawing(history,g,after,stroke,cleared){
  const card=stroke.plan.issue.card,context=stroke.state;
  const strokeOrder=stroke.order?.ordered??card.keys;
  const drawing=transcription(g.panel,card,strokeOrder);
  const response=consequence(g,after)??null;
  const trial={...drawing,context,cleared,response};
  const tests=contrastDrawing(history,trial);
  history.push(trial);if(history.length>32)history.shift();
  return {drawing,cleared,response,tests};
}
// Explore *poses*, including orientation. A clear ray alone need not
// correspond to an accessible emission point.
export function emitters(start,target,directions,stride,fits,line,depth=24,limit=384){
  const open=[{p:start,steps:0}],seen=new Set();
  const key=p=>[p.x,p.y,p.d].join('/');
  seen.add(key(start));
  let cut=false;
  for(const {p,steps}of open){
    if(aligned(p,target)&&line(p))return {pose:p,steps,examined:seen.size};
    if(steps>=depth){cut=true;continue}
    for(const d of directions){
      const [dx,dy]=unit[d],n=stride(p,d);
      const q={...p,x:p.x+n*dx,y:p.y+n*dy,d};
      const id=key(q);
      if(seen.has(id)||!fits(q))continue;
      if(seen.size>=limit){cut=true;continue}
      seen.add(id);open.push({p:q,steps:steps+1});
    }
  }
  return {cut,examined:seen.size};
}
export function resizeContrast(a,b,target,directions,stride,fits,line,depth){
  const run=(s,scale)=>emitters(s,target,directions,(_,d)=>stride(scale,d),fits,line,depth);
  return {initial:run(a,a),sizeOnly:run(b,a),resized:run(b,b),
    steps:directions.map(d=>[d,stride(a,d),stride(b,d)])};
}
// Hold the path fixed. Suppress one access bit or one receipt once.
// Never silently treat a missing projection as a successful intervention.
export function products(start,path,budget){
  const account=budget&&finance(path,budget);
  return path.flatMap(({edge},j)=>{
    const before=j?path[j-1].edge.state:start;
    const opened=(edge.state.open??0)&~(before.open??0);
    const items=account?.receipts.find(r=>r.j===j)?.items.filter(t=>t.gained>0)??[];
    return !opened&&!items.length?[]:[{j,opened,items}];
  });
}
export function dependency(path,product,project,budget){
  const {j,opened,items}=product,access=[],receipts=[];
  for(let bits=opened;bits;bits&=bits-1){
    const bit=bits&-bits;
    let state={...path[j].edge.state,open:path[j].edge.state.open&~bit},lostAt;
    for(let k=j+1;k<path.length;k++){
      const next=project(path[k].command,state);
      if(!next){lostAt=k;break}
      state=next.state;
    }
    access.push({bit,lostAt});
  }
  for(const t of items){
    const offers=budget.offers.map((o,i)=>i===t.i?{...o,value:0}:o);
    const {unsupportedAt,remaining}=finance(path,{...budget,offers});
    receipts.push({index:t.i,unsupportedAt,remaining});
  }
  return {j,access,receipts};
}
export function drawingChecks(start,path,moves,operators,g,memory,fits,line,budget){
  const project=(command,s)=>operators.find(op=>op.command===command)?.project(s);
  const outcomes=products(start,path,budget);
  const replayable=path.every(({command},i)=>project(command,i?path[i-1].edge.state:start));
  const dependencies=replayable?outcomes.slice(0,16).map(t=>dependency(path,t,project,budget)):[];
  const poses=[];
  for(const [i,{command,edge}]of path.entries()){
    if(command.kind!=='extent'||poses.length>=4)continue;
    const next=path.slice(i+1).find(t=>t.command.card)?.command;
    if(next?.kind!=='release')continue;
    const which=g.links.findIndex(t=>t.at===next.at);
    if(which<0)continue;
    const a=i?path[i-1].edge.state:start,b=edge.state;
    poses.push(resizeContrast(a,b,next.at,moves.map(t=>t.command.d),
      (p,d)=>memory.stride(p,d),fits,p=>line(p,next.at,which),Math.min(24,path.length-i)));
  }
  return {poses,outcomes,replayable,dependencies};
}
