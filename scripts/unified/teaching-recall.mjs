import assert from 'node:assert/strict';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {figuresOn,meters} from '../../src/gsa/factors/glyphs.mjs';
import {recall,progress,memoryField} from '../../src/gsa/factors/symbols-in-use.mjs';
import {Contrasts} from '../../src/gsa/factors/reentry.mjs';
import {alternatives} from '../../src/gsa/factors/counterparts.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {signed,checkSigned,delta} from './teaching-claims.mjs';
export function recallStudies(){
  const rules=new Contrasts();
  let scale,prior,older,counter,stimulus;
  return {
    propose({before,local,law}){
      const s=scan(before.frame);
      if(!local.length){
        scale=meters(s)[0];prior=undefined;older=[];counter=new Quantity();
      }
      const {items,emphasis}=figuresOn(s,scale.area);
      const hit=items.find(t=>contains(t.bbox,before.command.slice(1)));
      assert(hit);
      const index=items.indexOf(hit);
      const {comparisons}=recall(prior,items,new Map());
      const q=rules.compare(items,comparisons);
      const position=progress(s,scale);
      const witnesses=alternatives(items,hit,comparisons);
      const all=items.flatMap((v,i)=>older.some(t=>t.orbit===v.orbit)?[i]:[]);
      const origin=prior?.items.find(t=>t.orbit===hit.orbit);
      const diff=origin&&{ink:hit.ink!==origin.ink,turn:hit.form!==origin.form,
        zoom:hit.scale!==origin.scale,chosen:origin===prior.chosen};
      const spare=q.rows.find(t=>t.key==='orbit/spared');
      const acceptable=items.length===1||spare?.indices.includes(index);
      const remaining=scale.order.length-position;
      const reserve=counter.current?.remaining;
      const facts={stage:position,remaining,available:reserve,surplus:reserve==null?null:reserve-remaining,
        positionAfterMiss:Math.max(0,position-1),needAfterMiss:remaining+1+Math.min(position,1),
        field:memoryField(items,emphasis),index,diff,all,comparison:q,witnesses};
      stimulus={items,emphasis,chosen:hit,s};
      const proposals=[...signed(before,law),{id:'credit',expected:!!acceptable&&remaining===1}];
      if(remaining>1){
        proposals.push({id:'advance',expected:position+(acceptable?1:-1)});
        if(reserve!=null)proposals.push({id:'price',expected:reserve-1});
      }
      return {facts,proposals};
    },
    observe({before,initial:{facts:k},predictions,after}){
      const {items,emphasis,chosen,s}=stimulus;
      const n=after.frame&&scan(after.frame);
      const at=n&&progress(n,scale);
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      if(n){
        returns.push({id:'advance',actual:at});
        if(k.available!=null)returns.push({id:'price',actual:counter.read(n)});
        counter.observe(delta(s,n,before.command),before.index);
      }
      const ok=after.credit||at===k.stage+1;
      const revised=rules.observe(k.comparison,k.index,ok,before.index,
        {exclusive:emphasis.length===1&&emphasis[0]===chosen});
      if(ok){
        older.push(...items);prior={items,chosen};
      }
      const forks=after.alternatives.map(v=>{
        const z=scan(v.frame),position=v.credit?scale.order.length:progress(z,scale);
        return {kind:v.kind,position,retreat:position<k.stage,
          remaining:v.credit?0:scale.order.length-position};
      });
      return {returns,revised,forks};
    }
  };
}
