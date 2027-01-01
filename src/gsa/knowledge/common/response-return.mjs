import {comparePopulations} from './response-populations.mjs';
import {move,unit} from '../../factors/scene.mjs';
import {readSites} from './response-sites.mjs';
import {bindEffect} from './effect-thread.mjs';

const pixel=(s,p)=>s.rows[p[1]][p[0]];
const stop=reason=>({status:'unmeasured',stop:reason});
function shifted(before,after,t,d){
  const a=before.label(t.at);
  if(!a||a.copies!==1)return;
  const same=after.kinds.get(a.kind);
  if(same?.length!==1)return;
  const b=same[0],delta=[b.p[0]-a.p[0],b.p[1]-a.p[1]],v=unit[d];
  if(v[0]*delta[0]+v[1]*delta[1]<=0||v[0]*delta[1]!==v[1]*delta[0])return;
  return {from:a.p,to:b.p,delta};
}

function change(before,after,box){
  const [l,t,r,b]=box;
  let first,n=0;
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    if(before.rows[y][x]===after.rows[y][x])continue;
    n++;
    first??={p:[x,y],from:before.rows[y][x],to:after.rows[y][x]};
  }
  return {n,...first&&{first}};
}
function interpret(h,after,local,point){
  if(!h)return null;
  if(h.motion)return local.motion?
    (h.at[0]===local.motion.from[0]&&h.at[1]===local.motion.from[1]?
      'same-mark-moved':'different-mark-moved'):'no-repeat-of-motion';
  if(h.first){
    const old=pixel(after,h.first.p);
    if(old===h.first.from&&local.first&&local.first.to===h.first.to)
      return 'selection-compatible';
    if(old===h.first.to&&local.first)return 'persistent-transformation-compatible';
    return old===h.first.to?'persistent-change':'changed-again';
  }
  if(point&&h.point&&(h.point[0]!==point[0]||h.point[1]!==point[1])&&
    pixel(after,h.point)!==h.value)return 'delay-or-remote-effect';
  return 'no-identifiable-delay';
}

export function examineLocal(x,before,after,{command:c,prediction:a},cost,ordinary,menu,reconsider){
  if(before.w!==after.w||before.h!==after.h)return stop('changed-coordinates');
  // Price the full image comparison, even if a target could settle early.
  if(!cost.assess(0,before.w*before.h*2+a.sites.length+2))return stop('incomplete-observation');
  const view=x.report,sites=a.sites.map(i=>view.sites[i]);
  const {n}=change(before,after,[0,0,before.w-1,before.h-1]);
  const ref=sites[0],point=c.p??ref?.at??[before.w>>1,before.h>>1];
  const box=a.control?[...point,...point]:ref.box;
  const local=change(before,after,box);
  if(move(c.d))for(const s of sites){
    const motion=shifted(before,after,s,c.d);
    if(motion){local.motion=motion;break}
  }
  const outcome=local.motion?'shift':local.n?'local-rewrite':n?'elsewhere':'stationary';
  const status=a.type===outcome?'confirmed':'contradicted';
  const continuation=interpret(x.history,after,local,point);
  const actual={outcome,changed:n,target:local.n,...local.first&&{first:local.first},
    ...local.motion&&{motion:local.motion},...continuation&&{continuation}};
  const next=a.follow[status==='confirmed'?'hit':'miss'];
  const out={status,actual,revision:{test:a.type,observed:outcome,
    uncertain:['delayed-response','side-effect','incidental-correlation'],next}};
  const found=bindEffect(x,before,after,c,sites,cost);
  if(found)out.revision.transfer=found;
  if(found?.witness){out.revision.next=x.report.question;return out}
  if(outcome==='elsewhere'&&reconsider){
    const other=reconsider(x,before,after,c,cost);
    if(other)out.revision.reopened=other;
    if(other?.witness&&!other.withheld){out.revision.next=x.report.question;return out}
  }
  if(x.options.populations&&comparePopulations(x,before,after,c,cost,out))return out;
  const extend=out.revision.reopened?.unsettled&&!x.history?.motion;
  if((x.history&&!extend)||x.options.one||x.options.simple)return {...out,stop:'limit-of-local-interpretation'};
  const i=move(c.d)?Number(unit[c.d][1]!==0):null;
  x.history={point,extent:ref.extent,click:c.d===6,axis:i===null?null:[i,unit[c.d][i]],
    ...local,at:local.motion?.to??null,value:pixel(before,point),outcome,
    mode:x.options.blind?'neutral':extend?'check-axis':next};
  if(extend)out.revision.next=x.history.mode;
  readSites(x,after,menu,cost);
  out.revision.eligible=x.report.sites.length;
  if(!x.report.sites.length)out.stop='lost-witness';
  return out;
}
