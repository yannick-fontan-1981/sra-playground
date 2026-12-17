// Caméra de B24 partagée par les deux bancs. Réservée au juge.
export function camera(w,p,shape,swap){
  const size=shape==='anneau'?p:p*p
  const W=Math.ceil(Math.sqrt(size))+2,H=Math.ceil(size/(W-2))+2
  const frames=new Map()
  function render(symbol,t){
    const key=symbol+'/'+(t%2)
    if(!frames.has(key)){
      const index=(Number(symbol.slice(1))*(swap?2:1)+3)%size
      const grid=Array.from({length:H},()=>Array(W).fill(swap?7:3))
      const ink=swap?3:7
      grid[0][0]=ink
      grid[0][W-1]=(t%2)?ink:grid[0][W-1]
      grid[1+Math.floor(index/(W-2))][1+index%(W-2)]=ink
      frames.set(key,grid)
    }
    return frames.get(key)
  }
  const run=word=>w.run(word).map(render)
  return {run,render,size}
}
