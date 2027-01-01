// Experimental K only. The entry point has the ordinary public contract.
// Recognition receives no requested method or historical proposal.
import {record} from '../atlas/catalogue.mjs';
import {movementInquiry} from './mobile.mjs';
import {prepare,anticipate,receive,finish,candidate} from './conditional-field.mjs';
import {compose} from './constraint-composition.mjs';

export function facts(v){
  return {relation:'constraint',places:v.x.places,values:v.values,
    vocabulary:v.x.domain,permitted:v.model.targets,orders:v.order,
    footprints:v.values.map((_,i)=>candidate(v,i).map(t=>t.parts))};
}
export const createInquiry=options=>combine(options);
export function combine({reference={},...settings}={},shared,additional){
  record(reference,[],['cold','absolute','relative','local','noScale','noToken','pooled',
    'reverseMeaning','descent','rebuild','disabled','unreserved','unlinked','noRight','contrast','discard','silent','deferred','allGrades',
    'reopenEffects','inspectChoice','noSource','noOther','always','noAdoption']);
  if(Object.values(reference).some(t=>typeof t!=='boolean')||reference.absolute&&reference.relative||
    (reference.discard||reference.silent)&&!reference.contrast||reference.allGrades&&!reference.deferred||
    reference.reopenEffects&&!reference.silent||(reference.always||reference.noSource||reference.noOther||
      reference.noAdoption)&&!reference.reopenEffects||reference.noSource&&reference.noOther)
    throw Error('Unknown mechanism control');
  if(reference.disabled)return movementInquiry(settings,shared,additional);
  const options=Object.freeze({...reference});
  let saved,v,expected,formation,inspected,ready=false;
  const layer={
    activate(state,menu,cost){
      const t=prepare(state.scene,menu,cost,saved,options);
      v=t.v;
      formation={...t.reason&&{reason:t.reason},...t.log&&{log:t.log}};
      if(!v)return;
      const {log,rules,pending,fresh,revised}=v.model;
      formation={log,rules,fresh,revised,defects:pending.length,positions:v.x.places.length};
      state.available.set('constraint',{report:facts(v)});
    },
    measurements:{constraint:[
      (_x,_scene,command,cost)=>{
        expected=anticipate(v,command,cost);
        if(!expected)return;
        return {...expected,...expected.variants.length>1&&{test:true}};
      },
      (x,_before,after,t,cost)=>{
        const effect=receive(v,after.rows,t,cost);
        if(!effect.stop)x.report=facts(v);
        return effect;
      }
    ]},
    effects:{conform:(rs,context,ordinary)=>{
      if(rs[0].relation.relation!=='constraint')return ordinary(rs,{...context,affordable:!options.unreserved});
      const proposals=compose(rs,context,options);
      if(options.noRight)for(const t of proposals.offers)t.measureOnly=true;
      return proposals;
    }}
  };
  if(additional){
    const prepare=layer.activate;
    layer.activate=(state,menu,cost)=>{
      prepare(state,menu,cost);
      additional.activate(state,menu,cost);
    };
    for(const k of ['measurements','effects']){
      if(Object.keys(additional[k]).some(id=>Object.hasOwn(layer[k],id)))throw Error('Duplicate operation');
      Object.assign(layer[k],additional[k]);
    }
  }
  const model=movementInquiry(settings,shared,layer);
  let audit;
  return Object.freeze({...model,
    consider(input){
      const answer=model.consider(input);
      if(!ready){
        ready=true;
        audit=formation&&structuredClone(formation);
        formation=undefined;
      }
      return answer;
    },
    commit(input){
      const r=model.commit(input);
      inspected=r.forecasts.some(t=>t.change==='conditional-repair');
      return r;
    },
    receive(result){
      const r=model.receive(result);
      if(result.credit){
        saved=inspected&&expected&&v?finish(v,expected):undefined;
        if(inspected)audit={...audit,closure:{predicted:v.checks.closed,retained:saved??null}};
        v=undefined;
      }else if(!inspected||r.reads.some(t=>t.relation==='constraint'&&t.stop))v=undefined;
      inspected=ready=false;expected=undefined;
      return r;
    },
    boundary(change){
      model.boundary(change);
      if(change)saved=undefined;
      formation=expected=v=undefined;
      inspected=ready=false;
    },
    trace(){
      const observation=model.trace();
      return observation&&audit?{...observation,reference:structuredClone(audit)}:observation;
    }
  });
}
