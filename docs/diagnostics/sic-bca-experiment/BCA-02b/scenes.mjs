// Development fixtures only. Feed the observer individual grids and clicks.
// Centres, source indices, values and nominal answers belong to the scorer.
const blank = () => Array.from({length:64}, () => Array(64).fill(0));
function fill(grid, [x,y], w, h, color) {
  const dx = (w-1)/2, dy = (h-1)/2;
  for (let j=y-dy; j<=y+dy; j++) grid[j].fill(color, x-dx, x+dx+1);
}
function stamp(grid, [x,y], rows, color) {
  rows.forEach((line,j) => [...line].forEach((cell,i) => {
    if (cell === '#') grid[y+j-(rows.length-1)/2][x+i-(line.length-1)/2] = color;
  }));
}

const inks = [9,12];
const emblems = [
  ['....#..','...##..','..##...','.#####.','...##..','..##...','..#....'],
  ['..###..','..###..','.#####.','#######','###.###','...#...','..###..'],
];
function subject(grid, centre, id) {
  stamp(grid, centre, emblems[id], inks[id]);
}

// The two legitimate values have equal ink, bounds and component counts.
// Their relative arrangement distinguishes them. The last two are distractors.
const offsets = [
  [[-3,-3],[3,3]], [[-3,3],[3,-3]],
  [[-3,0],[3,0]], [[0,-3],[0,3]],
];
function sample(grid, [x,y], value) {
  fill(grid, [x,y], 13,13, 5);
  for (const [dx,dy] of offsets[value]) stamp(grid, [x+dx,y+dy], ['.#.','###','.#.'], 8);
}

// Defaults give two direct reads, left command first, the first subject
// requested, and the values in index order. Faults alter pixels only.
export function build({
  cue='rim', page=true, cross=false, reverse=false,
  request=0, values=[0,1], swap=false, fault=null
}={}) {
  if (!['rim','inset'].includes(cue) || ![0,1].includes(request) ||
      values.length !== 2 || !values.every(v => v === 0 || v === 1) ||
      ![null,'ambiguous','wrong','mark','noSubject','twoRequests','twins','unrelated'].includes(fault))
    throw new RangeError('Invalid development fixture');
  const initial=blank(), final=blank();
  const controls=[[15,54],[48,54]], sources=[[15,9],[48,9]], choices=[[15,40],[48,40]];
  const order=reverse ? [1,0] : [0,1];
  const destination=i => cross ? 1-i : i;
  for (const i of [0,1]) {
    fill(initial, sources[i], 19,13, 2);
    fill(initial, sources[i], 17,11, 3);
    subject(initial, sources[i], i);
    const [x,y]=controls[i], linked=destination(i);
    fill(initial, controls[i], 23,13, cue==='rim' ? inks[linked] : 6);
    fill(initial, controls[i], 19,9, 4);
    stamp(initial, controls[i], ['..#..','.###.','#####','..#..','..#..'], 7);
    if (cue==='inset') fill(initial,[x-6,y], 5,5, inks[linked]);
    if (fault==='ambiguous' && i===order[0]) fill(initial,[x+6,y], 5,5, inks[1-linked]);
  }

  const reads=order.map((i,j) => {
    const after=page ? blank() : initial.map(row => row.slice());
    const source=destination(i), value=values[source], defect=j===0 ? fault : null;
    fill(after, [31,31], 39,21, 1);
    if (defect!=='noSubject') subject(after, [21,31], defect==='wrong' ? 1-source : source);
    if (defect==='mark') fill(after,[40,31], 9,3, 10);
    else sample(after, [40,31], value);
    return {before:initial, xy:controls[i], after, source, value};
  });

  subject(final,[31,12],request);
  if (fault==='twoRequests') subject(final,[48,12],1-request);
  const target=values[request];
  for (const i of [0,1]) {
    const offered=swap ? 1-i : i;
    sample(final,choices[i],fault==='twins' ? target : fault==='unrelated' ? offered+2 : offered);
  }
  const answer=choices[swap ? 1-target : target];
  return {initial,reads,final,answer,controls,sources,choices};
}
