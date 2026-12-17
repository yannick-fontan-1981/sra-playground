// B12. Aucun symbole de commande privilégié, aucune famille, aucune
// observation cible. On cherche des substitutions sur un seul symbole.
// Le support est l'ensemble des mots d'apprentissage engendrés.
const sort=xs=>[...new Set(xs)].sort((a,b)=>a.length-b.length||(a<b?-1:a>b?1:0))
function expand(word,{symbol,unit,side},n){
  const pad=unit.repeat(n)
  return word.replaceAll(symbol,()=>side===0?pad+symbol:symbol+pad)
}
function* variants(word,rule,limit){
  for(let n=1;;n++){
    const out=expand(word,rule,n)
    if(out===word||out.length>limit)return
    yield out
  }
}
function* rules(seed,samples){
  const pieces=sort(samples.flatMap(w=>Array.from(w,(_,i)=>
    Array.from(w.slice(i),(_,j)=>w.slice(i,i+j+1))).flat()))
  const limit=samples.at(-1).length
  for(const symbol of new Set(seed))for(const unit of pieces)for(const side of [0,1]){
    const r={symbol,unit,side}
    const words=[...variants(seed,r,limit)]
    const matches=words.filter(w=>samples.includes(w))
    if(matches.length)yield {...r,matches}
  }
}
// Coût lexicographique : maximiser le nombre de souvenirs expliqués,
// minimiser le nombre de règles, puis la longueur totale des blocs.
// Garder tous les ex æquo plutôt que décider avec les résultats cibles.
export function learn(input){
  const samples=sort(input)
  if(!samples.length||!samples[0])throw Error('souvenirs vides')
  const programs=[]
  let best=Infinity
  for(const seed of samples.filter(w=>w.length===samples[0].length)){
    const options=[...rules(seed,samples)]
    function visit(i,chosen,covered,size){
      const missing=samples.length-covered.size
      // Chaque unité est au plus aussi longue que le plus long exemple.
      const scale=1+samples.length*samples.at(-1).length
      const cost=(missing*(samples.length+1)+chosen.length)*scale+size
      if(cost<best){best=cost;programs.length=0}
      if(cost===best)programs.push({seed,rules:chosen})
      for(let j=i;j<options.length;j++){
        const r=options[j],next=new Set([...covered,...r.matches])
        if(next.size>covered.size)visit(j+1,[...chosen,r],next,size+r.unit.length)
      }
    }
    visit(0,[],new Set([seed]),0)
  }
  return programs
}
export function propose(programs,limit,depth){
  const words=[]
  for(const {seed,rules} of programs){
    function visit(w,left,n){
      if(w.length<=limit)words.push(w)
      if(n===0)return
      for(const r of left)for(const v of variants(w,r,limit))
        visit(v,left.filter(s=>s!==r),n-1)
    }
    visit(seed,rules,depth)
  }
  return sort(words.filter(w=>w.length<=limit))
}
