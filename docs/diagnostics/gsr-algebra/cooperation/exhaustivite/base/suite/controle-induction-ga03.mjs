import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {induction,verifyCut,experiments} from './induction-ga03.mjs'
const stats={graphs:0,sources:0,cuts:0,paths:0,terminations:0,machines:0,pairs:0,words:0}
const has=(rows,...xs)=>rows.some(r=>r.length===xs.length&&xs.every((x,i)=>x===r[i]))
const states=range(3),goals=[2]
for(const mask of range(512)){
  const edges=states.map(x=>states.filter(y=>mask&(1<<(3*x+y))))
  const candidate=states.filter(i=>mask&(1<<i))
  const safe=states.filter(i=>mask&(8<<i))
  const initial=mask%2?[0]:[0,1]
  const responses=edges.map((ys,i)=>[i,'a',ys])
  const {p,cut,check,proof}=induction({size:3,initial,goals,safe,candidate,actions:['a'],responses})
  const reached=new Set()
  for(const s of initial){
    const seen=new Set([s])
    for(const x of seen)for(const y of edges[x])seen.add(y)
    for(const x of seen)reached.add(x)
    const path=seen.has(2)
    assert.equal(has(cut('Unsat'),s),path)
    assert.equal(has(check('Verified'),s),!path)
    // Recherche indépendante de toutes les coupes.
    const cuts=range(8).map(k=>states.filter(x=>k&(1<<x))).filter(c=>c.includes(s)&&
      !c.includes(2)&&c.every(x=>edges[x].every(y=>c.includes(y))))
    assert.equal(!cuts.length,path)
    if(path){
      let x=s
      for(let i=0;i<3&&x!==2;i++){
        const step=cut('PathStep').find(([t,g,u])=>t===s&&g===2&&x===u)
        assert(step&&step[3]==='a'&&edges[x].includes(step[4]))
        x=step[4]
      }
      assert.equal(x,2)
      stats.paths++
    }else{
      const c=cut('Cut').filter(([a])=>a===s).map(([,x])=>x)
      assert(cuts.some(t=>t.length===c.length&&t.every(x=>c.includes(x))))
      assert(!verifyCut(p,[[s]],[[s,2],[s,s]])('Verified').length)
      stats.cuts++
    }
    // Déplier les branches jusqu'à la première répétition ou à une feuille.
    let loop=false,stuck=false
    function visit(x,anc){
      if(anc.includes(x)){loop=true;return}
      if(!edges[x].length&&x!==2)stuck=true
      for(const y of edges[x])visit(y,[...anc,x])
    }
    visit(s,[])
    assert.equal(has(proof('Diverges'),s),loop)
    assert.equal(has(proof('Blocked'),s),stuck)
    assert.equal(has(proof('Terminates'),s),!loop&&!stuck)
    if(!loop&&!stuck){
      const rank=x=>proof('Rank').find(([a,b])=>s===a&&x===b)[2]
      for(const x of seen)for(const y of edges[x])assert(rank(x)>rank(y))
      stats.terminations++
    }
    stats.sources++
  }
  assert.deepEqual(proof('Invariant').flat().sort(),[...reached].sort())
  assert.equal(!!proof('Proved').length,[...reached].every(x=>safe.includes(x)))
  const valid=initial.every(x=>candidate.includes(x))&&candidate.every(x=>
    safe.includes(x)&&edges[x].every(y=>candidate.includes(y)))
  assert.equal(!!proof('Inductive').length,valid)
  stats.graphs++
}
const base={size:2,initial:[0],safe:[0,1],candidate:[0,1],goals:[1],actions:['a','b']}
const partial=induction({...base,responses:[[0,'a',[0]]]})
for(const k of ['Inductive','Terminates','Proved'])assert(!partial.proof(k).length)
assert(!partial.cut('Sat').length)
const mixed=induction({...base,responses:[[0,'a',[1]],[0,'b',[0]],[1,'a',[]],[1,'b',[]]]})
assert(mixed.cut('Unsat').length&&mixed.proof('Diverges').length)
assert(!mixed.proof('Terminates').length)

function machines(n,actions,count){
  const labels=range(n).map(String),alphabet=range(actions).map(i=>'a'+i)
  for(const code of range(count)){
    const responses=labels.flatMap((x,i)=>alphabet.map((a,j)=>{
      const v=Math.floor(code/(2*n)**(i*actions+j))%(2*n)
      return [x,a,String(v%2),labels[Math.floor(v/2)]]
    }))
    const r=experiments({states:labels,actions:alphabet,responses})
    const get=(s,a)=>responses.find(([u,b])=>s===u&&a===b)
    function outputs(x,word){
      let stream=''
      for(const a of word){
        const row=get(x,a)
        stream+=row[2]
        x=row[3]
      }
      return stream
    }
    for(const x of labels)for(const y of labels){
      let words=[[]],d=0
      for(let i=1;i<=n*n;i++){
        words=words.flatMap(w=>alphabet.map(a=>[...w,a]))
        if(words.some(w=>outputs(x,w)!==outputs(y,w))){d=i;break}
      }
      assert.equal(has(r('Equivalent'),x,y),d===0)
      assert.equal(has(r('Different'),x,y),d>0)
      if(d){
        assert(has(r('Shortest'),x,y,d))
        let u=x,v=y
        const witness=[]
        for(let i=d;i>1;i--){
          const row=r('First').find(([a,b])=>a===u&&b===v)
          witness.push(row[2])
          u=row[3]
          v=row[4]
        }
        witness.push(r('Last').find(([a,b])=>a===u&&b===v)[2])
        assert.notEqual(outputs(x,witness),outputs(y,witness))
        stats.words++
      }
      stats.pairs++
    }
    stats.machines++
  }
}
machines(2,2,4**4)
machines(3,1,6**3)
const spec={states:['u','v'],actions:['a','b'],responses:[['u','a','0','u'],['v','a','0','v']]}
assert(has(experiments(spec)('Unknown'),'u','v'))
const sensor={...spec,responses:[...spec.responses,['u','b','0','v'],['v','b','1','u']]}
assert(has(experiments(sensor)('Shortest'),'u','v',1))
assert(has(experiments({...spec,actions:['a']})('Equivalent'),'u','v'))
assert.throws(()=>experiments({...spec,responses:[...spec.responses,...spec.responses]}),/ambiguë/)
console.log(JSON.stringify(stats))
