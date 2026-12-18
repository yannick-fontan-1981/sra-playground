import assert from 'node:assert/strict'
import {joint,infer,simulate,local} from './trajectoires-gi01.mjs'

const rows=(p,k,w)=>assert.deepEqual(p(k).sort(),w.sort(),k)
const domain=['0','1']
const task={variables:['x','y'],actors:['a','b'],domain,start:{x:'0',y:'0'},goal:{x:'1',y:'1'},horizon:2}
const motion=(v,a)=>({scope:['-'+v,'@'+a,'+'+v],rows:[['0','0','0'],['0','1','1'],['1','0','1']]})
// Une ressource exclusive et un prérequis. B ne peut passer qu'après A.
const wait=joint({...task,constraints:[motion('x','a'),motion('y','b'),
  {scope:['@a','@b'],rows:[['1','0'],['0','1']]},
  {scope:['-x','@b'],rows:[['0','0'],['1','0'],['1','1']]}]}).proof
const [[only]]=wait('Plan')
rows(wait,'Plan',[[only]])
rows(wait,'Action',[[only,1,'a','1'],[only,1,'b','0'],[only,2,'a','0'],[only,2,'b','1']])
let plans=0
for(let m=0;m<16;m++){
  const options=Array.from({length:4},(_,i)=>[domain[i&1],domain[i>>1]]).filter((_,i)=>m>>i&1)
  const r=joint({...task,constraints:[motion('x','a'),motion('y','b'),{scope:['@a','@b'],rows:options}]})
  const p=r.proof,want=[]
  for(const [a,b] of options){
    if(a+b==='11')want.push('11')
    for(const [c,d] of options)if(a!==c&&b!==d)want.push(a+b+c+d)
  }
  const got=p('Plan').map(([h])=>{
    const seq=p('Action').filter(([q])=>q===h).sort().map(row=>row[3]).join('')
    for(const [q,j,x,v] of p('State'))if(h===q)
      assert.equal(v,String(Number(seq[x==='x'?0:1])*Number(j>0)+Number(j>1&&seq[x==='x'?2:3]==='1')))
    return seq
  })
  assert.deepEqual(got.sort(),want.sort())
  plans+=got.length
}
// Le déplacement active l'obstacle. L'unique action suivante est alors bloquée.
const push={variables:['x','wall'],actors:['a'],domain,start:{x:'0',wall:'0'},goal:{x:'0',wall:'1'},
  constraints:[{scope:['-x','-wall','@a','+x','+wall'],rows:[['0','0','1','1','1'],['1','0','1','0','1']]}],horizon:2}
rows(joint(push).proof,'Plan',[])
rows(joint({...push,goal:push.start,horizon:0}).proof,'Plan',[[0]])
assert.equal(joint(push,2).status,'interrupted')

const g={edges:[['s','a','l',0],['s','b','r',0],['r','c','t',1]],start:'s',goals:['t'],
  targets:[['left','l'],['right','t']],scores:[['s',0],['l',2],['r',0],['t',1]],ranks:[0,1,2],horizon:2}
const p=infer({...g,observed:[0]}).proof
rows(p,'Plausible',[['left'],['right']])
const [[bad,good]]=p('Inversion')
rows(p,'Rise',[[bad]])
rows(p,'Win',[[good]])
assert(p('End').some(([h,x])=>h===bad&&x==='l'))
rows(infer({...g,observed:[null,1]}).proof,'Plausible',[['right']])
rows(infer({...g,observed:[1]}).proof,'Plausible',[])

const nodes=['a','b','c']
let abstract=0,spurious=0,localCases=0
for(let m=0;m<64;m++){
  const edges=nodes.flatMap(x=>nodes.filter(y=>x!==y).map(y=>[x,y])).filter((_,i)=>m>>i&1)
  for(const detours of [0,1,2]){
    const scores=[['a',1],['b',0],['c',2]],rank=x=>new Map(scores).get(x)
    const q=local({start:'a',edges,scores,ranks:[0,1,2],detours})
    const seen=new Set()
    function visit(path,d){
      const x=path.at(-1);seen.add(x)
      for(const [u,v] of edges)if(u===x&&!path.includes(v)&&d>=Number(rank(v)<=rank(u)))
        visit([...path,v],d-Number(rank(v)<=rank(u)))
    }
    visit(['a'],detours)
    rows(q,'Best',[[[...seen].sort((x,y)=>rank(y)-rank(x))[0]]])
    localCases++
  }
  const cls=x=>x==='c'?1:0
  const q=simulate({classes:nodes.map(x=>[x,cls(x)]),start:'a',goals:['c'],edges:edges.map(([x,y])=>[x,'go',y])}).proof
  const has=k=>new Set(q(k).map(([h])=>h)),id=has('Plan'),falsePaths=has('Spurious')
  const step=(s,eq,c)=>new Set(edges.filter(([x,y])=>[...s].some(u=>eq(x,u))&&cls(y)===c).map(([,y])=>y))
  const paths=[]
  for(const [h] of q('Candidate')){
    const seq=q('Route').filter(([k])=>h===k).sort().slice(1).map(r=>r[2])
    paths.push(seq.join(''))
    const run=eq=>seq.reduce((s,c)=>step(s,eq,c),new Set(['a']))
    const ok=run((x,y)=>x===y).has('c')
    assert.equal(id.has(h),ok);assert.equal(falsePaths.has(h),!ok)
    if(!ok){
      const eq=(x,y)=>q('Refined').some(([k,u,v])=>k===h&&u===x&&v===y)
      assert(![...run(eq)].some(x=>eq(x,'c')))
      assert.equal(q('Gap').concat(q('GoalGap')).filter(([k])=>k===h).length,1)
      spurious++
    }
    abstract++
  }
  const expected=['1','01','11'].filter(s=>[...s].reduce((t,c)=>step(t,(x,y)=>cls(x)===cls(y),Number(c)),new Set(['a'])).size)
  assert.deepEqual([...new Set(paths)].sort(),expected.sort())
}
const plateau={scores:[['a',1],['b',1],['c',2]],ranks:[1,2],edges:[['a','b'],['b','a'],['b','c']],start:'a'}
rows(local({...plateau,detours:0}),'Best',[['a']])
rows(local({...plateau,detours:1}),'Trace',[['c',0,'a',0,1,'b',1],['c',1,'b',1,2,'c',1]])
const gap=simulate({classes:[['s',0],['t',0]],start:'s',goals:['t'],edges:[]}).proof
rows(gap,'GoalGap',[[0,0]])
console.log(JSON.stringify({plans,graphs:64,abstract,spurious,localCases}))
