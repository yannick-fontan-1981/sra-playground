// Memory for a remote signal. Learn separately which device changes which
// attribute, the successive values of that attribute, and their timing.
import {difference,turn,rotate} from './symbolic-display.mjs';

export const axesOfChange=(a,b)=>{
  if(!a||!b)return;
  if(a.paint!==b.paint&&a.mask===b.mask)return 'paint';
  if(a.paint!==b.paint||a.mask===b.mask)return;
  return difference(a.mask,b.mask)!=null?'turn':'shape';
};
export const equalFace=(a,b)=>a?.mask===b?.mask&&a?.paint===b?.paint;
export function residual(a,b){
  const twist=difference(a.mask,b.mask);
  return {shape:twist==null,twist:twist??null,paint:a.paint!==b.paint};
}
function suffixPeriod(p){
  for(let n=1;n*2<=p.length;n++){
    if(p.slice(-n).every((t,i)=>t===p[p.length-2*n+i]))return n;
  }
}
export function position(tool,tick){
  const {history:h,period,first}=tool;
  const d=tick-first;
  if(d<0)return;
  if(d<h.length)return h[d];
  if(period)return h[h.length-period+(d-h.length)%period];
  return tool.near??h.at(-1);
}
const icon=(s)=>{
  const n=Math.sqrt(s.length);
  if(n%2)return s;
  let smaller='';
  for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
    const i=y*n+x;
    if(s[i]!==s[i+1]||s[i]!==s[i+n]||s[i]!==s[i+n+1])return s;
    smaller+=s[i];
  }
  return icon(smaller);
};
export function makeLexicon(){
  return {meaning:new Map(),paint:new Map(),shape:new Map(),spin:new Map(),experience:[]};
}
const goalShape=(m,s)=>m.goals.find((t,i)=>!(s.acquired&(1<<i))&&
  difference(s.mask,t.face.mask)==null)?.face.mask;
const desired=(m,s)=>m.goals.find((t,i)=>!(s.acquired&(1<<i)))?.face;
export function effect(m,t,s){
  const {lex}=m;
  if(t.role==='paint'){
    const known=lex.paint.get(s.paint);
    const seq=t.tones;
    const next=seq.includes(s.paint)?seq[(seq.indexOf(s.paint)+1)%seq.length]:undefined;
    return {paint:known?.after??next??desired(m,s)?.paint??s.paint,
      proof:known?.proof,assumed:!known};
  }
  if(t.role==='turn'){
    const known=lex.spin.get(t.icon);
    return {mask:rotate(s.mask,known?.after??1),proof:known?.proof,assumed:!known};
  }
  const literal=lex.shape.get(s.mask);
  if(literal)return {mask:literal.after,proof:literal.proof};
  // Rotating a glyph can also rotate its continuation. Use an equivariant
  // extension provisionally and keep direct observations authoritative.
  for(const [source,edge] of lex.shape){
    const twist=difference(source,s.mask);
    if(twist!=null&&!m.exceptions.has(s.mask))
      return {mask:rotate(edge.after,twist),assumed:true,proof:edge.proof};
  }
  const wanted=goalShape(m,s);
  // The optimistic completion is a question, never inserted into memory.
  return {mask:wanted??s.mask,assumed:true};
}
export function learnEffect(m,tool,before,after,proof){
  const {lex}=m,kind=axesOfChange(before,after);
  if(!kind)return;
  const revised=tool.role!==kind;
  tool.role=kind;
  const prior=lex.meaning.get(tool.icon);
  if(prior&&prior.role!==kind)lex.meaning.delete(tool.icon);
  else lex.meaning.set(tool.icon,{role:kind,proof});
  if(kind==='turn')lex.spin.set(tool.icon,{after:difference(before.mask,after.mask),proof});
  if(kind==='paint')lex.paint.set(before.paint,{after:after.paint,proof});
  if(kind==='shape'){
    const predicted=effect(m,tool,before);
    if(predicted.mask!==after.mask&&predicted.proof)m.exceptions.add(before.mask);
    lex.shape.set(before.mask,{after:after.mask,proof});
  }
  lex.experience.push({proof,role:kind});
  return {kind,revised};
}

