// A command is initially just a name. A displacement proposes a meaning
// for it. Two moving objects can disagree, an autonomous movement can
// mislead, and an unchanged or censored view supplies no direction.
import {displacements,unit,move,descriptive} from './scene.mjs';
import {encode,checkTree,predict} from './induction.mjs';
import {injections} from './permutation.mjs';

export const properties=['solitary','rare','replica','square','uniform','filled','dot','line','slender',
  'deep','edge','marginal','junction','embedded','marks','pattern','boundary','isolated',
  'single','common','unopposed','unchangedOthers','short','stride','manySteps','small','broad',
  'interior','sameScale','longitudinal'];
export const directions=[1,2,3,4];
export function changes(before,after,delta=displacements(before,after)){
  const {pairs,lost,gain}=delta;
  const rows=[];
  for(const {old:t,now,d:[x,y]}of pairs){
    if((x===0)===(y===0))continue;
    const heading=directions.find(i=>unit[i][0]===Math.sign(x)&&unit[i][1]===Math.sign(y));
    const distance=Math.abs(x)+Math.abs(y);
    rows.push({t,now,heading,distance});
  }
  return rows.map(({t,now,heading,distance})=>{
    const agreeing=rows.filter(q=>q.heading===heading).length;
    const span=heading<=2?Math.min(before.h,after.h):Math.min(before.w,after.w);
    const facts={...descriptive(t),single:rows.length===1,common:agreeing>1,unopposed:agreeing===rows.length,
      unchangedOthers:pairs.length===lost.length&&pairs.length===gain.length,
      short:distance<=t.scale,stride:distance===t.scale,manySteps:distance>2*t.scale,
      small:distance*8<=span,broad:distance*3>span,interior:now.margin>0&&t.margin>0,
      sameScale:t.scale===now.scale,longitudinal:heading<=2?t.b>t.a:t.a>t.b};
    return {heading,mask:encode(facts,properties)};
  });
}

// Each observation contributes at most one vote per direction regardless
// of population. Do not count a hundred moving samples as a hundred trials.
export function support(changes,tree){
  const votes=[0,0,0,0];
  for(const {heading,mask}of changes){
    const p=tree?predict(tree,mask,undefined,properties):1;
    if(!Number.isFinite(p))continue;
    const weight=tree?Math.max(0,Math.round(16*(p-.5))):4;
    votes[heading-1]=Math.max(votes[heading-1],weight);
  }
  const floor=Math.min(...votes);
  return votes.map(t=>t-floor);
}
const zero=()=>directions.map(()=>0);
export class ControlAlphabet{
  constructor(tree){
    if(tree)checkTree(tree,properties);
    this.tree=tree;
    this.mass=directions.map(zero);
    this.count=zero();
    this.fit=injections(this.mass);
  }
  note(key,reading){
    if(!move(key)||!reading.length)return;
    const votes=support(reading,this.tree);
    if(!votes.some(Boolean))return;
    const r=this.mass[key-1];
    this.count[key-1]++;
    for(let j=0;j<4;j++)r[j]+=votes[j];
    this.fit=injections(this.mass.map(row=>row.map(n=>-n)));
    return votes;
  }
  contrasts(minimum=8){
    const meanings=new Set();
    for(const [i,row]of this.mass.entries()){
      if(this.count[i]<2)continue;
      const [j,k]=directions.slice().sort((a,b)=>row[b-1]-row[a-1]);
      if(row[j-1]-row[k-1]>=minimum)meanings.add(j);
    }
    return meanings.size;
  }
  choices(intent){
    const column=this.fit.extra.map(row=>row[intent-1]);
    const tied=directions.filter(k=>!column[k-1]);
    const margin=tied.length===1?Math.min(...column.filter(v=>v>0)):0;
    const key=tied.length===1?tied[0]:undefined;
    return {tied,margin,key,seen:key?this.count[key-1]:0};
  }
}

// Act only on an unambiguous correspondence. Disagreement is retained
// even when one interpretation has much more total weight. Weak initial
// evidence can be tested against the next independent channel.
export class Meanings{
  constructor(model,mode='joint'){
    this.contrast=['checkedLocal','checkedPrior','contrast'].includes(mode);
    this.mode=mode==='checkedLocal'?'local':mode==='checkedPrior'?'trained':mode;
    this.local=new ControlAlphabet();
    if(!['local','trained','joint','contrast'].includes(this.mode))throw Error('Unknown mode');
    if(this.mode!=='local')this.transferred=new ControlAlphabet(model.trust);
  }
  note(pressed,rows){
    const local=this.local.note(pressed,rows),trained=this.transferred?.note(pressed,rows);
    if(local||trained)return {local,trained};
  }
  advise(intent){
    if(!move(intent))return;
    const a=this.local.choices(intent),b=this.transferred?.choices(intent);
    const q=this.mode==='local'?a:b;
    const compare=this.mode==='joint'||this.mode==='contrast';
    const agree=!compare||a.key===b.key;
    const margin=compare?Math.min(a.margin,b.margin):q.margin;
    const contrasts=!this.contrast?undefined:this.mode==='local'?this.local.contrasts():
      this.mode==='trained'?this.transferred.contrasts():Math.min(this.local.contrasts(),this.transferred.contrasts());
    const key=agree&&margin>=8&&(contrasts==null||contrasts>=2)?q.key:undefined;
    return {intent,key,local:a,...b&&{trained:b},margin,...contrasts!=null&&{contrasts}};
  }
}
