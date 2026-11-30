/** Constructed rooms. The only game assets consumed here are the physics cores. */

const paint = (width,height,spans,marks) => {
  const board=Array.from({length:height},()=>Array(width).fill('#'));
  for(const [y,from,to] of spans)board[y].fill('.',from,to+1);
  for(const [x,y,glyph] of marks)board[y][x]=glyph;
  return board.map(row=>row.join(''));
};

function hydraulic(roles, variant) {
  const powered=variant==='platform';
  const goalStart=powered?8:7, width=goalStart+roles.length+1;
  const goals=[...roles].map((_,i)=>[i+goalStart,1,'g']);
  const starts=[[1,1],[1,2],[2,3],[2,4]];
  const rows=paint(width,6,[[1,1,width-2],[2,1,4],[3,1,4],[4,1,4]],[
    ...[...roles].map((role,i)=>[...starts[i],role]),[3,1,'o'],[5,1,'~'],[4,3,'o'],
    ...(powered?[[6,1,'~']]:[]),...goals,
  ]);
  return {rows,circuits:[{id:'pressure',buttons:[{x:4,y:2}],color:10}],
    ...(powered?{platforms:[{at:{x:6,y:1},circuit:'pressure',activeWhen:'pressed'}]}
      :{gates:[{at:{x:6,y:1},circuit:'pressure',closedWhen:'released',direction:'W'}]})};
}

function optical(roles, variant) {
  const starts=[[1,1],[2,1],[1,2],[2,2]];
  const width=7+roles.length;
  const rows=paint(width,5,[[1,1,3],[2,1,5],[3,4,width-2]],[
    ...[...roles].map((role,i)=>[...starts[i],role]),[variant==='aligned'?4:5,2,'o'],[4,3,'1'],[5,3,'~'],
    ...[...roles].map((_,i)=>[6+i,3,'g']),
  ]);
  return {rows};
}

function mobileBridge(roles) {
  const width=8+roles.length;
  const starts=[[2,1],[4,2],[3,3],[2,4]];
  const rows=paint(width,6,[[1,1,width-2],[2,1,5],[3,1,4],[4,1,4]],[
    ...[...roles].map((role,i)=>[...starts[i],role]),[5,1,'~'],[5,2,'s'],[1,3,'o'],
    ...[...roles].map((_,i)=>[7+i,1,'g']),
  ]);
  return {rows,circuits:[{id:'pressure',buttons:[{x:1,y:2}],color:10}],
    gates:[{at:{x:6,y:1},circuit:'pressure',closedWhen:'released',direction:'W'}]};
}

function pressAndRelease(roles, plate) {
  const width=8+roles.length;
  const starts=[[1,1],[2,1],[2,3],[2,4]];
  return {rows:paint(width,6,[[1,1,width-2],[2,1,4],[3,1,4],[4,1,3]],[
    ...[...roles].map((role,i)=>[...starts[i],role]),[4,1,'o'],[5,1,'~'],
    ...[...roles].map((_,i)=>[7+i,1,'g']),
  ]),circuits:[{id:'press',buttons:[plate],color:10}],
  gates:[{at:{x:4,y:1},circuit:'press',closedWhen:'pressed',direction:'E'}]};
}

function twoWaterCuts(roles) {
  const width=11+roles.length, starts=[[1,1],[2,1],[1,2],[2,2]];
  return {rows:paint(width,5,[[1,1,3],[2,1,5],[3,4,width-2]],[
    ...[...roles].map((role,i)=>[...starts[i],role]),[5,2,'o'],[4,3,'1'],[5,3,'~'],[7,3,'o'],[8,3,'~'],
    ...[...roles].map((_,i)=>[10+i,3,'g']),
  ])};
}

function crowdedPress() {
  // A wall removes the west stance needed to push the gate's load manually.
  return {rows:paint(11,5,[[1,4,9],[2,1,4],[3,1,3]],[
    [4,1,'o'],[5,1,'~'],[1,2,'W'],[2,2,'T'],[1,3,'Z'],[2,3,'M'],
    [6,1,'g'],[7,1,'g'],[8,1,'g'],[9,1,'g'],
  ]),circuits:[{id:'press',buttons:[{x:3,y:3}],color:10}],
  gates:[{at:{x:4,y:1},circuit:'press',closedWhen:'pressed',direction:'E'}]};
}

function spec(id,content) {
  return {id,title:'Arène commune',facing:'E',...content};
}

export function* sharedArenaCandidates() {
  for(const roles of ['WT','WM','WB','WZ','WTB','WTZM']){
    if(roles.length===4){
      yield {family:'common_pressure',roles,variant:'gate',spec:spec('pressure-'+roles,hydraulic(roles,'gate'))};
      continue;
    }
    for(const variant of ['gate','platform']){
      yield {family:variant==='gate'?'common_pressure':'conditional_crossing',roles,variant,
        spec:spec(variant+'-'+roles,hydraulic(roles,variant))};
    }
  }
  for(const roles of ['TM','TB','TZ','BM','TBM','TBMZ']){
    yield {family:'prepare_reflection',roles,variant:'offset',spec:spec('reflect-'+roles,optical(roles,'offset'))};
  }
  // The already-aligned control must earn two distinct necessary stages too.
  yield {family:'prepare_reflection',roles:'TM',variant:'aligned',spec:spec('reflect-aligned',optical('TM','aligned'))};
  for(const roles of ['WB','TB','WBM','WBZ','WTB']){
    yield {family:'relocate_support',roles,variant:'movable',spec:spec('relocate-'+roles,mobileBridge(roles))};
  }
  for(const roles of ['TZ','TZB']){
    for(const [i,plate] of [{x:3,y:2},{x:1,y:4}].entries()){
      yield {family:'press_and_release',roles,variant:'plate-'+i,spec:spec('release-'+roles+'-'+i,pressAndRelease(roles,plate))};
    }
  }
  for(const roles of ['TM','TWM','TZWM']){
    yield {family:'two_water_cuts',roles,variant:'second_load',spec:spec('two-cuts-'+roles,twoWaterCuts(roles))};
  }
  yield {family:'press_and_release',roles:'WTZM',variant:'crowded',spec:spec('release-crowded',crowdedPress()),
    limit:{budget:48,stateCap:280000}};
}

export function sameViewCircuits() {
  const base=hydraulic('WT','gate');
  const circuits=[...base.circuits,{id:'other',buttons:[{x:3,y:2}],color:10}];
  return ['pressure','other'].map(id=>spec('wiring-'+id,{...base,circuits,
    gates:[{...base.gates[0],circuit:id}]}));
}

export function separateLaneControl() {
  return spec('rejection-separate-floor',{rows:['########','#W....g#','########','#T....g#','########']});
}
