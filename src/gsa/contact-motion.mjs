// A stationary actor may support a second actor, or a load pushed by
// that actor. Keep the two hypotheses separate. Only the latter predicts
// a visible layer on the carrier before the mover boards it.
import { advance, confirms } from '../sic/context-board.ts';
import { atSite } from '../sic/context-support.ts';
import { permitted } from '../sic/context-material.ts';

export function reciprocalMaterial(b,i=b.active) {
  const r=b.grid.roles[i];
  return !!b.delivery&&b.grid.roles.some((x,j)=>j!==i&&x.load===r.floor&&x.floor===r.load);
}

function over(b,actor,axis){
  const d=b.delivery,r=b.grid.roles[actor];
  const entry=b.positions[actor]+axis;
  const push=b.cells[entry]===r.load;
  const beyond=entry+axis;
  const receiver=atSite(b,beyond);
  const occupied=atSite(b,entry);
  if(!push||(occupied<0&&receiver<0))return;
  const support=d.support;
  const bearing=i=>support.pairs.some(([rider,host])=>rider===actor&&host===i);
  if(atSite(b,b.positions[actor])!==actor||
    occupied>=0&&!bearing(occupied)||
    (receiver>=0?(!bearing(receiver)||b.cells[beyond]===r.load):!permitted(r,b.cells[beyond])))return;
  const layers={...d.layers};
  const before=layers[entry]??[];
  const left=before.at(-1)??d.ground[entry];
  if(before.length>1)layers[entry]=before.slice(0,-1);
  else delete layers[entry];
  if(receiver>=0||b.cells[beyond]!==d.ground[beyond])
    layers[beyond]=[...(layers[beyond]??[]),b.cells[beyond]];
  const aboard={...b.aboard};
  delete aboard[entry];
  if(receiver>=0)aboard[beyond]=receiver;
  const positions=b.positions.slice();
  positions[actor]=entry;
  return {...b,positions,active:actor,aboard,cells:{...b.cells,[entry]:left,[beyond]:r.load},
    delivery:{...d,layers,support:occupied<0?support:{...support,
      above:[actor,...support.above.filter(i=>i!==actor)]}}};
}

export function move(b,intent) {
  const {actor,axis}=intent;
  if(b.deck===actor){
    const p=b.positions[actor]+axis;
    if(b.cells[p]===b.grid.roles[actor].load&&(b.aboard?.[p]!=null||b.positions.includes(p+axis)))
      return over(b,actor,axis);
  }
  const t=advance(b,intent);
  if(!t||!b.contextual||!reciprocalMaterial(b,actor))return t;
  const p=t.positions[actor],role=b.grid.roles[actor];
  if(b.cells[p]!==role.load||b.delivery.layers?.[p]?.length||b.positions.includes(p))return t;
  return {...t,cells:{...t.cells,[p]:role.floor}};
}

export function represents(b,rows) {
  if(!b.aboard||!Object.keys(b.aboard).length)return confirms(b,rows);
  const cells={...b.cells};
  const {left,top,pitch:q,roles}=b.grid;
  for(const [n,carrier]of Object.entries(b.aboard)){
    const p=Number(n);
    if(b.positions[carrier]!==p||b.active!==b.deck||atSite(b,p)!==carrier)return false;
    const x=left+q*(p%64),y=top+q*(p>>6);
    for(let j=0;j<q;j++)for(let i=0;i<q;i++){
      const u=Math.min(i,q-1-i),v=Math.min(j,q-1-j);
      const expected=!u&&!v?cells[p]:!u||!v?roles[carrier].ink:
        u>1&&v>1?b.delivery.stamp:cells[p];
      if(rows[y+j]?.[x+i]!==expected)return false;
    }
    delete cells[p]; // the occluded site was checked separately above
  }
  return confirms({...b,cells},rows);
}
