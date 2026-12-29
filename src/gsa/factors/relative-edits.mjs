// Learn fragments of an observable transition before assuming a purpose.
// A rule has a referent, preconditions on a support and a partial effect.
// It is not assumed to describe every simultaneous event on the screen.
import {unit,move,locus,displacements} from './scene.mjs';
import {aftermath,hypotheses} from './functional-roles.mjs';
import {KnowledgeBranches} from './knowledge-branches.mjs';

const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const center=o=>[o.x+o.r,o.y+o.s];
const twice=p=>[2*p[0],2*p[1]];
const reflect=([x,y],k)=>[k&2?-x:x,k&4?-y:y];
export const aspect=([x,y],k)=>reflect(k&1?[y,x]:[x,y],k);
const branch=(word,kind,op)=>{
  const [family,cue]=hypotheses[word];return [family,cue,word,kind,op];
};

export function edits(s,n,cap=1536){
  if(!n||s.w!==n.w||s.h!==n.h)return;
  const list=[];
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const u=s.rows[y][x],v=n.rows[y][x];
    if(u===v)continue;
    if(list.length>=cap)return;
    list.push([x,y,u,v]);
  }
  return list;
}

function located(s,c,past,witness){
  const out=[];
  if(c.p){
    const target=locus(s,c.p);
    if(target)out.push({kind:'object',anchor:center(target),target});
    out.push({kind:'touch',anchor:twice(c.p)});
  }else if(move(c.d)){
    const who=witness??past?.actor;
    if(who&&s.objects.some(t=>t.signature===who.signature))
      out.push({kind:'actor',anchor:center(who),target:who});
  }
  return out;
}
const types=(place,w,h)=>place.target?
  [place.kind,place.target.area,w,h].join('/') :place.kind;
function extract(where,c,patch,vector){
  const target=where.target;
  const width=target?.a??0,height=target?.b??0;
  const range=2*(Math.max(width,height,1)+(vector?.reduce((s,x)=>s+Math.abs(x),0)??0));
  const all=patch.map(([x,y,a,b])=>[2*x-where.anchor[0],2*y-where.anchor[1],a,b]);
  const near=all.filter(([x,y])=>Math.max(Math.abs(x),Math.abs(y))<=range);
  const output=[];
  const add=(part,area)=>{
    if(!part.length||part.length>384)return;
    const word=where.kind==='actor'?'follows':area==='local'?'actuator':'triggered';
    const signature=JSON.stringify([where.kind,area,c.d,width,height,target?.color,part]);
    output.push({kind:where.kind,word,input:c.d,width,height,area,from:where.anchor,
      tag:types(where,width,height),tone:target?.color,part,signature});
  };
  if(near.length)add(near,'local');
  if(near.length<all.length)add(all,'extended');
  return output;
}

// Literal bindings are available in the same episode only. A variable
// may be renamed only when it occurs on the input side. The inverse
// check forbids accidentally merging two visibly distinct materials.
function bind(scene,rule,place,k,rename){
  const target=place.target;
  const [w,h]=k&1?[rule.height,rule.width]:[rule.width,rule.height];
  if(rule.tag!==types(place,k&1?target?.b:target?.a,k&1?target?.a:target?.b)||
    target&&(target.a!==w||target.b!==h))return;
  const mapping=new Map(),used=new Map();
  function match(a,b){
    if(b==null)return false;
    if(!rename)return a===b;
    if(mapping.has(a))return mapping.get(a)===b;
    if(used.has(b))return false;
    mapping.set(a,b);used.set(b,a);return true;
  }
  if(target&&!match(rule.tone,target.color))return;
  const changed=[];
  for(const [x,y,u,v]of rule.part){
    const [dx,dy]=aspect([x,y],k),i=(place.anchor[0]+dx)/2,j=(place.anchor[1]+dy)/2;
    if(!Number.isInteger(i)||!Number.isInteger(j)||!match(u,scene.rows[j]?.[i]))return;
    changed.push([i,j,v]);
  }
  if(rename){
    if(![...mapping].some(([a,b])=>a!==b))return;
    for(const entry of changed){
      if(!mapping.has(entry[2]))return;
      entry[2]=mapping.get(entry[2]);
    }
  }
  return changed;
}

