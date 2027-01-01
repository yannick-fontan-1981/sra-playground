// An intra-game, conditional relation. No identifier, action, project,
// absolute position, task count, score or time is in the message.
import {acceptMotion} from './motion-message.mjs';

function reject(){throw Error('Unbound access relation')}
function fields(x,required){
  if(!x||Object.getPrototypeOf(x)!==Object.prototype||
    Object.keys(x).sort().join(' ')!==required)reject();
}
const integer=(s,n)=>/^(?:0|[1-9][0-9]*)$/.test(s)&&Number(s)<n;
function sign(x,d){
  if(typeof x!=='string'||x.length>5+d*d*4)reject();
  const [tone,mask,...more]=x.split('/');
  if(!integer(tone,256)||!mask||more.length)reject();
  const cells=mask.split('.');
  if(!cells.every((s,i)=>integer(s,d*d)&&(!i||+s>+cells[i-1])))reject();
  return Number(tone);
}
function tile(x,d){
  if(typeof x!=='string'||x.length>d*d*4)reject();
  const rows=x.split('/');
  if(rows.length!==d||rows.some(r=>{
    const p=r.split('.');
    return p.length!==d||p.some(y=>!integer(y,256));
  }))reject();
}

export function acceptAccess(x){
  fields(x,'actor cargo conversion mark motion passage stride');
  const {actor,cargo,conversion,mark,passage,stride:d}=x;
  if(!Number.isSafeInteger(d)||d<2||d>24)reject();
  const tone=sign(actor,d);
  sign(cargo,d);sign(mark,d);
  if(new Set([actor,cargo,mark]).size!==3)reject();
  const motion=acceptMotion(x.motion);
  if(motion.population.length!==1||motion.effects.length!==1)reject();
  const law=motion.effects[0];
  if(law.sign!==tone||law.area!==null||law.range!==null||law.chain!==null)reject();
  if(!conversion&&!passage)reject();
  for(const change of [conversion,passage]){
    if(change===null)continue;
    fields(change,'after before');
    tile(change.before,d);tile(change.after,d);
    if(change.before===change.after)reject();
  }
  if(conversion&&passage&&conversion.before===passage.before)reject();
  const copy=y=>y&&Object.freeze({before:y.before,after:y.after});
  return Object.freeze({stride:d,actor,cargo,mark,motion,conversion:copy(conversion),passage:copy(passage)});
}