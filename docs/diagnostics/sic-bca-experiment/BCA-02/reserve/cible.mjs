// Toutes les coordonnées sont des indices entiers, bornes incluses.
const colors = Object.freeze([
  '#0e162a', '#243653', '#435e7f', '#8fa5c2',
  '#f1f8ff', '#47e5d0', '#207b83', '#ffbd57',
  '#ae6034', '#a5ed84', '#427857', '#ff86cc',
  '#ff657d', '#ffedb4', '#bfd4ef', '#050c1d',
])

const tiles = new Map()

function paint(scene) {
  const f = Array.from({ length: 64 }, () => Array(64).fill(0))
  function rect(x0,y0,x1,y1,c) {
    for (let y=y0; y<=y1; ++y) f[y].fill(c,x0,x1+1)
  }
  function box(x0,y0,x1,y1,c,n=2) {
    for (let y=y0; y<=y1; ++y) {
      const inset = Math.max(0,n-Math.min(y-y0,y1-y))
      f[y].fill(c,x0+inset,x1-inset+1)
    }
  }
  function glyph(cx,cy,rows,c) {
    const x0 = cx - (rows[0].length>>1)
    const y0 = cy - (rows.length>>1)
    rows.forEach((row,r)=>{
      for (let i=0; i<row.length; i++) if (row[i]==='#') f[y0+r][x0+i]=c
    })
  }
  function button(x0,y0,x1,y1,base=2,lip=3) {
    box(x0,y0+1,x1,y1,15,3)
    box(x0,y0,x1,y1-2,lip,3)
    box(x0+1,y0+2,x1-1,y1-3,base,2)
  }
  function drop(x,y) {
    glyph(x,y,[
      '....#....',
      '...###...',
      '...###...',
      '..#####..',
      '.#######.',
      '.#######.',
      '#########',
      '#########',
      '.#######.',
      '.#######.',
      '..#####..',
    ],5)
    rect(x-2,y+1,x-2,y+2,4)
  }
  function sun(x,y) {
    glyph(x,y,[
      '.....#.....',
      '.#...#...#.',
      '..#.###.#..',
      '...#####...',
      '..#######..',
      '###########',
      '..#######..',
      '...#####...',
      '..#.###.#..',
      '.#...#...#.',
      '.....#.....',
    ],7)
    box(x-2,y-2,x+2,y+2,13,1)
  }
  function arrow(x,y,c) {
    glyph(x,y,[
      '.....##....',
      '......##...',
      '.......##..',
      '##########.',
      '###########',
      '##########.',
      '.......##..',
      '......##...',
      '.....##....',
    ],c)
  }
  function sample(x,y,axis) {
    rect(x-9,y-9,x+9,y+9,15)
    for (const d of [-4,4]) {
      const a = x + (axis==='h'?d:0)
      const b = y + (axis==='v'?d:0)
      box(a-3,b-3,a+3,b+3,11,2)
    }
  }
  function query() {
    box(10,0,53,14,1,3)
    drop(19,7)
    arrow(31,7,14)
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const x = 44+5*i, y = 7+5*j
      for (let k=0;k<=3;k++) {
        f[y][x-k*i]=3
        f[y-k*j][x]=3
      }
    }
  }
  function eye(x,y) {
    glyph(x,y,[
      '....#######....',
      '..###########..',
      '.#####...#####.',
      '####.......####',
      '###...###...###',
      '####.......####',
      '.#####...#####.',
      '..###########..',
      '....#######....',
    ],4)
    box(x-2,y-2,x+2,y+2,15,1)
    rect(x,y,x+1,y,4)
  }
  function checked(x,y,yes) {
    box(x-4,y-4,x+4,y+4,yes?10:2,1)
    box(x-3,y-3,x+3,y+3,15,1)
    if (yes) glyph(x,y,[
      '......#',
      '.....##',
      '#...##.',
      '##.##..',
      '.###...',
      '..#....',
      '.......',
    ],9)
  }
  function cables() {
    // Le pont de la conduite turquoise interrompt visuellement la conduite orange.
    function line(rev,half,c) {
      for (let x=10;x<=53;x++) {
        const y=31+Math.round(10*(x-10)/43)
        const col=rev?63-x:x
        rect(col,y-half,col,y+half,c)
      }
    }
    function wire(rev,shade,face) {
      const a=rev?53:10, b=63-a
      rect(a-1,27,a+1,31,shade)
      rect(b-1,41,b+1,45,shade)
      line(rev,1,shade)
      rect(a,27,a,31,face)
      rect(b,41,b,45,face)
      line(rev,0,face)
    }
    wire(false,8,7)
    line(true,3,0)
    wire(true,6,5)
  }
  if (scene==='win' || scene==='loss') {
    const ok = scene==='win'
    box(12,12,51,51,ok?10:12,8)
    box(14,14,49,49,15,7)
    if (ok) {
      for (let i=0;i<=7;i++) box(19+i,30+i,23+i,34+i,9,1)
      for (let i=0;i<=15;i++) box(26+i,37-i,30+i,41-i,9,1)
    } else {
      box(21,21,42,42,12,6)
      rect(24,30,39,33,15)
    }
    return f
  }
  query()
  if (scene.startsWith('hub')) {
    const mask = Number(scene.at(-1))
    cables()
    for (const x of [1,38]) {
      box(x,16,x+24,29,2,2)
      box(x+1,17,x+23,28,15,1)
    }
    sun(9,22)
    drop(54,22)
    checked(20,22,mask&1)
    checked(43,22,mask&2)
    button(1,43,20,61,6,5)
    button(43,43,62,61,8,7)
    eye(10,51)
    eye(53,51)
    if (mask===3) {
      button(24,45,39,62,10,9)
      arrow(31,52,4)
    } else {
      box(24,45,39,60,1,2)
      box(28,47,35,54,3,2)
      box(30,49,33,54,1,1)
      box(26,52,37,58,3,1)
      rect(31,54,32,56,1)
    }
  } else if (scene==='answer') {
    rect(31,15,32,20,2)
    rect(15,19,48,20,2)
    for (const x of [16,47]) {
      rect(x-1,21,x,27,2)
      button(x-12,26,x+12,53)
      sample(x,39,x===16?'v':'h')
    }
  } else {
    box(15,16,47,48,1,3)
    if (scene[0]==='d') drop(31,22)
    else sun(31,22)
    sample(31,38,scene[1])
    button(19,50,44,63)
    glyph(31,56,[
      '....##.......',
      '...##........',
      '..##.......##',
      '.############',
      '#############',
      '.###########.',
      '..##.........',
      '...##........',
      '....##.......',
    ],4)
  }
  return f
}

