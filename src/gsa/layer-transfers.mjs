// The same ink does not imply the same object. Keep identities across
// temporary coverage. Each uncovered origin is a potential measurement.
import {neighbor} from './metric-cells.mjs';

export const surface=piles=>piles.map(a=>a.at(-1)?.ink??null);
export function layers(m){
  const piles=m.visible.map((ink,q)=>ink===null?[]:[{ink,id:q}]);
  return {piles,selected:-1,unknown:m.visible.map(v=>v!==null),serial:piles.length};
}
const zone=(b,x)=>b.findIndex((a,i)=>a<=x&&x<b[i+1]);
function hit(m,c){
  const [x,y]=m.basis.swap?[c.data.y,c.data.x]:[c.data.x,c.data.y];
  const j=zone(m.x,m.basis.reverseX?m.width-1-x:x);
  const i=zone(m.y,m.basis.reverseY?m.height-1-y:y);
  return i<0||j<0?-1:j+m.w*i;
}
export function moveLayer(m,s,c){
  const id=Number(c.action_ref.slice(6));
  const {piles,selected:from}=s;
  if(id===7)return {s:layers(m),effect:'restore'};
  if(id===6){
    const q=hit(m,c),selected=q<0?from:piles[q].length?q:-1;
    return {s:{...s,selected},effect:q<0?'outside':selected<0?'clear':'select'};
  }
  if(id===5){
    const active=piles.flatMap((p,q)=>p.length?[q]:[]);
    const selected=active.find(q=>q>from)??active[0]??-1;
    return {s:{...s,selected},effect:'cycle'};
  }
  if(from<0)return {s,effect:'unselected'};
  const dir=m.axes.indexOf(id)+1,to=neighbor(m,from,dir);
  if(to==null||!dir)return {s,effect:'edge'};
  const cover=piles[from].at(-1),below=piles[to].at(-1);
  const next=piles.slice();
  next[from]=piles[from].slice(0,-1);
  next[to]=piles[to].concat(cover);
  const uncertain=!next[from].length&&s.unknown[from];
  return {s:{...s,piles:next,selected:to},from,to,cover,below,uncertain,effect:'pop-push'};
}
// Revise only the part exposed by this command. A mismatch elsewhere
// refutes the dynamics rather than providing a free opportunity to resync.
export function identifyLayer(a,v){
  const {s,from,uncertain}=a;
  if(!v||v.irregular?.length||v.selected!==s.selected)return;
  const top=surface(s.piles);
  if(v.visible.length!==top.length||v.visible.some((t,i)=>top[i]!==t&&(!uncertain||i!==from)))return;
  if(!uncertain)return {s};
  const ink=v.visible[from],unknown=s.unknown.slice();
  unknown[from]=ink!==null;
  if(ink===null)return {s:{...s,unknown},empty:from};
  const piles=s.piles.slice(),exposed={id:s.serial,ink};
  piles[from]=[exposed];
  return {s:{...s,piles,unknown,serial:s.serial+1},exposed};
}
export function geometry(m,q){
  if(q==null||q<0)return;
  const i=q%m.w,j=Math.floor(q/m.w);
  return [m.x[i+1]-m.x[i],m.y[j+1]-m.y[j]];
}
