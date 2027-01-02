// Examiner in C only. Distinct reply tables are held behind opaque
// contracts. Which possible reply actually arrives is never an input.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

function random(seed){
  let i=0;
  return n=>createHash('sha256').update(seed+'/'+i++).digest().readUInt32LE()%n;
}
function permute(xs,draw){
  const v=xs.slice();
  for(let i=v.length-1;i>0;i--){
    const j=draw(i+1);
    [v[j],v[i]]=[v[i],v[j]];
  }
  return v;
}
const values=n=>Array.from({length:n},(_,i)=>i);
const identities=(n,draw)=>permute(values(n*3+17),draw).slice(0,n);
const types=['refusal','partial','silent','surprise','delayed','terminal'];
export function scene(seed,params={}){
  const {name='preserve',kind='refusal',width=3,lag=0,late=0,delay=0,
    length=2,target=0,hit=false,similar=false,variant=false}=params;
  assert(types.includes(kind)&&width>=3);
  const draw=random(seed),models=values(width);
  const [fresh,key,license,ready,similarKey,old,receipt,record,scope]=identities(9,draw);
  if(kind==='partial')assert(target<2);
  const labels=identities(width+2,draw);
  const accept=models.map(i=>[labels[similar&&i===1?0:i]]);
  if(name==='common')for(const v of accept)v.push(labels[width]);
  const tools=[],responses={},roles={};
  const ids=identities(9,draw),right=[fresh,key,old];
  const identity=identities(width+8,draw),[refused,silent,other,end,partial,missing]=identity.slice(width);
  const yes=identity.slice(0,width);
  const deadline=1+1+length+1+lag+delay;
  function add(role,config,items){
    const id=ids.pop(),outcomes=permute(items.map(({when,actual,...x})=>
      ({visible:true,gives:[],loses:[],lag:0,...x})),draw);
    const readings=models.map(i=>items.filter(x=>x.when?.includes(i)).map(x=>x.value));
    const selected=items.filter(x=>x.actual);
    assert.equal(selected.length,1);
    responses[id]=selected[0].value;
    roles[id]=role;
    tools.push({id,needs:[],reads:true,duration:1,consumes:[],...config,readings,outcomes});
  }
  const all=models.map(i=>({value:yes[i],when:[i],actual:i===target,lag}));
  const weak=kind==='partial'?partial:kind==='silent'?silent:
    kind==='surprise'?other:kind==='terminal'?end:kind==='refusal'?refused:missing;
  const complete=name==='one-shot';
  const jeopardy=['preserve','failure','counterfeit','price','common','access'].includes(name);
  const locks=['failure','one-shot','uncertain','renewal'].includes(name);
  const common=[fresh];
  function initial(role,safe){
    const needs=safe?[fresh,license]:common;
    // Include the singleton outcome of every rival.
    const offers=models.map(i=>({value:yes[i],when:[i],actual:(hit||complete)&&i===target}));
    if(!complete){
      const effect=safe?[ready]:[ready,...(name==='renewal'?[record]:[])];
      const lost=(!safe&&jeopardy)||name==='renewal'?[key]:[];
      const gives=!safe&&name==='counterfeit'?[...effect,similarKey]:effect;
      offers.push({value:weak,visible:!['silent','refusal','terminal'].includes(kind),
        terminal:kind==='terminal',lag:kind==='delayed'?1:(!safe?late:0),
        gives,loses:lost,when:kind==='surprise'?[]:kind==='partial'?
          [0,1]:models,actual:!hit});
    }
    if(variant&&!complete){
      // A second residual can need a distinct independent witness.
      const alt={value:identity[width+6],visible:false,lag:0,when:models,
        gives:[receipt],loses:[key],actual:false};
      if(params.switch){
        for(const o of offers)o.actual=false;
        alt.actual=true;
      }
      offers.push(alt);
    }
    add(role,{needs,consumes:common},offers);
  }
  initial('brief',false);
  function acquire(role,needs,consumes,gives,duration,losses=[]){
    add(role,{reads:false,needs,consumes,duration},[
      {value:identity[width+7],visible:false,gives,loses:losses,actual:true}
    ]);
  }
  if(!locks){
    acquire('prepare',[fresh,old],[old],[license],1+delay,name==='access'?[key]:[]);
    initial('guarded',true);
  }
  if(name==='renewal')
    acquire('retrieve',[record,old],[record,old],[key],1+delay);
  if(name==='access')
    acquire('restore',[ready,license],[license],[key],1);
  if(variant)add('alternate',{needs:[receipt,old],duration:length},all);
  add('complete',{needs:[key,ready],duration:length},all);
  if(name==='price'){
    // A short, seemingly useful method with a mismatched evidence type.
    add('neighbour',{needs:[scope,ready],duration:1},all);
  }
  const index=permute(models,draw);
  const frame={remaining:params.remaining??deadline,rights:permute(right,draw),
    models:index.map(i=>({accept:permute(accept[i],draw)})),
    tools:permute(tools,draw).map(t=>({...t,needs:permute(t.needs,draw),readings:index.map(i=>t.readings[i])}))};
  return {name,kind,frame,roles,responses,actual:index.indexOf(target)};
}
export function examples(){
  const rows=[
    {},{hit:true},{kind:'partial'},{kind:'silent'},{kind:'surprise'},{kind:'delayed',remaining:6},
    {name:'failure'},{name:'failure',hit:true},{name:'common'},{name:'one-shot',remaining:2},
    {name:'access',remaining:6},{name:'renewal'},{name:'counterfeit'},
    {name:'uncertain',hit:true,remaining:2},{name:'uncertain',remaining:2},
    {name:'uncertain',kind:'terminal'},{name:'price',hit:false},
    {name:'timing',late:2},{name:'timing',late:1},{name:'timing',late:0},
    {name:'preserve',kind:'partial',similar:true},
    {name:'uncertain',variant:true,switch:true},
    {name:'uncertain',variant:true,switch:false}
  ];
  return rows.map((x,i)=>scene('development-'+i,x));
}

// Distinct parameter crosses withheld until the first source freeze.
// Each pair shares the presented problem, never a memory or actual reply.
export function corpus(seed){
  if(!seed)return {examples:examples()};
  assert.match(seed,/^[a-f0-9]{40}$/);
  const draw=random(seed);
  const groups={identity:[],window:[],recovery:[],bifurcation:[],boundary:[]};
  function pair(group,params){
    const alias=group+'/'+seed+'/'+groups[group].length;
    const conf={width:3+draw(2),length:1+draw(3),lag:draw(2),delay:draw(2),...params};
    conf.target=draw(conf.kind==='partial'?2:conf.width);
    const a=scene(alias,conf);
    const b=scene(alias,{...conf,...conf.variant?{switch:true}:{hit:true}});
    assert.deepEqual(a.frame,b.frame);
    assert.notDeepEqual(a.responses,b.responses);
    groups[group].push(a,b);
  }
  for(let i=0;i<24;i++){
    const kind=types[i%5];
    pair('identity',{name:i%2?'price':'counterfeit',kind,delay:1,late:0,
      remaining:i%3?12:7});
    pair('window',{name:'timing',delay:i%2,kind:['refusal','silent','surprise'][i%3],late:1+draw(4)});
    pair('recovery',{name:i%2?'access':'renewal',kind,remaining:5+draw(6)});
    pair('bifurcation',{name:'uncertain',kind,variant:true,remaining:4+draw(5),similar:i%3===0});
    pair('boundary',{name:i%4?'failure':'uncertain',kind:types[i%6],remaining:2+draw(3)});
  }
  return groups;
}
