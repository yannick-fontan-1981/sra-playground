// Anonymous descriptions of an offered action and of the relations
// that another action could need after the public response.
import {descriptive,unit,move,taxicab,displacements,locus} from './scene.mjs';

const count=n=>n===0?'absent':n===1?'single':n===2?'pair':n<=6?'several':n<=20?'many':'numerous';
const channel=c=>move(c.d)?'direction':c.p?'address':'signal';
const unique=items=>[...new Set(items)].sort();
const flags=t=>Object.keys(descriptiveMap(t)).filter(k=>descriptiveMap(t)[k]);
const cached=new WeakMap();
function descriptiveMap(t){
  if(!cached.has(t))cached.set(t,descriptive(t));
  return cached.get(t);
}
function context(s,menu){
  const a=['objects/'+count(s.objects.length),'palette/'+count(s.inks.size),
    'families/'+count(s.kinds.size),'shapes/'+count(s.shapes.size),
    'aspect/'+(s.w===s.h?'square':'rectangle')];
  for(const kind of ['signal','direction','address'])a.push(kind+'/'+count(menu.filter(t=>channel(t)===kind).length));
  const sums=new Map();
  for(const t of s.objects)for(const k of flags(t))sums.set(k,1+(sums.get(k)??0));
  for(const [k,n]of sums)a.push(k+'/'+count(n));
  return unique(a);
}
function point(s,p){
  const t=locus(s,p),site=s.label(p);
  if(!t)return [site?'outside object':'outside picture'];
  const a=flags(t);
  if(site!==t)a.push('covered');
  if(!taxicab(p,t.p))a.push('centre');
  for(const u of t.neighbors){
    const other=s.all[u];
    if(other?.bounded){
      if(other.area>t.area)a.push('larger adjacent');
      if(other.copies===1)a.push('distinct adjacent');
      if(other.shape===t.shape)a.push('similar adjacent');
    }
  }
  return unique(a);
}
function directional(s,d){
  const [dx,dy]=unit[d],m=new Map();
  for(const t of s.objects){
    const group=t.count===1?'solitary':t.copies===1?'distinct':'others';
    const record=k=>m.set(group+'/'+k,(m.get(group+'/'+k)??0)+1);
    const x=dx===1?t.r+1:dx===-1?t.x-1:t.p[0];
    const y=dy===1?t.s+1:dy===-1?t.y-1:t.p[1];
    const next=s.label([x,y]);
    if(!next){record('limit');continue}
    record(next.bounded?'piece':'surface');
    if(next.shape===t.shape)record('same shape');
    if(next.area===t.area)record('same size');
    if(next.copies===1)record('distinct');
    const far=s.label([x+dx*(t.a-1),y+dy*(t.b-1)]);
    if(far!==next)record('beyond');
    if(far?.color===t.color)record('same pigment further');
    if(far&&next.color!==far.color)record('mixed');
  }
  return [...m].map(([k,n])=>k+'/'+count(n)).sort();
}
export function describeMenu(s,commands){
  return {context:context(s,commands),choices:commands.map(c=>({channel:channel(c),
    key:move(c.d)?c.d:0,roles:move(c.d)?directional(s,c.d):c.p?point(s,c.p):[]}))};
}

function partner(a,t){return t&&a.objects.find(u=>u.signature===t.signature)}
function towards(t,dx,dy){
  const [x,y]=t.p;
  return [(dx>0?t.r+1:dx<0?t.x-1:x),(dy>0?t.s+1:dy<0?t.y-1:y)];
}
function moved(a,b,{old,now,d},c,facts){
  const add=x=>facts.add(x);
  add('translated');
  if(old.copies===1)add('distinct part translated');
  if(old.count===1)add('lone pigment translated');
  if(move(c.d)){
    const [x,y]=unit[c.d],dot=d[0]*x+d[1]*y;
    add(dot>0?'along command':dot<0?'opposed to command':'across command');
  }
  const p=towards(now,...d),next=b.label(p),entered=a.label(now.point);
  if(!next)add('reached margin');
  else{
    if(next.color===entered?.color)add('front continues');
    else add('new front');
    if(next.bounded){
      add('piece ahead');
      if(next.shape===now.shape)add('similar piece ahead');
    }
  }
  for(const i of now.neighbors){
    const near=b.all[i];
    if(!near?.bounded)continue;
    const fixed=partner(a,near);
    if(fixed&&!old.neighbors.has(fixed.i))add('gained contact');
  }
  for(const i of old.neighbors){
    const near=a.all[i];
    if(!near?.bounded)continue;
    const fixed=partner(b,near);
    if(fixed&&!now.neighbors.has(fixed.i))add('lost contact');
  }
}
export function describeChange(a,c,b,{credit=false,terminal=false,before=[],after=[]}={}){
  // Do not mistake a new level for the physical effect of an action.
  if(credit)return ['credit'];
  if(terminal)return ['terminal'];
  if(!a||!b)return;
  const facts=new Set();
  if(before.some(d=>!after.includes(d)))facts.add('lost command');
  if(after.some(d=>!before.includes(d)))facts.add('gained command');
  if(a.w!==b.w||a.h!==b.h)return unique([...facts,'new dimensions']);
  let active=0,remote=0;
  const subject=c.p&&locus(a,c.p);
  const added=new Set(),lost=new Set();
  for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
    const was=a.rows[y][x],now=b.rows[y][x];
    if(was===now)continue;
    active++;added.add(now);lost.add(was);
    if(c.p&&taxicab([x,y],c.p)>(subject?.a??1)+(subject?.b??1))remote++;
  }
  if(!active)return unique(facts);
  facts.add('visible change');
  if(added.size>1)facts.add('several resulting pigments');
  if(lost.size>1)facts.add('several displaced pigments');
  if([...added].some(v=>!a.inks.has(v)))facts.add('new pigment');
  if([...lost].some(v=>!b.inks.has(v)))facts.add('vanished pigment');
  if(active*4>a.w*a.h)facts.add('large change');
  if(c.p){
    if(remote)facts.add('remote change');
    if(a.label(c.p)?.color!==b.label(c.p)?.color)facts.add('changed address');
    if(subject&&partner(b,subject))facts.add('subject persists');
  }
  const {pairs,gain,lost:gone}=displacements(a,b);
  if(pairs.length>1)facts.add('many translated');
  for(const t of pairs)moved(a,b,t,c,facts);
  if(gain.length>pairs.length)facts.add('created part');
  if(gone.length>pairs.length)facts.add('lost part');
  if(a.objects.length<b.objects.length)facts.add('more parts');
  if(a.objects.length>b.objects.length)facts.add('fewer parts');
  if(a.kinds.size<b.kinds.size)facts.add('more classes');
  if(a.kinds.size>b.kinds.size)facts.add('fewer classes');
  return unique(facts);
}
