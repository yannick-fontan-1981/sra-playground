import assert from 'node:assert/strict';
import {readDisplay,seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {axesOfChange,equalFace} from '../../src/gsa/symbolic-transitions.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

function change(a,b){
  if(!b)return;
  return equalFace(a,b)?'none':axesOfChange(a,b)??'joint';
}
// Match the forecast to a visual measurement, never to the global
// success flag. An old goal may give contradictory partial readings.
export function distant(){
  let view,seen=new Map();
  return {
    propose({before,local,law}){
      if(!local.length){
        view=readDisplay(before.frame,before.level===1?undefined:view).m;
        seen.clear();
      }
      const {evidence:v,forecast:f,law:family}=before.message.plan;
      const {at,quantity,mask,paint,demands,remaining,open,purpose,role,planned}=v;
      const a=seeBoard(view,before.frame);
      assert.deepEqual([a.pos,a.face,a.quantity],[at,{mask,paint},quantity]);
      const sites=[];
      for(const [p,tile]of a.tiles.entries()){
        if(tile?.type!=='goal')continue;
        if(!seen.has(p))seen.set(p,[]);
        const versions=seen.get(p),old=versions.at(-1);
        if(!old||!equalFace(old.face,tile.face))versions.push({face:tile.face,first:before.index});
        versions.at(-1).last=before.index;
        sites.push(p);
      }
      const targets=demands.map(([p,missing],j)=>{
        const versions=seen.get(p)??[],last=versions.at(-1);
        return {p,open:!!(open&(1<<j)),visible:sites.includes(p),missing,versions:versions.length,
          ...last&&{source:last.last,face:last.face}};
      });
      const facts={at,original:a.face,targets,quantity,remaining,open,purpose,planned,family,role};
      const proposals=signed(before,law);
      // Distinguish proposing a transformation at a station from knowing
      // its precise result. A wrong value can still preserve the right axis.
      const kind=role??change(a.face,f);
      proposals.push({id:'axis',expected:kind},{id:'controlled',expected:f.at});
      if(!before.message.questions.some(q=>q.relation==='joint-acceptance'))
        proposals.push({id:'ends',expected:false});
      for(const branch of before.alternatives){
        const d=view.axes.indexOf(branch.command[0])+1;
        if(!d)continue;
        const q=view.neighbors(at)[d],site=a.tiles[q];
        // With a neighbouring station, the contrast can affect another
        // attribute. Otherwise test the null hypothesis of no remote edit.
        let expected='none';
        if(site?.type==='tool'){
          if(site.palette)expected='paint';
          else{
            const history=local.findLast(t=>t.proposal.landing===q&&t.proposal.facts.role);
            if(history)expected=history.proposal.facts.role;
            else expected=['turn','shape'];
          }
        }
        proposals.push({id:'branch/'+branch.kind,expected,compare:Array.isArray(expected)?'includes':'exact',
          target:q,site:site?.type});
      }
      return {facts,contact:f.contact,landing:f.at,anticipated:{face:{mask:f.mask,paint:f.paint},axis:kind},
        proposals};
    },
    observe({predictions,after,initial}){
      const a=initial.facts.original;
      const returns=checkSigned(predictions,after);
      const read=after.frame&&seeBoard(view,after.frame);
      returns.push({id:'axis',actual:change(a,read?.face)},{id:'controlled',actual:read?.pos});
      if(predictions.some(t=>t.id==='ends'))returns.push({id:'ends',actual:after.credit});
      const branches=[];
      for(const t of after.alternatives){
        const id='branch/'+t.kind;
        if(!predictions.some(t=>t.id===id))continue;
        const w=!t.credit&&seeBoard(view,t.frame);
        const actual=change(a,w?.face);
        returns.push({id,actual});
        branches.push({id,axis:actual,position:w?.pos,face:w?.face});
      }
      return {returns,branches,face:read?.face,position:read?.pos};
    }
  };
}
