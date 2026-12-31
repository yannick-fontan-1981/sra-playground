// Distilled by scripts/unified/discover-pairs.mjs. A slot is a
// column of local equivalence labels. Sets and rows here MUST be
// singletons. Keep i < j. The left-hand argument to a join MUST be
// the complete equivalence relation, never an arbitrary graph.
export const signatures={
  pairs:[
    {"out":"serialOrder:edges","roles":["reads:sets","writes:sets"],"slots":[0,0],"agree":[true]},
    {"out":"historyConflicts:edges","roles":["before:seq","commands:seq","after:seq"],"slots":[0,0,1],"agree":[true,false]},
    {"out":"historyConflicts:edges","roles":["before:seq","commands:seq","after:seq"],"slots":[0,1,2],"agree":[true,true,false]},
    {"out":"exchangeable:edges","roles":["initialViews:seq","continued:rows","actions:seq"],"slots":[0,0,1],"agree":[true,false]},
    {"out":"exchangeable:edges","roles":["initialViews:seq","continued:rows","actions:seq"],"slots":[0,1,2],"agree":[true,true,false]},
    {"out":"inconsistent:edges","roles":["paths:rows","observations:rows"],"slots":[0,0],"agree":[false]},
    {"out":"sharedLineages:edges","roles":["training:sets","evaluation:sets"],"slots":[0,0],"agree":[true]},
    {"out":"decisivePairs:edges","roles":["forecasts:seq","choices:seq"],"slots":[0,0],"agree":[false]},
    {"out":"decisivePairs:edges","roles":["forecasts:seq","choices:seq"],"slots":[0,1],"agree":[false,false]},
    {"out":"blindSpots:edges","roles":["cases:sets","interpretations:sets"],"slots":[0,1],"agree":[true,false]}
  ],
  joins:[
    {"out":"paired:edges","roles":["send:edges","receive:edges"],"transpose":true},
    {"out":"impossiblePairs:edges","roles":["equations:edges","distinctions:edges"],"transpose":false}
  ],
  tally:{"producers":21,"bindings":58,"connectors":5,"orientations":10,"tests":125821}
};
for(const list of [signatures.pairs,signatures.joins]){
  for(const item of list){
    for(const key of ['roles','slots','agree'])if(item[key])Object.freeze(item[key]);
    Object.freeze(item);
  }
  Object.freeze(list);
}
Object.freeze(signatures.tally);
Object.freeze(signatures);
