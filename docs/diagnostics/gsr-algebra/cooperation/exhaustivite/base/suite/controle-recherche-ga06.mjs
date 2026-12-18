import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {explore,anytime} from './recherche-ga06.mjs'

const states=['s','m','g'],base={states,start:'s',goals:['g'],energy:3}
let cases=0,closed=0,plans=0
for(const mask of seq(64)){
  const edges=states.flatMap(x=>states.filter(y=>y!==x).map(y=>[x,y,y,y==='m'?0:x==='s'?3:1]))
    .filter((_,i)=>mask>>i&1)
  const spec={...base,edges}
  function walk(steps){
    const seen=new Set(),options=[]
    function visit(x,c,path){
      seen.add(x+c)
      if(x==='g')options.push([c,path])
      if(path.length>=steps)return
      for(const [u,a,v,d] of edges)if(u===x&&d+c<=3)visit(v,d+c,path+a)
    }
    visit('s',0,'')
    return {seen,options}
  }
  for(const i of seq(4)){
    const {seen,options}=walk(i),p=explore(spec,i)
    rows(p,'Consumed',[[i]])
    assert.deepEqual(new Set(p('Seen').map(([x,c])=>x+c)),seen)
    const done=walk(i+1).seen.size===seen.size
    assert.equal(!!p('Closed').length,done)
    assert.equal(!!p('Impossible').length,done&&!options.length)
    assert.equal(!!p('Unresolved').length,!done&&!options.length)
    const best=options.sort(([c,s],[d,t])=>c-d||s.length-t.length)[0]
    rows(p,'Best',best?[['new',best[1].length,'g',best[0]]]:[])
    if(best){
      const paths=[]
      function read(i,x,c,path){
        if(i===best[1].length){paths.push(path);return}
        for(const [,j,y,d,k,a,v,e] of p('Trace'))if(i===j&&x===y&&c===d)read(k,v,e,path+a)
      }
      read(0,'s',0,'')
      assert.deepEqual(paths.sort(),options.filter(([c,s])=>c===best[0]&&s.length===best[1].length).map(([,s])=>s).sort())
    }
    closed+=+done;plans+=+!!best;cases++
  }
}
const s={...base,edges:[['s','fast','g',3],['s','slow','m',1],['m','finish','g',1]],incumbent:['fast']}
const it=anytime(s,3)
const p=it.next().value
rows(p,'Best',[['old',1,'g',3]])
rows(p,'Cut',[[]])
assert.equal(it.next().value('Best').length,2)
rows(it.next().value,'Best',[['new',2,'g',2]])
it.return()
rows(p,'Trace',[['old',0,'s',0,1,'fast','g',3]])
rows(explore({...s,energy:2},0),'Rejected',[[]])
rows(explore({...s,forbidden:['m'],energy:2},1),'Impossible',[[]])
rows(explore({...s,incumbent:['slow']},0),'Rejected',[[]])
rows(explore({...s,start:'g',incumbent:undefined},0),'Best',[['new',0,'g',0]])
console.log(JSON.stringify({cases,closed,plans}))
