// The index contains producers of a type of effect, never pairs of
// producers. A question, its refinements and all role bindings belong
// to one search. An unanswered question cannot certify impossibility.
import {encoded} from './collections.mjs';

export function effectIndex(forms){
  const producers=new Map();
  for(const form of forms){
    if(typeof form?.effect!=='string'||typeof form.ask!=='function')throw Error('Invalid effect form');
    if(!producers.has(form.effect))producers.set(form.effect,[]);
    producers.get(form.effect).push(form.ask);
  }
  return Object.freeze({
    types:producers.size,
    *ask(initial,scope,stats,{questions=64,answers=256}={}){
      const todo=[],seen=new Set(),commands=new Set();
      function add(need){
        const k=encoded(need);
        if(!need||typeof need.effect!=='string')throw Error('Unbound question');
        if(seen.has(k)){stats.shared++;return true}
        if(seen.size>=questions){stats.cut=true;return false}
        seen.add(k);todo.push(need);return true;
      }
      if(!add(initial))return;
      let used=0;
      for(const need of todo){
        stats.questions++;
        const methods=producers.get(need.effect);
        if(!methods){stats.unanswered++;continue}
        for(const produce of methods)for(const item of produce(need,scope)){
          if(++used>answers){stats.cut=true;return}
          stats.answers++;
          if(item.need){
            if(!add(item.need))return;
          }else if(item.command!=null){
            const k=encoded(item.command);
            if(commands.has(k)){stats.shared++;continue}
            commands.add(k);
            yield item.command;
          }else throw Error('Expected a means or a prerequisite');
        }
      }
    }
  });
}
export const requestCounts=()=>({shared:0,questions:0,unanswered:0,answers:0,cut:false});
