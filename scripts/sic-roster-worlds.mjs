import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';

const quartetUrl=new URL('../experiments/sinking-star-ss25/src/core.ts',import.meta.url);
const merchantUrl=new URL('../experiments/sinking-star-ss23/src/core.ts',import.meta.url);
export const roleGlyphs=['W','T','Z','B','M'];

// Isolate the composition of the existing physics in a lab-only TypeScript
// module. Official sessions keep their original role declarations and compiler.
export async function loadRosterPhysics() {
  const isolated=new URL(quartetUrl);
  isolated.searchParams.set('roster-laboratory','1');
  const regular=readFileSync(quartetUrl,'utf8');
  const merchant=readFileSync(merchantUrl,'utf8');
  const branch=merchant.match(/  if\(hero.kind==='merchant'\)\{\r?\n[^\r\n]+\r?\n  \}else if\(hero.kind==='warrior'\)\{/);
  assert.ok(branch);
  let source=regular;
  const replace=(before,after)=>{
    const parts=source.split(before);
    assert.equal(parts.length,2,'Missing or repeated physics anchor: '+String(before));
    source=parts.join(after);
  };
  replace("export type HeroKind = 'warrior'|'thief'|'wizard'|'bard';","export type HeroKind = 'warrior'|'thief'|'wizard'|'bard'|'merchant';");
  replace("'#.~WTZBombD*sg1234'","'#.~WTZBMombD*sg1234'");
  replace("c==='W'||c==='T'||c==='Z'||c==='B'","c==='W'||c==='T'||c==='Z'||c==='B'||c==='M'");
  replace("c==='Z'?'wizard':'bard',at:p","c==='Z'?'wizard':c==='B'?'bard':'merchant',at:p");
  replace("  if(heroes.length!==4||(['warrior','thief','wizard','bard'] as const).some(kind=>heroes.filter(h=>h.kind===kind).length!==1)||goals.length!==4)throw new Error('SS25 requires one Warrior, one Thief, one Wizard, one Bard and four destinations.');",
    "  if(!heroes.length||heroes.length>5||new Set(heroes.map(h=>h.kind)).size!==heroes.length||goals.length!==heroes.length)throw new Error('The laboratory needs one distinct destination per role.');");
  replace('{warrior:0,thief:1,wizard:2,bard:3}','{warrior:0,thief:1,wizard:2,bard:3,merchant:4}');
  replace("  if(hero.kind==='warrior'){",branch[0].replaceAll('\r\n','\n'));
  replace("h.kind==='wizard'?15:6;","h.kind==='wizard'?15:h.kind==='merchant'?12:6;");
  const hook=registerHooks({load(url,context,next){
    if(url!==isolated.href)return next(url,context);
    return {format:'module-typescript',source,shortCircuit:true};
  }});
  try {
    return await import(isolated);
  } finally {
    hook.deregister();
  }
}

export function playRosterWorld(core,spec) {
  const session=new core.QuartetPuzzleSession([spec],'LAB0');
  return {observe:()=>session.observe(),step:(id,data)=>session.action(id,data),
    undo:()=>session.undo(),reset:()=>session.reset()};
}

export function* roleSets() {
  for(let mask=1;mask<2**roleGlyphs.length;mask++){
    yield roleGlyphs.filter((_,index)=>mask&(1<<index));
  }
}

export function placementWorld(roles,family) {
  if(family==='aura-relay'||family==='aura-groups'){
    assert.ok(roles.includes('B')&&(family==='aura-relay'?roles.length===2:roles.includes('W')&&roles.length>2));
    const partner=roles.find(role=>role!=='B');
    const rows=['############','############','#..B.....g.#',`####${partner}g######`,'############'];
    const gates=[{at:{x:9,y:2},circuit:'access',closedWhen:'released',direction:'W'}];
    for(const role of roles.filter(role=>role!=='B'&&role!==partner)){
      gates.push({at:{x:7,y:rows.length},circuit:'access',closedWhen:'released',direction:'W'});
      rows.push(`#..${role}.....g.#`,'############');
    }
    return {id:'laboratory',title:'Laboratory',facing:'E',
      rows,
      circuits:[{id:'access',color:10,buttons:[{x:5,y:3}]}],
      gates};
  }
  if(family==='relay'||family==='relay-split'){
    assert.ok(roles[0]==='W'&&roles.length>=3);
    const width=15,height=3*roles.length+2;
    const rows=Array.from({length:height},()=>Array(width).fill('#'));
    const gates=[];
    roles.forEach((glyph,index)=>{
      const y=1+index*3;
      rows[y].fill('.',1,width-1);
      rows[y][1]=glyph;
      rows[y][11]='g';
      if(index>0)gates.push({at:{x:8,y},circuit:family==='relay-split'&&index%2===0?'r':'q',closedWhen:'released',direction:'W'});
    });
    rows[1][3]=rows[1][4]='o';
    const first={x:4,y:1}, second={x:5,y:1};
    const circuits=family==='relay-split'?[{id:'q',color:10,buttons:[second]},{id:'r',color:12,buttons:[{x:6,y:1}]}]
      :[{id:'q',color:10,buttons:[first,second]}];
    return {id:'laboratory',title:'Laboratory',facing:'E',rows:rows.map(row=>row.join('')),circuits,gates};
  }
  if(family==='turn') {
    assert.equal(roles.length,1);
    return {id:'laboratory',title:'Laboratory',facing:'E',rows:[
      '#########', '#'+roles[0]+'....###', '#####.###', '#####.###', '#####..g#', '#########',
    ]};
  }
  const wide=family==='crossed';
  const width=wide?10:8;
  const height=roles.length*3+2;
  const grid=Array.from({length:height},()=>Array(width).fill('#'));
  roles.forEach((glyph,i)=>{
    const y=1+3*i, left=1+Number(wide&&i%2===1), right=width-2-(i%3);
    grid[y].fill('.',left,right+1);
    if(wide&&i+1<roles.length) {
      grid[y+1][right] = '.';
      grid[y+2][right] = '.';
      grid[y+3].fill('.',2,Math.max(right,width-2-((i+1)%3))+1);
    }
    grid[y][left]=glyph;
    grid[y][right]='g';
  });
  return {id:'laboratory',title:'Laboratory',rows:grid.map(row=>row.join('')),facing:'E'};
}

const press=(closedWhen='pressed')=>({
  circuits:[{id:'q',color:10,buttons:[{x:5,y:4}]}],
  gates:[{at:{x:8,y:4},circuit:'q',closedWhen,direction:'E'}],
});
const kind=(result,name)=>result.phases.find(phase=>phase.kind===name);
const moves=(result,name,n)=>kind(result,name)?.moves.length===n;
const east=4;
// Each local intervention names a physical transition and its expected
// consequence. Role supersets and mirrored rooms are generated separately.
const probes=[
  {name:'marche', focus:'W', objects:[], action:east, post:r=>moves(r,'walk',1)},
  {name:'poussée unitaire', focus:'M', objects:[[5,4,'o']], action:east, post:r=>moves(r,'push',2)},
  {name:'poussée en chaîne', focus:'W', objects:[[5,4,'o'],[6,4,'o']], action:east, post:r=>moves(r,'push',3)},
  {name:'poussée unitaire refusée devant une chaîne', focus:'M', objects:[[5,4,'o'],[6,4,'o']], action:east,
    post:r=>r.state.failed&&r.phases.length===0},
  {name:'traction arrière', focus:'T', objects:[[3,4,'o']], action:east, post:r=>moves(r,'pull',2)},
  {name:'chant de groupe', focus:'B', objects:[[5,5,'o'],[5,6,'o']], action:east, post:r=>moves(r,'song',3)},
  {name:'chant sélectif avec butée', focus:'B', objects:[[5,5,'o'],[5,6,'o'],[6,6,'#']], action:east,
    post:r=>moves(r,'song',2)},
  {name:'transport passif sans déclenchement du chant', focus:'W', other:[[5,4,'B']], objects:[[6,5,'o']], action:east,
    post:r=>moves(r,'push',2)&&!kind(r,'song')},
  {name:'poussée du groupe suivie d’une ouverture', focus:'W', minimumArity:2, objects:[], action:east,
    occupants:roles=>roles.filter(role=>role!=='W').map((role,i)=>[5+i,4,role]),
    devices:roles=>({circuits:[{id:'q',color:10,buttons:[{x:4+roles.length,y:4}]}],
      gates:[{at:{x:12,y:4},circuit:'q',closedWhen:'released',direction:'E'}]}),
    post:(r,roles)=>moves(r,'push',roles.length)&&kind(r,'push').moves.every(move=>move.actor==='hero')
      &&!!kind(r,'gate')&&r.state.gateClosed?.[0]===false},
  ...[true,false].map(complete=>({name:complete?'maintien simultané de tout le groupe':'pression incomplète refusant l’ouverture',
    focus:'W',minimumArity:2,objects:[],action:east,
    occupants:roles=>roles.filter(role=>role!=='W').map((role,i)=>[
      !complete&&i===roles.length-2?6:5,6+i*2,role,
    ]),
    devices:roles=>({circuits:[{id:'q',color:10,buttons:roles.map((_,i)=>({x:5,y:i===0?4:4+i*2}))}],
      gates:[{at:{x:12,y:4},circuit:'q',closedWhen:'released',direction:'E'}]}),
    post:r=>moves(r,'walk',1)&&!!kind(r,'gate')===complete&&r.state.gateClosed?.[0]===!complete,
  })),
  {name:'échange avec la première cible', focus:'Z', objects:[[6,4,'o'],[8,4,'o']], action:east,
    post:r=>moves(r,'swap',2)&&kind(r,'swap').paths[0].length===3},
  {name:'échange dévié par un miroir', focus:'Z', objects:[[6,4,'4'],[6,2,'o']], action:east,
    post:r=>moves(r,'swap',2)&&kind(r,'swap').paths[0].length===5},
  {name:'boucle optique et refus', focus:'Z', objects:[[7,4,'4'],[7,2,'3'],[3,2,'2'],[3,4,'1']], action:east,
    post:r=>r.state.failed&&!!kind(r,'swap-loop')},
  {name:'reflet géométrique', focus:'W', at:[6,4], objects:[[6,6,'1']], action:5, post:r=>moves(r,'reflect',1)},
  {name:'reflet refusé par obstacle', focus:'W', at:[6,4], objects:[[6,6,'1'],[8,6,'#']], action:5,
    post:r=>r.state.failed&&r.blockedMirrorIndices?.length===1},
  {name:'création d’appui par immersion', focus:'W', objects:[[5,4,'o'],[6,4,'~']], action:east,
    post:r=>moves(r,'push',2)&&r.state.supports.length===1},
  {name:'ouverture sur pression', focus:'W', objects:[], ...press('released'), action:east,
    post:r=>!!kind(r,'gate')&&r.state.gateClosed?.[0]===false},
  {name:'fermeture à deux poids', focus:'W', objects:[[6,5,'*']], ...press(),
    circuits:[{id:'q',color:10,buttons:[{x:5,y:4},{x:6,y:5}]}], action:east,
    post:r=>!!kind(r,'gate')&&r.state.gateClosed?.[0]===true},
  {name:'déplacement imposé par piston', focus:'W', objects:[[8,4,'o']], ...press(), action:east,
    post:r=>moves(r,'piston',1)},
  {name:'écrasement par piston avec butée', focus:'W', objects:[[8,4,'o'],[9,4,'#']], ...press(), action:east,
    post:r=>!!kind(r,'crush')&&r.state.stones.length===0},
  {name:'basculement de plateforme', focus:'W', objects:[[8,4,'~']], action:east,
    circuits:press().circuits,platforms:[{at:{x:8,y:4},circuit:'q',activeWhen:'pressed'}],
    post:r=>!!kind(r,'platform')&&r.state.platformActive?.[0]===true},
  {name:'contact létal d’un monstre', focus:'W', objects:[[6,4,'m']], action:east,
    post:r=>!!kind(r,'combat')&&r.state.dead},
  {name:'rencontre de monstres', focus:'W', objects:[[7,7,'m'],[8,7,'m']], action:east,
    post:r=>!!kind(r,'combat')&&r.state.monsters.length===0&&!r.state.dead},
];

function reflectSpec(spec,width) {
  const glyphs={1:'4',4:'1',2:'3',3:'2'};
  const point=p=>({...p,x:width-1-p.x});
  return {...spec,facing:'W',
    rows:spec.rows.map(row=>[...row].reverse().map(glyph=>glyphs[glyph]??glyph).join('')),
    circuits:spec.circuits.map(circuit=>({...circuit,buttons:circuit.buttons.map(point)})),
    gates:spec.gates.map(gate=>({...gate,at:point(gate.at),direction:gate.direction==='E'?'W':gate.direction})),
    platforms:spec.platforms.map(platform=>({...platform,at:point(platform.at)})),
  };
}

export function* mechanicalWorlds() {
  for(const probe of probes)for(const roles of roleSets()) {
    const others=probe.other??[];
    if(roles.length<(probe.minimumArity??1)||!roles.includes(probe.focus)||others.some(([, , role])=>!roles.includes(role)))continue;
    const occupants=probe.occupants?.(roles)??others;
    const devices=probe.devices?.(roles)??probe;
    const width=18,height=17;
    const rows=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>
      x===0||y===0||x===width-1||y===height-1?'#':'.'));
    roles.forEach((glyph,i)=>{
      const fixed=occupants.find(([, ,role])=>role===glyph);
      const [x,y]=glyph===probe.focus?(probe.at??[4,4]):(fixed??[2+i*3,14]);
      rows[y][x]=glyph;
      rows[2+i*2][15]='g';
    });
    for(const [x,y,glyph] of probe.objects)rows[y][x]=glyph;
    const spec={id:'laboratory',title:'Laboratory',facing:'E',rows:rows.map(row=>row.join('')),
      circuits:devices.circuits??[],gates:devices.gates??[],platforms:devices.platforms??[]};
    for(const reflected of [false,true])yield {name:probe.name,roles,focus:probe.focus,post:probe.post,reflected,
      action:reflected&&probe.action===east?3:probe.action,spec:reflected?reflectSpec(spec,width):spec};
  }
}

const passageSites=[13,14].flatMap(x=>[2,3,5,7,9,11].map(y=>[x,y]));

export function passageVariant(experiment, mask) {
  const {spec,reflected}=experiment;
  const rows=spec.rows.map(row=>[...row]);
  for(const [bit,[x,y]] of passageSites.entries()) {
    const col=reflected?rows[y].length-1-x:x;
    assert.equal(rows[y][col],'.');
    if(mask&(1<<bit))rows[y][col]='#';
  }
  return {...spec,rows:rows.map(row=>row.join(''))};
}

export const passageCapacity=2**passageSites.length;
