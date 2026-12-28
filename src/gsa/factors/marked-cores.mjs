// Centre marks survive nesting better than a test at the edge of a tile.
// Return all readings. A second compatible object is not a unique match.
export function markedCores(grid,rows,mark,inks,distance=1){
  const allowed=new Set(inks);
  const a=[];
  if(!Number.isInteger(distance)||distance<1||distance*2>=grid.stride)return a;
  for(const [i,t]of grid.cells.entries()){
    const [x,y]=t.source;
    if(rows[y]?.[x]!==mark)continue;
    const ink=rows[y]?.[x-distance];
    if(ink===mark||!allowed.has(ink)||rows[y]?.[x+distance]!==ink||
      rows[y-distance]?.[x]!==ink||rows[y+distance]?.[x]!==ink)continue;
    a.push({i,ink});
  }
  return a;
}
export function centered(grid,rows,mark,ink,distance=1){
  const cores=markedCores(grid,rows,mark,[ink],distance);
  if(cores.length===1)return cores[0].i;
}

// Deliberately describe the hypothesis, not a set of memorised hit points.
// The caller must first have separated the candidate panels.
export function panelAt(roles,[x,y]){
  const which=roles.flatMap(({box:b},j)=>
    b&&x>=b.l&&x<=b.r&&y>=b.u&&y<=b.b?[j]:[]);
  return which.length===1?which[0]:-1;
}

// Count arrivals and departures separately. A destination and its occupant
// can have the same pigment, making a net pixel count misleading.
export function changedMaterial(m,before,after,i,ink){
  const tile=m.cells[i];let gained=0,lost=0,changed=0;
  if(!tile)return;
  for(let y=tile.y;y<tile.y+m.stride;y++)for(let x=tile.x;x<tile.x+m.stride;x++){
    const a=before[y]?.[x],b=after[y]?.[x];
    if(a===b||a==null||b==null)continue;
    changed++;
    if(a===ink)lost++;
    if(b===ink)gained++;
  }
  return {gained,lost,changed};
}
