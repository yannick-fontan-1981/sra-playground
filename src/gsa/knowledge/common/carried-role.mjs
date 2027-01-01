// Infer a temporal role from things entering a previously observed
// frame. Public shape tracks can falsify this link but never certify
// that two occurrences are the same physical thing.
import {contains,midpoint,key} from '../../factors/scene.mjs';
import {feature,aperture,coincide,relocate} from './effect-observation.mjs';

function within(a,b){
  return b[2]-b[0]<=a[2]-a[0]&&b[3]-b[1]<=a[3]-a[1];
}
function inside(a,b){
  return contains(a,[b[0],b[1]])&&contains(a,[b[2],b[3]]);
}
export function candidates(h,before,after,frame,g){
  // Count origins, not pixels or disconnected strokes of the same mark.
  if(!g.spend('inspected',before.objects.length))return;
  const groups=new Map();
  for(const t of before.objects){
    if(t.copies!==1||t.area<2||!within(h.template,t.bbox)||inside(h.box,t.bbox))continue;
    const r=relocate(feature(t),after,g);
    if(!r||coincide(t.p,r.to))continue;
    const other=after.label(r.point);
    const address=t.color+'@'+key(r.delta);
    if(!g.spend('links'))return;
    if(!groups.has(address))groups.set(address,{old:[],next:[]});
    const b=groups.get(address);
    b.old.push(feature(t));b.next.push(feature(other));
  }
  const out=[];
  for(const b of groups.values()){
    if(!g.spend('comparisons',b.old.length*2))return;
    const box=aperture(b.next);
    if(!within(h.template,box)||frame&&!inside(frame,box))continue;
    const from=midpoint(aperture(b.old));
    const site=midpoint(box);
    const first=b.next[0];
    const focus={...first,box,at:site,
      area:b.next.reduce((v,c)=>v+c.area,0),point:b.next.find(t=>coincide(t.at,site))?.point??first.point};
    out.push({from,site,focus,parts:b.next.length});
  }
  g.held(groups.size+out.length);
  return out;
}
export function inferRole(h,before,after,marker,g,loose,check){
  // A recurring marked location may be filled from another location.
  // Once the surround is lost, only a unique measured source justifies
  // proposing it in place of the original surround.
  const band=marker?after.label(marker.point).bbox:null;
  const offers=candidates(h,before,after,band,g);
  if(!offers||g.stats.cuts.length)return {suspended:'capacity'};
  const rule=h.transmission??={opportunities:0,matches:0,uses:0,losses:0};
  const permission=loose||rule.matches>1;
  const row={before:{...rule},marked:!!band,options:offers.map(t=>[t.from,t.site,t.parts]),
    eligible:permission,alternative:'independent-substitution'};
  if(check&&!permission&&!band&&offers.length===1){
    const reply=check(row);
    if(reply){
      row.inference=reply;
      if(reply.emphasis)row.eligible=true;
    }
  }
  if(band){
    rule.opportunities++;
    if(offers.length===1)rule.matches++;
    else rule.losses++;
  }else if(row.eligible&&offers.length===1&&g.spend('formed',1,1)){
    row.proposal=offers[0];rule.uses++;
  }else row.suspended=offers.length!==1?'unresolved-identity':'insufficient-history';
  row.after={...rule};
  return row;
}
