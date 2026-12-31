// Extra human-designed counterexamples for aligned and constrained domains.
// The row factor is changed before the column factor. Expectations are in
// row-major order (00, 01, 10, 11). These experiments never enter the atlas.
const board=fill=>Array.from({length:5},()=>Array(5).fill(fill));
const trapped=board(0);
for (const [x,y] of [[1,2],[2,1],[2,3],[3,2]]) trapped[y][x]=1;
const likelihoods=[[0,0,.75],[0,1,.25],[1,0,.25],[1,1,.75]];
export const supplements=[
  ['world.containers.replace',[[[0],[0],[],[]],0,2,[0]],1,2,1,3,
    [[[],[0],[0],[]],[[],[0],[],[0]],[[0],[],[0],[]],[[0],[],[],[0]]]],
  ['world.motion.meeting',[[0,0],[3,0],[6,0],[1,0]],1,3,[4,0],[2,0],[3,6,2,3]],
  ['reasoning.abduction.confound',[[0,1,0,1,1],[0,0,0,0,0],[0,0,0,3,3]],0,1,
    [1,0,1,0,0],[0,0,1,1,1],[2,1.8,-2,-1.8]],
  ['reasoning.analogy.vector',[[[0,1],[1,2]],[[1,0],[0,1]],0,2],0,2,
    [[0,1],[0,2]],1,[[1,1],[0,1],[0,1],[-1,1]]],
  ['reasoning.experiment.evidence',[likelihoods,[.5,.5],[0]],0,2,
    [[0,0,.5],[0,1,.5],[1,0,.5],[1,1,.5]],[1],[[.75,.25],[.25,.75],[.5,.5],[.5,.5]]],
  ['reasoning.experiment.evidence',[likelihoods,[.5,.5],[0]],1,2,
    [.25,.75],[1],[[.75,.25],[.25,.75],[.5,.5],[.1,.9]]],
  ['reasoning.induction.threshold',[[0,2,5],[0,0,1]],0,1,
    [0,3,5],[0,1,1],[[3,5],[1,2],[4,5],[1,3]]],
  ['reasoning.navigation.mandated',[[[0,1],[1,2]],0,[2]],0,1,
    [[0,1],[0,2],[1,2]],1,[2,1,1,1]],
  ['reasoning.navigation.escape',[board(0),[2,2],board(4)],0,1,trapped,[0,0],[2,0,-1,0]],
  ['reasoning.navigation.escape',[board(0),[2,2],board(4)],0,2,trapped,board(0),[2,-1,-1,-1]],
  ['reasoning.navigation.escape',[board(0),[2,2],board(4)],1,2,[0,0],board(0),[2,-1,0,-1]],
  ['reasoning.planning.strips',[[0],[[0],[],[]],[[1],[1],[0]],[[],[],[]],[0,1]],2,3,
    [[],[1],[0]],[[0],[],[]],[[0],[1],[1],[1]]],
  ['reasoning.planning.regress',[[0],[[]],[[]],[[]],[1,-3]],2,3,
    [[1]],[[2]],[[-3,1],[1],[-3],[]]],
  ['mobilization.deadlines.window',[[0,2,3],[1,2,2],1],0,2,[0,1,4],2,[2,2,1,0]],
  ['mobilization.inquiry.decisionTree',[[[0,0,1,1],[0,1,0,1]],[0,1,0,1]],0,1,
    [[0,0,1,1],[0,1,1,0]],[0,1,1,0],[1,2,2,1]]
];