const versions=(r,c,turn)=>{
  if(!turn||!move(r.input)||!move(c.d))return r.input===c.d?[0]:[];
  return [0,1,2,3,4,5,6,7].filter(k=>eq(aspect(unit[r.input],k),unit[c.d]));
};
const identity=q=>q.map(([x,y,v])=>[y,x,v].join(',')).sort().join(';');
const totals='learned repeated discarded gestures read tested possible groups issued ambiguous distinct rotated renamed translated revisited goal visible precise partial wrong writes correct unexpected veto revised transfers transferredHits transferredMeasured allChanges'.split(' ');
export const editCounts=()=>Object.fromEntries(totals.map(k=>[k,0]));
export class RelativeEdits{
  constructor({turn=true,rename=true,shift=true}={}){
    this.turn=turn;this.rename=rename;this.shift=shift;
    this.counts=editCounts();this.tree=new KnowledgeBranches();this.boundary();
  }
  boundary(){
    this.rules=[];this.past=undefined;
  }
  predict(s,c){
    const result=new Map(),r=this.counts;
    r.read++;
    const anchors=located(s,c,this.past);
    for(const rule of this.rules)for(const place of anchors){
      if(rule.kind!==place.kind)continue;
      const shift=!eq(place.anchor,rule.from);
      if(shift&&!this.shift)continue;
      for(const k of versions(rule,c,this.turn))for(const rename of this.rename?[false,true]:[false]){
        r.tested++;
        const changes=bind(s,rule,place,k,rename);
        if(!changes)continue;
        const transfer=k!==0||rename||shift;
        const op=(shift?'relocated':'fixed')+(k?'.turned':'')+(rename?'.rebound':'');
        const path=branch(rule.word,rule.kind,op),echo=this.tree.echo(path);
        if(echo?.veto){r.veto++;continue}
        r.possible++;
        const score=this.tree.rank(echo)+1-Number(rename)*.25-Number(k!==0)*.15-
          Number(shift)*.10+Math.min(.3,Math.log2(rule.observed)*.1)+
          (rule.area==='local'?.05:0);
        const id=identity(changes),item=result.get(id);
        if(!item||item.score<score)result.set(id,{path,op,shift,turn:k!==0,
          rename,transfer,changes,score,rule});
      }
    }
    r.groups+=result.size;
    const [first,second]=[...result.values()].sort((a,b)=>b.score-a.score);
    if(!first)return;
    if(second&&Math.abs(first.score-second.score)<1e-8){r.ambiguous++;return}
    r.issued++;
    if(first.transfer)r.transfers++;
    if(first.turn)r.rotated++;if(first.rename)r.renamed++;if(first.shift)r.translated++;
    if(!first.transfer)r.revisited++;
    if(result.size>1)r.distinct++;
    return first;
  }
  measure(q,n,delta,credit){
    if(!q)return;
    const r=this.counts;
    if(credit){r.goal++;return}
    if(!n||!delta)return;
    r.visible++;if(q.transfer)r.transferredMeasured++;
    const yes=q.changes.filter(([x,y,v])=>n.rows[y]?.[x]===v).length;
    const ok=yes===q.changes.length;
    r.correct+=yes;r.writes+=q.changes.length;
    r.unexpected+=delta.length-yes;
    if(ok){r.precise++;if(yes===delta.length)r.allChanges++;if(q.transfer)r.transferredHits++}
    else if(yes)r.partial++;
    else r.wrong++;
    const before=this.tree.rank(this.tree.echo(q.path));
    this.tree.record(q.path,'support',Number(ok),Number(!ok));
    if(before!==this.tree.rank(this.tree.echo(q.path)))r.revised++;
    return ok;
  }
  update(s,n,c,credit,q){
    const r=this.counts;
    r.gestures++;
    const patch=edits(s,n);
    const measured=this.measure(q,n,patch,credit);
    if(!n||credit){this.boundary();return measured}
    const pairs=displacements(s,n);
    const after=aftermath(s,n,c,this.past,pairs);
    if(patch?.length){
      // A motion may first be localized by the effect itself. A
      // prediction always uses the last known actor, never this pair.
      const witness=after.actor&&pairs.pairs.find(p=>p.now===after.actor);
      const choices=located(s,c,this.past,witness?.old);
      for(const where of choices)for(const t of extract(where,c,patch,witness?.d)){
        const i=this.rules.findIndex(a=>a.signature===t.signature);
        if(i>=0){
          t.observed=this.rules[i].observed+1;this.rules.splice(i,1);r.repeated++;
        }else{r.learned++;t.observed=1}
        this.rules.push(t);
        if(this.rules.length>24){this.rules.shift();r.discarded++}
      }
    }
    this.past=after;
    return measured;
  }
}
