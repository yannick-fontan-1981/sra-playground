// A contextual intervention can change what the next command means.
// Encode roles relative to one another, without a palette, address,
// direction convention, game identifier or memory of the next action.
import {displacements,key,move,unit} from './scene.mjs';
import {encode,predict} from './induction.mjs';

export const kinds=['a click','b click','a movement','b movement','reverse'];
export const relations=[...kinds,'a unique','b unique','a repeated shape','b repeated shape',
  'a enclosed','b enclosed','colour related','shape related','adjacent','common neighbour','aligned'];
export const effects=[...relations,'a changed','a changed neighbour','a related colour changed',
  'a similar object changed','visible motion','undo direction','cross direction','lost objects',
  'new objects','nonlocal change','multi colour','b moved mark','a addresses arrival'];
if(effects.length>30)throw Error('Mask capacity exceeded');
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const click=(s,c)=>c.p?s.label(c.p):undefined;
const same=(a,b)=>a&&b&&a.signature===b.signature;
export function situation(before,b,after){
  const right=click(before,b);
  const {lost=[],gain=[],pairs=[]}=after?displacements(before,after):{};
  const colors=new Set([...lost,...gain].map(t=>t.color));
  const moved=pairs.filter(p=>p.old===right);
  const altered=new Set(lost.map(t=>t.i));
  const around=right&&new Set([right.i,...right.neighbors]);
  return function describe(a){
    const left=click(before,a);
    const next=after&&click(after,a);
    const both=left&&right;
    const claims={
      'a click':!!a.p,'b click':!!b.p,
      'a movement':move(a.d),'b movement':move(b.d),
      'reverse':move(a.d)&&move(b.d)&&dot(unit[a.d],unit[b.d])<0,
      'a unique':left?.count===1,'b unique':right?.count===1,
      'a repeated shape':left?.repeats>1,'b repeated shape':right?.repeats>1,
      'a enclosed':!!left?.container,'b enclosed':!!right?.container,
      'colour related':both&&left.color===right.color,'shape related':both&&left.shape===right.shape,
      'adjacent':both&&left.neighbors.has(right.i),
      'common neighbour':both&&[...left.neighbors].some(i=>right.neighbors.has(i)),
      'aligned':both&&(a.p[0]===b.p[0]||a.p[1]===b.p[1]),
      'a changed':after&&left&&!same(left,next),
      'a changed neighbour':left&&[...left.neighbors].some(i=>altered.has(i)),
      'a related colour changed':left&&colors.has(left.color),
      'a similar object changed':left&&lost.some(t=>t.shape===left.shape),
      'visible motion':pairs.length>0,
      'undo direction':move(a.d)&&pairs.some(t=>dot(t.d,unit[a.d])<0),
      'cross direction':move(a.d)&&pairs.some(t=>dot(t.d,unit[a.d])===0),
      'lost objects':lost.length>0,'new objects':gain.length>0,
      'nonlocal change':around&&lost.some(t=>!around.has(t.i)),
      'multi colour':colors.size>1,'b moved mark':moved.length>0,
      'a addresses arrival':next&&pairs.some(t=>key(t.now.p)===key(next.p))
    };
    return encode(claims,effects);
  };
}

export function invite(tree,vocabulary,candidates,view){
  if(!candidates.length)return [];
  const options=candidates.map(t=>{
    const mask=view(t),proof=[];
    return {t,mask,proof,belief:predict(tree,mask,proof,vocabulary)};
  });
  const highest=Math.max(...options.map(t=>t.belief));
  return options.filter(t=>t.belief===highest);
}
