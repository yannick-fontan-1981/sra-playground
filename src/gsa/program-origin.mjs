import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {diagram,activation,readFlight} from './port-diagram.mjs';
import {hypotheses,candidates,simulate,compatible} from './word-preimage.mjs';

const endpoint=path=>path.at(-1);
const wanted=m=>m.accents.filter(t=>t!==m.target);
function condition(m,prior){
  m.models=hypotheses(wanted(m),prior);
  if(!m.models.length)m.models=hypotheses(wanted(m));
}
// Preserve correlations between role assignments. An irrelevant effect
// avoided on the winning path is not silently promoted to a known law.
function combine(saved,models){
  const joint=new Map();
  for(const {fields} of models)for(const prior of saved.length?saved:[new Map()]){
    if(![...fields].every(([k,v])=>!prior.has(k)||prior.get(k)===v))continue;
    const pair=new Map([...prior,...fields]);
    joint.set(JSON.stringify([...pair].sort((a,b)=>a[0]-b[0])),pair);
    if(joint.size>4096)return saved;
  }
  return joint.size?[...joint.values()]:models.map(t=>t.fields);
}
export class ProgramOrigin extends Investigation {
  constructor(k){
    super(k,'program-origin');
    this.memories=[];
  }
  recognize(b){
    if(!licensed(b,6)||!licensed(b,5)||[1,2,3,4].some(d=>licensed(b,d)))return;
    const m=diagram(b.rows,this.target);
    if(!m)return;
    m.rejected=new Set();m.period=this.period;
    if(m.target!=null)condition(m,this.memories);
    return m;
  }
  decide(m,b){
    if(b.left<1)return;
    if(!m.offer){
      if(m.target==null){
        const seed=m.nodes.find(t=>t.ink===m.ground);
        if(!seed)return;
        m.offer={start:seed.id};
      }else m.offer=candidates(m)[0];
    }
    if(!m.offer)return;
    const {start,vote,coverage}=m.offer,p=m.nodes[start];
    const launch=m.arm?.p===start;
    if(launch&&!vote||!launch&&b.left<2)return;
    const use=launch&&vote.trial.paths.some(t=>t.length>1);
    return {command:launch?act(5):click(m.point([p.x+Math.floor(p.n/2),p.y+Math.floor(p.n/2)])),
      strength:launch?0.99:0.87,law:launch?use?'transport':'passage':'preparation',cost:launch?1:2,
      forecast:launch?vote.trial:{armed:start},
      evidence:{purpose:launch?'execute':'set-origin',layers:m.layers,origin:start,target:m.target,
        word:m.icons.map(t=>t.direction),hypotheses:m.models?.length,coverage,
        surviving:vote?.sizes,provisional:vote&&[...vote.fields],rejected:m.rejected.size}};
  }
  foresee(m,b,action,own){
    m.trial=undefined;
    const op=numberOf(action);
    const {x,y}=action.data??{};
    const launch=op===5||m.arm&&op===6&&m.icons.slice(0,1).some(t=>{
      const [a,b]=m.point([t.x,t.y]);
      return Math.max(Math.abs(a-x),Math.abs(b-y))<=(t.box[2]-t.box[0])/2;
    });
    if(!launch&&op===6){
      const p=m.nodes.find(t=>{
        const [a,b]=m.point([t.x,t.y]),[u,v]=m.point([t.x+t.n-1,t.y+t.n-1]);
        return x>=Math.min(a,u)-1&&x<=Math.max(a,u)+1&&y>=Math.min(b,v)-1&&y<=Math.max(b,v)+1;
      });
      if(!p)return;
      m.trial={select:p.id};
      const permitted=p.ink===m.ground;
      return [{relation:'arm-location',expect:permitted?p.id:m.arm?.p??'none',read:v=>v?.p??'none',
        laws:['preparation'],coherences:['C11','C13','C20'],prior:this.experience.get('arm'),
        rival:'edits the program, accumulates markers or permits a special start'},
        ...(permitted&&m.target!=null?[{relation:'armed-program',expect:m.target,read:v=>v?.color,
          laws:['preparation'],coherences:['C13','C21'],rival:'no relation between the arrows and the destination'}]:[])];
    }
    if(!m.arm||!m.models||!launch)return;
    const vote=m.offer?.start===m.arm.p?m.offer.vote:undefined;
    const trial=vote?.trial??(m.models?.length&&simulate(m,m.models[0].fields,m.arm.p));
    if(!trial)return;
    m.trial={launch:true,expected:trial};
    const prior=this.experience.get('flight');
    const questions=[
      {relation:'program-terminates-on-target',expect:trial.success,onCredit:true,
        read:(_,b,credit)=>credit,prior,laws:['passage','preparation'],coherences:['C13','C17','C21'],
        rival:'an intermediate contact validates or a move was not executed'},
      {relation:'instruction-endpoints',expect:trial.paths.map(endpoint),onCredit:true,
        read:v=>v&&!v.endpoints.includes(undefined)?v.endpoints:undefined,
        laws:['passage'],coherences:['C05','C13','C17'],rival:'nearest vertex or reciprocal vertical ports'},
      {relation:'internal-arrivals',expect:trial.paths,onCredit:true,
        read:v=>v&&!v.paths.flat().includes(undefined)?v.paths:undefined,
        laws:['transport'],coherences:['C12','C21','C22'],rival:'one instruction always yields exactly one segment'}
    ];
    return questions;
  }
  perceive(m,b,action,next){
    if(m.trial?.launch)return readFlight(m,next.film);
    if(m.trial)return activation(m,next.rows);
  }
  revise(m,b,action,next,credit,own,v,results){
    if(!m.trial){m.arm=undefined;m.offer=undefined;return}
    if(!m.trial.launch){
      if(!v){
        m.rejected.add(m.trial.select);m.offer=undefined;
        return {learned:true,reason:'origin refused'};
      }
      if(results[0].matched)this.experience.set('arm',results[0].proof);
      m.arm=v;
      if(m.accents.includes(v.color)&&m.target!==v.color){
        m.target=v.color;m.offer=undefined;
        condition(m,this.memories);
      }
      if(m.offer?.start!==v.p)m.offer=undefined;
      return {armed:v.p};
    }
    const n=m.models.length,p=m.arm.p;
    const test=models=>models.filter(({fields})=>compatible(simulate(m,fields,p),v,credit));
    let remaining=test(m.models);
    if(!remaining.length)remaining=test(hypotheses(wanted(m)));
    if(remaining.length){
      m.models=remaining;
      this.memories=combine(this.memories,remaining);
    }
    if(results[1].matched){
      this.experience.set('flight',results[1].proof);
      if(v?.periods.length===1)this.period=v.unit;
    }
    const divergent=v?.paths.findIndex((t,i)=>JSON.stringify(t)!==JSON.stringify(m.trial.expected.paths[i]));
    const notes=[{before:n,after:remaining.length,origin:p,firstMismatch:divergent,
      observedPeriod:v?.unit,arrivals:v?.paths,classes:wanted(m).map(ink=>
        [ink,[...new Set(remaining.map(t=>t.fields.get(ink)))]])}];
    if(credit){this.target=m.target;return {objective:'credited',notes}}
    // An unsuccessful launch can restore the unarmed diagram itself.
    // Do not spend a separate host action unless a marker persists.
    m.rejected.add(p);m.offer=undefined;m.arm=activation(m,next.rows);
    if(m.arm)return {learned:true,blocked:true,reason:'failed word still armed',back:2,notes};
    return {learned:true,notes};
  }
  restore(m,b){
    m.offer=undefined;m.arm=activation(m,b.rows);
    return !m.arm;
  }
}
