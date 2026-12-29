// A finite experimental design. The chooser receives the predicted
// observations of competing accounts, never the result to be delivered
// by the experiment. A choice names the intervention that can separate
// them. A missing reading or a tie in consequences is no evidence.
import {methods} from './inquiry-methods.mjs';
import {indices} from './collections.mjs';

export function distinguish(method,proposals,{left=Infinity,undo=true,reset=true}={}){
  const use=methods[method];
  if(typeof use!=='function')throw Error('Unknown method');
  const choices=proposals.filter(t=>t.available!==false&&Number.isFinite(t.cost??1)&&
    (t.cost??1)>0&&(t.cost??1)+(t.reserve??0)<=left&&
    methods.verify({predicted:t.before,observed:t.after})!==null);
  if(!choices.length)return;
  const pair=['before','after'];
  const different=t=>methods.verify({predicted:t.before,observed:t.after})===false;
  const project=(h,t)=>t[h];
  switch(method){
    case 'probe':
      return use({choices,hypotheses:pair,project,remaining:left})?.choice;
    case 'calibrate':{
      const request=choices.map(input=>({input,cost:input.cost??1,reserve:input.reserve??0}));
      const study=use({choices:request,hypotheses:pair,record:[],project,remaining:left});
      return study.next?.choice.input;
    }
    case 'separate':
      return choices.find(t=>use({hypotheses:pair,project:h=>t[h]}).groups.length===2);
    case 'contrast':
      return choices.find(t=>{
        const d=use({left:t.before,right:t.after});
        return d.changes.length&&!d.open.length;
      });
    case 'decompose':
      return choices.find(t=>use({predicted:t.before,observed:t.after,
        groups:indices(Math.max(t.before.length,t.after.length)).map(i=>[i])})
        .some(g=>g.match===false));
    case 'isolate':{
      const cases=choices.flatMap((t,i)=>pair.map((h,k)=>({factors:[i,k],observed:t[h]})));
      const r=use({cases}).find(t=>t.factor===1&&t.changed);
      if(r)return choices[cases[r.i].factors[0]];
      return;
    }
    case 'regress':{
      const edges=choices.map((t,i)=>({start:i,end:different(t)?'distinct':'shared'}));
      const costs=use({goals:['distinct'],edges});
      return choices.find((_,i)=>costs.admissible(i,1)===true);
    }
    case 'simulate':
      return choices.find(t=>{
        const result=use({state:t.before,steps:[t],transition:(_s,action)=>action.after,
          terminal:s=>methods.verify({predicted:t.before,observed:s})===false,remaining:1});
        return result.status==='terminal';
      });
    case 'compose':{
      // Preserve the reference long enough to compare the second
      // reading, even when distinct paths produce the same final scene.
      const plans=choices.map((t,i)=>({t,applies:s=>s.stage===0,
        predict:()=>({stage:1,i,origin:t.before})}));
      plans.push({applies:s=>s.stage===1,predict:s=>({stage:2,origin:s.origin,value:choices[s.i].after})});
      if(left<2)return;
      const solved=use({initial:{stage:0},plans,remaining:2,goal:s=>s.stage===2&&
        methods.verify({predicted:s.origin,observed:s.value})===false});
      return solved.path?.[0].t;
    }
    case 'reserve':{
      const r=use({resources:choices,uses:['separation'],cost:(_,t)=>different(t)?t.cost??1:Infinity});
      return r?.assignment[0];
    }
    case 'rebind':
      return choices.find(t=>{
        const r=use({roles:[t.before,t.after],occurrences:pair,
          eligible:(v,h)=>methods.verify({predicted:v,observed:t[h]})===true});
        return r&&!r.ambiguous;
      });
    case 'restore':{
      const entries=choices.filter(t=>t.visited!==false);
      const r=use({entries,undo,reset,left,informative:true,
        viable:(t,budget)=>different(t)&&(t.cost??1)<=budget?
          {path:[t],score:1/(t.cost??1)}:undefined});
      return r?.entry;
    }
    case 'verify':return choices.find(t=>use({predicted:t.before,observed:t.after})===false);
    case 'revise':
      // Ask whether either possible measurement could eliminate a
      // rival, before knowing which of those measurements will arrive.
      return choices.find(t=>pair.every(h=>{
        const r=use({hypotheses:pair,record:[{input:t,observed:t[h]}],project});
        return r.retained.length===1&&r.refuted.length===1;
      }));
    case 'robust':
      return choices.find(t=>use({worlds:t.views??[t],decide:different})===true&&different(t));
    case 'minimize':{
      const r=use({choices,worlds:pair,remaining:left,
        cost:(t,h)=>different(t)?t.costs?.[h]??t.cost??1:Infinity});
      return r?.choice;
    }
  }
}
export function reconsider(proposal,observed){
  if(!proposal)return;
  const accepted=methods.verify({predicted:proposal.after,observed});
  const unchanged=methods.verify({predicted:proposal.before,observed});
  if(accepted==null||unchanged==null)return 'unknown';
  if(accepted&&unchanged)return 'ambiguous';
  if(accepted)return 'changed';
  if(unchanged)return 'stationary';
  return 'other';
}
