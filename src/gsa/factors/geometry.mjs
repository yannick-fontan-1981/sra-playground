// Vector observables are separate from the labels of a grid or graph.
export const addVectors=(a,b)=>a.map((x,i)=>x+b[i]);
export const samePoint=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
export const determinant=([a,b],[c,d])=>a*d-b*c;
export const norm1=p=>Math.abs(p[0])+Math.abs(p[1]);
export const opposite=d=>d%2?d+1:d-1;
export const bounds=items=>[Math.min(...items.map(t=>t.x)),Math.min(...items.map(t=>t.y)),
  Math.max(...items.map(t=>t.r)),Math.max(...items.map(t=>t.s))];
export const margin=(s,t)=>Math.min(t.bbox[0],t.bbox[1],s.w-1-t.bbox[2],s.h-1-t.bbox[3]);
export const borderDistance=s=>t=>margin(s,t);
export const pixel=(s,[x,y])=>s.rows[y]?.[x];
export const squareDistance=(g,i,j)=>Math.max(Math.abs(i%g.w-j%g.w),Math.abs(Math.floor(i/g.w)-Math.floor(j/g.w)));
export const passable=g=>i=>i>=0&&!g.wall[i];
// The row-major chart is independent of glyphs, colours and square cells.
export function rectangle(w,h){
  return {
    point:i=>[i%w,Math.floor(i/w)],
    index:([x,y])=>x>=0&&x<w&&y>=0&&y<h?x+w*y:undefined
  };
}
