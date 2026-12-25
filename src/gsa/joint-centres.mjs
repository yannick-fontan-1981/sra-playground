import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {centroidField,anchors,body,colourAt,centreOf} from './centroid-field.mjs';
import {domains,action,accepted,fulfilled,legal} from './centroid-motion.mjs';
import {centroidPlan} from './centroid-search.mjs';

const sort=loc=>loc.map(p=>p.join(',')).sort();
const reverse=(m,c)=>{
  const {x,y}=c.data;
  const [u,v]=m.basis.swap?[y,x]:[x,y];
  return [m.basis.reverseX?m.w-1-u:u,m.basis.reverseY?m.h-1-v:v];
};
function read(m,g){
  const nodes=anchors(g,[m.white,m.dark]);
  return {g,loc:sort(nodes.map(n=>n.p)),focus:nodes.find(n=>n.ink===m.white)?.p};
}
export function disc(m,g,[x,y]){
  // At a shallow approach a wire may be drawn over part of the centre.
  // Accept a small connected occlusion only if it leads out of the mask.
  const absent=body.filter(([i,j])=>!m.pigments.has(g[y+j]?.[x+i]));
  if(!absent.length)return true;
  if(absent.length>4||absent.some(([i,j])=>g[y+j]?.[x+i]!==m.wire))return false;
  const visible=new Set([absent[0]]);
  for(const [x0,y0] of visible)for(const p of absent)
    if(Math.max(Math.abs(x0-p[0]),Math.abs(y0-p[1]))===1)visible.add(p);
  if(visible.size!==absent.length)return false;
  const border=absent.filter(([i,j])=>Math.max(Math.abs(i),Math.abs(j))===2);
  return border.some(([i,j])=>[-1,0,1].some(a=>Math.abs(i)===2?
    g[y+j+a]?.[x+i+Math.sign(i)]===m.wire:g[y+j+Math.sign(j)]?.[x+i+a]===m.wire));
}
export function flash(m,film,t){
  const [x,y]=t.p;
  const samples=[[-2,-2],[-2,2],[2,-2],[2,2]];
  const counts=film.map(g=>samples.filter(([i,j])=>g[y+j][x+i]===m.white).length);
  return counts.some(n=>n>=2)&&counts.some(n=>n===0);
}
export class JointCentres extends Investigation{
  constructor(k){super(k,'joint-centres');this.prior={}}
  recognize(b){
    if(!licensed(b,6)||b.o.available_action_refs.length!==1)return;
    const m=centroidField(b.rows,this.prior);
    if(!m)return;
    m.pigments=new Set([m.white,...m.targets.flatMap(t=>t.mask),...m.paints.flatMap(t=>t.mask),
      ...m.groups.flatMap(t=>[...t.mask,m.initial[t.p[1]][t.p[0]]])]);
    const lines=new Set(m.initial.flat().filter(c=>!m.pigments.has(c)&&!m.solids.has(c)&&
      c!==m.dark&&c!==m.floor&&!m.nodes.some(t=>t.tag===c)));
    if(lines.size===1)m.wire=[...lines][0];
    m.history=[];
    return domains(m);
  }
  decide(m,b){
    if(m.stopped)return;
    if(!m.plan){m.plan=centroidPlan(m,b.left);m.index=0}
    const p=m.plan?.path[m.index];
    if(!p)return;
    const z=action(m,m.s,p),task=m.plan.links.find(k=>k.end>m.index);
    const command=click(m.point(p));
    m.choice=z;
    const group=m.groups[z.k];
    const law=m.paints.length||m.targets.length>m.groups.length?'joint':
      m.solids.size>1?'passage':'correspondence';
    return {command,law,strength:.99,cost:m.plan.path.length-m.index,
      evidence:{reason:z.kind,task,ports:group.ports.map(j=>m.s.loc[j]),
        means:m.groups.map(k=>centreOf(m.s,k)),allocation:m.plan.assignment,
        distinct:m.plan.choices,explored:m.plan.visited},
      forecast:{moved:z.i,derived:z.q,overlay:z.consume,signature:z.s.masks[z.k],
        met:accepted(m,z.s,z.k),credit:fulfilled(m,z.s)}};
  }
  foresee(m,b,c,own){
    m.effect=undefined;
    if(numberOf(c)!==6)return;
    const z=own?m.choice:action(m,m.s,reverse(m,c));
    if(!z)return;
    if(z?.kind==='place'&&m.excluded?.has(z.p.join()))
      Object.assign(z,{s:m.s,q:centreOf(m.s,m.groups[z.k]),consume:-1,kind:'wall'});
    m.effect=z;
    const {s,q,k}=z;
    const geometry={laws:['correspondence'],coherences:['C03','C07','C13','C18']};
    const channel={laws:['passage'],coherences:['C05','C06','C07','C21']};
    const mask={laws:['joint'],coherences:['C01','C02','C06','C28']};
    // Absence of a visible wall does not determine whether a clipped
    // silhouette can be placed. Keep the refusal as a second state.
    if(z.kind==='place'&&!legal(m,z.p)){
      z.clipped=true;
      z.before=centreOf(m.s,m.groups[k]);
      return [{...geometry,relation:'visible-margin-transfer',expect:true,
        read:v=>v&&disc(m,v.g,z.q)&&colourAt(v.g,z.q).join()===s.masks[k].join(),
        rival:'a hidden continuation of the boundary prevents this change'}];
    }
    const tests=[
      {...geometry,relation:'selected-terminal',expect:s.loc[s.focus],read:v=>v?.focus,
        rival:'a click always moves the last controlled terminal or directly grabs the centre'},
      {...channel,relation:'terminal-configuration',expect:sort(s.loc),read:v=>v?.loc?.length===s.loc.length?v.loc:undefined,
        rival:'a line across a forbidden region blocks an otherwise legal change'},
      {...geometry,relation:'derived-disc',expect:true,read:v=>v&&disc(m,v.g,q),
        when:{terminals:m.groups[k].ports.map(i=>s.loc[i]),centre:q,ref:b.o.observation_ref},
        prior:this.experience.get('centre'),
        rival:'round the previous centre and add a rounded displacement, or use the nearest pair'},
      {...mask,relation:'quadrant-identity',expect:s.masks[k],read:v=>v&&colourAt(v.g,q),
        prior:this.experience.get('overlay'),rival:'the last patch replaces the entire earlier signature'},
      {...mask,relation:'all-receptions',expect:fulfilled(m,s),onCredit:true,read:(_,n,w)=>w,
        rival:'one reached beacon suffices or every hollow target must receive a beacon'}
    ];
    const j=accepted(m,s,k);
    if(j>=0&&accepted(m,m.s,k)<0)tests.push({...channel,relation:'local-reception',
      expect:true,onCredit:true,read:v=>v?.movie.length?flash(m,v.movie,m.targets[j]):undefined,
      rival:'reception requires the exact geometric centre or any colour suffices'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!m.effect)return;
    const movie=(next.film??[]).map(g=>board(m,g));
    if(credit)return {movie};
    return {...read(m,board(m,next.rows)),movie};
  }
  revise(m,b,c,next,credit,own,v,results){
    const z=m.effect;
    if(z?.clipped&&results[0]?.matched===false&&v?.g&&disc(m,v.g,z.before)){
      // Retain this precise exception without invalidating the centre rule.
      (m.excluded??=new Set()).add(z.p.join());
      m.history.push(m.s);m.plan=undefined;
      return;
    }
    if(!z||results.some(t=>t.matched===false)){
      m.stopped=true;
      return;
    }
    m.history.push(m.s);
    m.s=z.s;
    if(own)m.index++;
    else m.plan=undefined;
    this.prior={basis:m.basis,floor:m.floor,wall:m.wall};
    if(z.kind==='place'){
      for(const r of results)if(r.matched){
        if(r.relation==='derived-disc')this.experience.set('centre',r.proof);
        if(z.consume>=0&&r.relation==='quadrant-identity')this.experience.set('overlay',r.proof);
      }
    }
  }
  restore(m,b,control){
    if(control?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop(),v=read(m,board(m,b.rows));
    if(v.loc.join()!==sort(s.loc).join()||v.focus?.join()!==s.loc[s.focus].join())return false;
    m.s=s;m.plan=undefined;m.stopped=false;
    return true;
  }
}
