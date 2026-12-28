// Distinguish the information collected by observation from a physical
// change of pose or an entry in a shared response register.
import assert from 'node:assert/strict';
import {scan,unit,contains} from '../../src/gsa/factors/scene.mjs';
import {sameMembers,distinct} from '../../src/gsa/factors/collections.mjs';
import {displays} from '../../src/gsa/factors/partial-figures.mjs';
import {candidates,exposure,survey} from '../../src/gsa/factors/glyph-sight.mjs';
import {SurveyLog} from '../../src/gsa/factors/observation-cost.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

const picture=frame=>displays(scan(frame))[0];
const value=(g,poses)=>new Set(poses.map(p=>g.choices[p.id].glyph.shape));
const shift=(items,next,d)=>items.some(p=>next.some(q=>p.id===q.id&&
  Math.sign(q.x-p.x)===unit[d][0]&&Math.sign(q.y-p.y)===unit[d][1]));
export function screens(){
  let log,seen,registered,scale;
  return {
    propose({before,local,law}){
      if(!local.length){
        log=new SurveyLog();seen=new Map();registered=new Set();scale=new Map();
      }
      const g=picture(before.frame),q=before.message.plan.inference;
      const {ink,choices}=g;
      const current=value(g,candidates(g)),prior=seen.get(ink);
      const possible=new Set([...current].filter(s=>!prior||prior.has(s)));
      assert.equal(q.ink,ink);assert(sameMembers(q.surviving,[...possible]));
      seen.set(ink,possible);
      const {phase,focus}=q;
      const catalog=choices.map(t=>t.glyph.shape);
      const poses=candidates(g).filter(t=>possible.has(catalog[t.id]));
      const knowledge=log.measure(g,current,possible);
      const proposals=[...signed(before,law)];
      const target=phase==='identify'?choices.findIndex(t=>contains(t.bbox,before.command.slice(1))):null;
      const members=[...possible].map(t=>catalog.indexOf(t));
      const done=target!=null&&registered.size===g.tabs.length-1&&members.includes(target)&&members.length===1;
      proposals.push({id:'credit',expected:done});
      if(!done)proposals.push({id:'focus',expected:focus??ink});
      const facts={phase,focus,ink,target,members,knowledge,answers:[...registered],paid:log.steps};
      if(target!=null){
        assert.deepEqual(members,[target]);
        if(!done)proposals.push({id:'registered',expected:true});
      }
      if(phase==='reveal'){
        const dirs=before.menu.filter(d=>d&&unit[d]);
        const offers=exposure(g,poses,dirs,{stride:scale,branches:true});
        facts.tree=survey(poses,offers,Infinity,dirs);
        const intervention=d=>offers.find(t=>t.n===1&&t.d===d);
        const predict=(d,id)=>{
          const v=intervention(d);
          if(!v?.replies||v.replies.includes(undefined))return;
          const groups=Object.values(Object.groupBy(poses,(_,i)=>v.replies[i][0])).map(xs=>distinct(xs.map(t=>t.id)).sort((a,b)=>a-b));
          proposals.push({id,expected:groups,compare:'includes'});
        };
        proposals.push({id:'movement',expected:true});
        predict(before.command[0],'resolution');
        for(const a of before.alternatives)if(unit[a.command[0]])predict(a.command[0],'alternative/'+a.kind);
      }
      return {facts,poses,proposals};
    },
    observe({before,initial,after,predictions}){
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const {phase,ink,target,members}=initial.facts;
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      const g=picture(before.frame);
      const remaining=a=>distinct(candidates(a).map(t=>t.id).filter(k=>members.includes(k))).sort((a,b)=>a-b);
      if(phase==='identify'&&(after.credit||after.source.receipt.inference?.ok)){
        registered.add(ink);
        add('registered',true);
      }
      if(!after.frame)return {returns,accepted:target};
      const n=picture(after.frame);
      add('focus',n.ink);
      let below;
      if(phase==='reveal'){
        const d=before.command[0],readings=candidates(n);
        const ok=shift(initial.poses,readings,d);
        add('movement',ok);add('resolution',remaining(n));
        if(ok){
          log.steps++;
          below=log.depth.learn(g.board,n.board,g.ink,g.tabs.map(t=>t.color));
          const axis=unit[d][0]?'x':'y';
          const measurements=distinct(initial.poses.flatMap(p=>readings.filter(t=>t.id===p.id).map(t=>Math.abs(t[axis]-p[axis]))));
          if(measurements.length===1&&measurements[0])scale.set(axis,measurements[0]);
        }
        for(const t of after.alternatives)if(unit[t.command[0]]&&!t.credit){
          const alt=picture(t.frame);
          if(alt&&alt.ink===ink)add('alternative/'+t.kind,remaining(alt));
        }
      }
      return {returns,below,entries:[...registered]};
    }
  };
}
