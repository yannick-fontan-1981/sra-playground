// A deferred operation retains its purpose, not a stale command list.
// Observing another option is different from actually choosing one.
// Resume only against the same independently supported revision.
import {encoded as id} from './collections.mjs';
export class Deferred{
  #active=new Map();
  #tick=0;
  clear(){this.#active.clear();this.#tick=0}
  inspect({target,value,version,operation}){
    if([target,value,version,operation].some(t=>t==null))return;
    const item=this.#active.get(id([target,value,version,operation]));
    if(item)return {origin:item.origin,proof:item.proof,seen:item.seen,
      ...item.since&&{diverted:item.since,wait:this.#tick-item.stopped+1},
      ...item.resumed&&{resumed:item.resumed}};
  }
  execute(task,ref){
    if(ref==null)return;
    this.#tick++;
    const {target,value,version,operation,proof,visible,request}=task??{};
    const key=id([target,value,version,operation]);
    const invalidated=[];
    for(const [k,t] of this.#active){
      if(visible&&proof!=null&&t.target===id(target)&&version!=null&&t.revision!==id([value,version])){
        invalidated.push(t.origin);this.#active.delete(k);continue;
      }
      if(k!==key&&!t.since){t.since=ref;t.stopped=this.#tick}
    }
    if([target,value,version,operation,proof].some(t=>t==null))
      return invalidated.length?{invalidated}:undefined;
    let old=this.#active.get(key);
    if(!old&&request){
      old={origin:ref,target:id(target),revision:id([value,version]),proof,seen:0};
      this.#active.set(key,old);
    }
    if(!old)return invalidated.length?{invalidated}:undefined;
    const resumed=old.since;
    if(resumed){old.resumed=ref;delete old.since;delete old.stopped}
    old.seen++;
    return {origin:old.origin,...resumed&&{resumed},...invalidated.length&&{invalidated}};
  }
  result({target,value,version,operation},verified,ref){
    if(ref==null||typeof verified!=='boolean')return;
    const key=id([target,value,version,operation]);
    const task=this.#active.get(key);
    if(!task||task.since)return;
    this.#active.delete(key);
    return {origin:task.origin,proof:task.proof,seen:task.seen,verified,ref,
      ...task.resumed&&{resumed:task.resumed}};
  }
}