export const toolIcon=icon;
function addTool(m,t,read){
  const k=icon(t.signature),known=m.lex.meaning.get(k);
  const wanted=m.goals.map(g=>residual(read.face,g.face));
  const role=known?.role??(t.palette?'paint':
    (wanted.some(d=>d.shape)&&!m.tools.some(s=>s.role==='shape'))||t.count===1?'shape':'turn');
  const tool={...t,icon:k,role,prior:known?.proof,history:[t.at],first:m.tick,period:undefined};
  m.tools.push(tool);
  return tool;
}
function updateTools(m,read){
  const available=new Set(read.supports);
  let changed=false;
  for(const tool of m.tools){
    const old=tool.history.at(-1);
    const predicted=position(tool,m.tick);
    const possible=[old,...m.neighbors(old)];
    const matches=[...available].filter(t=>t.signature===tool.signature&&possible.includes(t.at));
    const visible=[...available].filter(t=>t.signature===tool.signature);
    const match=matches.find(t=>t.at===predicted)??(matches.length===1?matches[0]:undefined)??
      (m.fog&&visible.length===1&&m.tools.filter(t=>t.signature===tool.signature).length===1?visible[0]:undefined);
    if(match)available.delete(match);
    const here=match?.at??(possible.includes(read.pos)&&!m.fog?read.pos:predicted);
    const moved=here!==old;
    if(moved||tool.period>1)tool.dynamic=true;
    if(predicted!==here)changed=true;
    tool.history.push(here);
    tool.near=undefined;
    if(moved&&m.neighbors(old).includes(here)){
      const velocity=here-old,ahead=here+velocity;
      if(m.neighbors(here).includes(ahead)&&m.floorAt.has(ahead))tool.near=ahead;
      else if(m.wall.has(ahead))tool.near=old;
    }
    if(!tool.period||predicted!==here){
      tool.period=suffixPeriod(tool.history);
      if(tool.period===1&&tool.dynamic)tool.period=undefined;
      if(!tool.period&&moved){
        // A second traversal of an oriented segment suggests a cycle,
        // even before two complete orbits have been seen.
        for(let i=tool.history.length-4;i>=0;i--){
          if(tool.history[i]===old&&tool.history[i+1]===here){
            tool.period=tool.history.length-2-i;
            break;
          }
        }
      }
    }
  }
  // Bind recognized tools before assigning missing functions to unfamiliar ones.
  const strength=t=>Number(m.lex.meaning.has(icon(t.signature)));
  for(const t of [...available].sort((a,b)=>strength(b)-strength(a))){addTool(m,t,read);changed=true}
  return changed;
}

export function assimilate(m,read){
  let changed=false;
  for(const [i,t] of read.tiles.entries()){
    if(!t)continue;
    if(t.type==='goal'){
      const g=m.goals.find(g=>g.at===i);
      if(!g){m.goals.push({at:i,face:t.face});changed=true}
      else if(m.fog&&g.face.paint===t.face.paint){
        // Occlusion can erase a stroke. Only combine positive strokes
        // of the same unclaimed demand in its own frame of reference.
        const union=[...g.face.mask].map((c,k)=>c==='0'?t.face.mask[k]:c).join('');
        if(g.face.mask!==union){g.face={...g.face,mask:union};changed=true}
      }
    }
    if(t.type==='supply'&&!m.supply.has(i)){m.supply.set(i,1<<m.supply.size);changed=true}
    if(t.type==='strip'){
      if(t.paint===m.legend.bg||t.paint===m.veil||t.pigment===m.veil)continue;
      const to=m.neighbors(i)[t.dir];
      if(to!=null&&m.bands.get(to)!==t.dir){
        m.bands.set(to,t.dir);changed=true;
      }
    }
    if(['body','goal','supply','walk','tool'].includes(t.type)){
      if(!m.floorAt.has(i)){m.floorAt.add(i);changed=true}
      m.wall.delete(i);
    }else if(t.type==='opaque'&&t.paint!==m.veil&&!m.floorAt.has(i)){
      m.wall.add(i);
    }
  }
  // A framed demand can overlap an adjacent grid cell. Only discard a
  // mostly floor cell when an actual attempt contradicts accessibility.
  for(const i of read.margins??[])if(!m.floorAt.has(i)&&(!m.fog||m.goals.some(g=>m.neighbors(g.at).includes(i)))){
    m.floorAt.add(i);changed=true;
  }
  if(updateTools(m,read))changed=true;
  return changed;
}

export function makeBoard(m,read,lex){
  const unknown=read.tiles.filter(t=>t?.type==='opaque'&&t.paint===m.legend.bg).length;
  const fog=unknown>m.cells.length/4&&read.tiles.some(t=>t?.type==='opaque'&&t.paint!==m.legend.bg);
  if(fog)read.supports=read.supports.filter(t=>t.count!==3&&(!t.palette||t.tones.length>=4));
  Object.assign(m,{lex,tick:0,acquired:0,used:0,fog,veil:fog?m.legend.bg:null,
    floorAt:new Set(),wall:new Set(),bands:new Map(),denied:new Set(),exceptions:new Set(),
    sampled:new Set(),supply:new Map(),goals:[],tools:[],visits:new Map(),full:read.quantity,rate:1,
    checkpoint:read,measurements:[],current:read});
  m.visits.set(read.pos,1);
  assimilate(m,read);
  return m;
}
