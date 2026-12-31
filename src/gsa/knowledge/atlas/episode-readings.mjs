// Derive an experiment from public, one-step experience. Unknown entries
// are gaps, never discriminating labels. No order or question is supplied.
// A return can be a vector. Forgetting correlations can remove a whole
// class of contingent decisions from the model.
import { reasoning } from './function-relations.mjs';
import { jointProvision } from './joint-effects.mjs';

const key = a => JSON.stringify(a);
const possible = (row,op) => row.effects.get(op)?.credit === true;
const common = (rows,ops) => ops.find(op=>rows.every(w=>possible(w,op)));
const split = (rows,label) => {
  const classes=new Map();
  for(const r of rows) {
    const name=label(r);
    if(!classes.has(name))classes.set(name,[]);
    classes.get(name).push(r);
  }
  return [...classes.entries()];
};
const possibleValue = x => Number.isSafeInteger(x) || typeof x==='boolean';
const halted = Symbol('limit');
const ranked = (a,b) => a.width-b.width || b.groups.length-a.groups.length || a.op-b.op;
const visible = (frame,fields) => fields.map(i=>frame[i]);

// A finite posterior of empirical hypotheses. Only historical consequences
// are used. The constructor of the game is outside this module.
export function buildInvestigation(rows,menu,remaining,q,options={}) {
  const max=options.limit??32, ratio=options.extra?4:1;
  const spend={branches:0,tests:0,projections:0,cacheHits:0,alternatives:0};
  const caps={branches:max*ratio,tests:12288*ratio,projections:2048*ratio};
  const retained=rows.map(w=>w.id), proof={retained,remaining,spend,caps,rounds:[]};
  const brain=reasoning(q,options,0);
  const finish=(status,tree)=>{
    const learned=brain.events.map(t=>({...t}));
    const calls=q.records.map(({term,source,status,used})=>({term,source,status,used}));
    return {...proof,status,tree,learned,calls,forms:q.cost.branches,
      total:spend.branches+q.cost.branches};
  };
  if(!remaining||!rows.length||!menu.length)return finish('no-evidence');
  const immediate=common(rows,menu);
  if(immediate!=null)return finish('shared-choice',{action:immediate});
  if(rows.length>16||remaining>8||menu.length>24)return finish('outside-bounds');
  const desired=rows.map(w=>menu.filter(a=>possible(w,a)));
  proof.consequences=desired;
  if(desired.some(a=>!a.length))return finish('missing-success');
  function charge(channel,n=1) {
    if(spend[channel]+n+(channel==='branches'?q.cost.branches:0)>caps[channel]){
      proof.exhausted=channel;
      throw halted;
    }
    spend[channel]+=n;
  }
  const conflicts=[];
  const diff=(a,b)=>!desired[a].some(x=>desired[b].includes(x));
  for(let a=0;a<rows.length;a++)for(let b=0;b<a;b++)if(diff(a,b))conflicts.push([rows[a].id,rows[b].id]);
  proof.incompatible=conflicts;
  const occurrences=[];
  try {
    for(const op of menu) {
      // This conservative planner never speculates on a terminal choice.
      // A model unseen on one of the alternatives cannot certify a probe.
      const outcomes=rows.map(r=>r.effects.get(op));
      if(outcomes.some(x=>!x||x.credit||!x.menu.length))continue;
      charge('projections',rows.length);
      const fields=outcomes[0].frame.map((_,i)=>i).filter(i=>outcomes.every(x=>possibleValue(x.frame[i])));
      const needs=[];
      for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++) {
        charge('tests',fields.length);
        const providers=fields.filter(f=>outcomes[i].frame[f]!==outcomes[j].frame[f]);
        if(providers.length)needs.push({slot:op,providers});
      }
      if(!needs.length)continue;
      const singles=fields.map(f=>({f,n:needs.filter(t=>t.providers.includes(f)).length}));
      singles.sort((a,b)=>b.n-a.n||a.f-b.f);
      const prior=[singles[0].f];
      occurrences.push({op,fields,prior,needs,unresolved:needs.length-singles[0].n});
    }
    if(!occurrences.length)return finish('no-observable-contrast');

    function project(mode) {
      const views=[];
      const round={mode,views,examined:[],blocks:[],expirations:[]};
      proof.rounds.push(round);
      for(const {op,fields,prior,unresolved,needs}of occurrences) {
        let selected=prior;
        if(mode==='full')selected=fields;
        if(mode==='combine'&&unresolved>0) {
          if(spend.branches+q.cost.branches+1>caps.branches)charge('branches');
          const found=jointProvision(brain,needs,'unseparated-futures');
          if(found)selected=found;
        }
        const signatures=rows.map(w=>key(visible(w.effects.get(op).frame,selected)));
        // Menu losses are inferred separately from the acquired visual
        // contrast. The forecast is rejected on an unexpected return.
        const losses=rows.map(w=>menu.filter(a=>a!==op&&!w.effects.get(op).menu.includes(a)));
        views.push({op,fields:selected,unresolved,signatures,losses});
      }
      return round;
    }
    function search(round) {
      const {views}=round, memo=new Map();
      const index=new Map(rows.map((w,i)=>[w.id,i]));
      const walk=(live,ops,left)=>{
        const answer=common(live,ops);
        if(answer!=null)return {action:answer};
        const ids=live.map(w=>w.id);
        if(left<2){
          round.blocks.push({ids,why:'no-shared-choice',left});
          return;
        }
        if(live.some(w=>!ops.some(a=>possible(w,a)))){
          round.blocks.push({ids,why:'lost-choice'});
          return;
        }
        const handle=key([ids,ops,left]);
        if(memo.has(handle)){spend.cacheHits++;return memo.get(handle)}
        memo.set(handle,undefined);
        const available=views.filter(t=>ops.includes(t.op));
        const candidates=[];
        for(const view of available){
          const {op,fields,signatures}=view;
          const groups=split(live,w=>signatures[index.get(w.id)]);
          if(groups.length<2)continue;
          candidates.push({view,op,fields,groups,width:Math.max(...groups.map(a=>a[1].length))});
        }
        if(!candidates.length)round.blocks.push({ids,why:'no-discriminating-event',left});
        candidates.sort(ranked);
        spend.alternatives+=candidates.length;
        for (const {op,fields,groups,view} of candidates) {
          charge('branches');
          const evidence={ids,op,left,parts:groups.map(t=>t[1].map(w=>w.id))};
          round.examined.push(evidence);
          const choices=[];
          for(const [reading,group]of groups){
            const lost=new Set(group.flatMap(w=>view.losses[index.get(w.id)]));
            const usable=ops.filter(a=>a!==op&&(options.ignoreLoss||!lost.has(a)));
            if(lost.size)round.expirations.push({op,reading,removed:[...lost]});
            // Ordering uses only inferred availability. A full recursive
            // continuation must exist for EVERY distinct public return.
            const next=walk(group,usable,left-1);
            if(!next){evidence.incomplete=reading;break}
            choices.push({reading,next});
          }
          if(choices.length===groups.length){
            const result={action:op,fields,choices};
            memo.set(handle,result);
            return result;
          }
          if(options.greedy)break;
        }
      };
      const tree=walk(rows,menu,remaining);
      round.success=!!tree;
      return tree;
    }
    const former=search(project(options.raw?'full':'single'));
    if(former)return finish('continuation',former);
    if(options.raw||options.single||!occurrences.some(x=>x.unresolved>0))
      return finish('no-certified-continuation');
    proof.revision={preserves:['action','availability','credits','live-alternatives'],
      varies:'fields-per-event',expires:'end-of-episode',refute:'unpredicted-return',
      missing:occurrences.filter(t=>t.unresolved).map(t=>({op:t.op,pairs:t.unresolved}))};
    const enlarged=search(project('combine'));
    return finish(enlarged?'reconstructed':'no-certified-continuation',enlarged);
  } catch(e){
    if(e!==halted)throw e;
    return finish('limit');
  }
}
