// Public, causal instrument. Only the roles induced on earlier observations
// enter the current plan. Compare every independent fork against both a
// single displacement and a relay of all aligned participants.
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Companions,contextOf} from '../../src/gsa/factors/companion.mjs';
import {topology,compare} from './graduate-transport.mjs';

export function restoredRoutes(){
  const memory={};
  let engine,scene,offer,trial;
  return {
    propose({before,local}){
      scene=scan(before.frame);
      const [d]=before.command;
      if(!local.length){
        engine=new Companions({supportTests:true},memory);
        engine.begin(scene);
      }
      if(typeof d==='string'){
        const last=local.at(-1);
        trial=engine.recovery({canUndo:d==='undo',canReset:d==='reset',left:512},
          {menu:before.menu.map(t=>'ACTION'+t).join(',')},{ref:last.proposal.index});
        return {facts:{host:d,alternative:trial?.question?.commands},
          proposals:[{id:'restore',expected:d==='undo'?last.proposal.before:local[0].proposal.before}]};
      }
      const plans=[];
      engine.offer({},scene,before.menu,512,plans);
      offer=plans.find(p=>p.command.d===d);
      const a=contextOf(engine,scene);
      if(!a){
        const proposals=[{id:'effect',expected:true}];
        const back=local.at(-1);
        if(back?.proposal.action[0]&&back.observation.changed&&
          [0,2,1,4,3][back.proposal.action[0]]===d)proposals.push({id:'inverse',expected:back.proposal.before});
        return {facts:{candidate:before.message.role,identification:engine.selected?.tag},proposals};
      }
      const g=topology(a),v=g.step(a,d),alt=g.step(a,d,true);
      const complete=String(v.places)===String(g.target);
      const proposals=[{id:'credit',expected:complete}];
      if(!complete)proposals.push({id:'positions',expected:[v.actor,v.places]});
      const occupancy={control:a.actor,places:a.places,targets:g.target,sites:g.open.length};
      return {facts:{occupancy,next:[v.actor,v.places],train:[alt.actor,alt.places],
        contacts:a.places.includes(v.actor)&&v.actor!==a.actor,minimum:g.bound(v.places),
        roleChanges:offer?.dependent.uses,recovered:offer?.dependent.reentry,
        preferred:plans[0]?.command.d,budget:offer?.route.length,observedAt:engine.contract.ref},proposals};
    },
    observe({before,after,initial:{facts:f},predictions}){
      if(f.host){
        const expected=predictions[0].expected;
        engine.restore(expected===after.after,trial?.question);
        return {returns:[{id:'restore',actual:after.after}]};
      }
      const n=after.credit?undefined:scan(after.frame);
      const [d]=before.command,returns=[];
      const alternatives=after.alternatives.map(v=>compare(engine,scene,v.command[0],
        !v.credit&&scan(v.frame),v.credit));
      if(!f.occupancy){
        returns.push({id:'effect',actual:after.changed});
        if(predictions.some(x=>x.id==='inverse'))returns.push({id:'inverse',actual:after.after});
      }else{
        returns.push({id:'credit',actual:after.credit});
        if(predictions.some(x=>x.id==='positions')){
          const a=n&&contextOf(engine,n);
          returns.push({id:'positions',actual:a?[a.actor,a.places]:null});
        }
      }
      engine.after(scene,n,{d},before.index,offer,before.menu,511);
      return {returns,alternatives,learned:engine.contract?.ref,obstruction:!!engine.back};
    }
  };
}
