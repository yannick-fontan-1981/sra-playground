// An addressed state can be revisited. Learn a correspondence from
// motion in the visible display, then ask whether intervening on the
// indicator brings that display back. A resemblance only motivates
// the probe. Submission requires the actual sample at decision time.
import {framed} from './ribbons.mjs';
import {by,midpoint,contains,key} from './scene.mjs';
import {meters} from './glyphs.mjs';

const crop=(rows,[x,y,r,b])=>rows.slice(y,b+1).map(row=>row.slice(x,r+1));
const agrees=(rows,[x,y],model)=>model.every((row,i)=>row.every((v,j)=>rows[y+i]?.[x+j]===v));

export function occurrences(rows,box,sample,probe=false){
  const [x,y,r,b]=box,h=sample.length,w=sample[0].length,hits=[];
  const pins=sample.flatMap((row,v)=>row.map((k,u)=>[u,v,k]));
  const masses=by(pins,p=>p[2]);
  pins.sort((a,b)=>masses.get(a[2]).length-masses.get(b[2]).length);
  const ground=pins.at(-1)[2],salient=pins.length-masses.get(ground).length;
  let related=false;
  for(let j=y;j<=b+1-h;j++)for(let i=x;i<=r+1-w;i++){
    let matched=0,details=0;
    for(const [u,v,k] of pins){
      if(rows[j+v][i+u]===k){matched++;if(k!==ground)details++}
      else if(!probe||related)break;
    }
    if(matched===pins.length)hits.push([i,j,i+w-1,j+h-1]);
    // Compare against both the background-only explanation and
    // the unmatched part of the putative object.
    if(2*details>salient&&2*matched>pins.length)related=true;
  }
  return {hits,related};
}
export function outlier(rows,marks){
  const groups=by(marks,([x,y])=>rows[y][x]);
  if(groups.size===2)return [...groups.values()].find(t=>t.length===1)?.[0];
}
// Optimistic description-length check. A sample with very little
// variation may be cheaper to describe literally than to locate in
// the field. Its marginal entropy overestimates information if the
// pixels are correlated. This filter by itself never proves a match.
export function potential(box,sample){
  const [x,y,r,b]=box,h=sample.length,w=sample[0].length;
  const locations=(r-x+2-w)*(b-y+2-h);
  const bins=by(sample.flat(),v=>v);
  let bits=0;
  for(const a of bins.values())bits+=a.length*Math.log2(h*w/a.length);
  return {bits,address:Math.log2(locations)};
}
export function examples(s){
  const fields=[];
  for(const t of s.all){
    if(t.rectangular)continue;
    const q=framed(s,t);
    if(!q||q.blank!=null)continue;
    const sample=crop(s.rows,q.box),inks=new Set(sample.flat());
    if(inks.size>=2)fields.push({box:q.box,sample,inks});
  }
  if(fields.length<2)return [];
  const marks=meters(s,false).map(g=>g.order.map(t=>t.p)).filter(g=>outlier(s.rows,g));
  const candidates=[];
  for(const a of fields)for(const b of fields){
    const [x,y,r,e]=a.box,[u,v,q,d]=b.box;
    if(!(x>q||u>r||y>d||v>e)||!(r-x>q-u&&e-y>d-v))continue;
    if(![...b.inks].every(k=>a.inks.has(k)))continue;
    const axes=marks.filter(g=>g.every(p=>!contains(a.box,p)&&!contains(b.box,p)));
    if(!axes.length)continue;
    const {bits,address}=potential(a.box,b.sample);
    if(bits<=address)continue;
    const {related,hits}=occurrences(s.rows,a.box,b.sample,true);
    if(!related||hits.length>1)continue;
    candidates.push({box:a.box,exemplar:b.box,sample:b.sample,axes,
      support:bits-address});
  }
  return candidates.sort((a,b)=>b.support-a.support);
}

// Reject a constant indicator, and any purported index that refers
// to two different pictures in the same series of public frames.
export function correspondences(frames,model){
  const maps=[];
  for(const marks of model.axes){
    const slots=new Map();
    let conflict=false;
    for(const [i,rows] of frames.entries()){
      const p=outlier(rows,marks);
      if(!p||!agrees(rows,model.exemplar,model.sample))continue;
      const id=key(p),old=slots.get(id);
      if(old){
        if(!agrees(rows,model.box,old.display)){conflict=true;break}
        continue;
      }
      const {hits}=occurrences(rows,model.box,model.sample);
      slots.set(id,{p,i,display:crop(rows,model.box),hits});
    }
    if(!conflict&&slots.size>1)maps.push({marks,slots});
  }
  return maps.sort((a,b)=>b.slots.size-a.slots.size);
}
export class Exemplar{
  constructor(model,options={}){
    this.model=model;this.options=options;
    this.examined=new Set();
  }
  propose(s,menu){
    if(this.stopped||!menu.includes(6))return;
    const {box,exemplar,sample,support,axes}=this.model;
    if(!agrees(s.rows,exemplar,sample))return;
    const {hits}=occurrences(s.rows,box,sample);
    const common={support,box,terminal:false};
    const proof={law:'exemplar',box,exemplar,measured:this.observed,seen:this.maps?.[0]?.slots.size};
    if(hits.length===1)return {...common,remaining:1,terminal:true,
      command:{d:6,p:midpoint(hits[0])},proof:{...proof,to:hits[0],mode:'match'},
      learn:()=>{this.stopped=true}};
    if(!this.tested&&menu.includes(5)){
      return {...common,remaining:2,predicate:'persistentSample',
        rival:'the reference itself is replaced by the observation',command:{d:5},proof:{...proof,mode:'observe'},
        test:n=>agrees(n.rows,exemplar,sample),
        learn:(n,credit,ref,ok,film)=>{
          this.tested=true;
          if(!ok){this.stopped=true;return}
          this.observed=ref;
          this.maps=correspondences(this.options.noFilmEvidence?[]:film??[],this.model);
        }};
    }
    const row=this.maps?.[0],marks=row?.marks??axes[0];
    const selected=outlier(s.rows,marks);
    if(selected)this.examined.add(key(selected));
    const found=row&&[...row.slots.values()].find(a=>a.hits.length===1&&!this.examined.has(key(a.p)));
    const p=found?.p??marks.find(p=>!this.examined.has(key(p)));
    if(!p)return;
    return {...common,remaining:2,predicate:'indexedRecall',
      rival:'the marker only reports the picture or a new picture replaces it',command:{d:6,p},proof:{...proof,mode:'recall',
        from:selected,to:p,witness:found?.i,expected:found?.hits[0]},
      test:n=>String(outlier(n.rows,marks))===key(p)&&agrees(n.rows,exemplar,sample)&&
        (!found||agrees(n.rows,box,found.display)),
      learn:(n,credit,ref,ok)=>{
        this.examined.add(key(p));
        if(!ok)this.maps=[];
      }};
  }
}