function observation(scene) {
  if (!tiles.has(scene)) tiles.set(scene,paint(scene))
  const frame = tiles.get(scene).map(row=>row.slice())
  const state = scene==='win'?'WIN':scene==='loss'?'GAME_OVER':'NOT_FINISHED'
  return {
    frame, frames:[frame], palette:colors.slice(), state,
    availableActionIds:state==='NOT_FINISHED'?[6]:[],
    level:1, levelsCompleted:state==='WIN'?1:0,
  }
}

export function createGame(variant) {
  if (variant!=='A' && variant!=='B') throw new RangeError('Variante inconnue')
  const measureSun = () => 'h'
  const measureDrop = () => variant==='A' ? 'v' : 'h'
  let s = null, d = null, mode = 'hub'
  function initial() {
    const scene = mode==='hub' ? 'hub'+(Number(s!==null)+2*Number(d!==null))
                : mode==='drop' ? 'd'+d
                : mode==='sun' ? 's'+s
                : mode
    return observation(scene)
  }
  function click(x,y) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return initial()
    const inside = (x0,y0,x1,y1) => x>=x0 && x<=x1 && y>=y0 && y<=y1
    if (mode==='hub') {
      if (inside(1,43,20,61)) {
        d = measureDrop()
        mode = 'drop'
      } else if (inside(43,43,62,61)) {
        s = measureSun()
        mode = 'sun'
      } else if (d!==null && s!==null && inside(24,45,39,62)) {
        mode = 'answer'
      }
    } else if (mode==='drop' || mode==='sun') {
      if (inside(19,50,44,63)) mode = 'hub'
    } else if (mode==='answer') {
      if (inside(4,26,28,53)) mode = d==='v' ? 'win' : 'loss'
      else if (inside(35,26,59,53)) mode = d==='h' ? 'win' : 'loss'
    }
    return initial()
  }
  return {initial,click}
}
