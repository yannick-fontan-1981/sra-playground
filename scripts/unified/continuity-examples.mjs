// Constructed examples for unit tests and dry runs. They are excluded
// from the later independent draw.
const swap=(on,off,remove,add,read)=>({on,off,remove,add,...read&&{read}});
const sensor={pin:7,pattern:[6,2,9],contacts:[{item:0,identity:7},{item:1,identity:9}]};
const read={pin:7,pattern:[6,5,3]};
const leave=swap([0],[],[0],[2]),occupy=swap([],[1],[],[1]),use=swap([1,2],[],[],[3],read);
export const opening={count:4,initial:[0],target:[3],signals:[sensor],
  moves:[leave,occupy,use],horizon:7,reset:true};
export const alternative={count:5,initial:[0],target:[3],signals:[sensor],
  moves:[occupy,leave,swap([0],[4,1],[],[4]),swap([4,0],[1],[4,0],[2,1]),use],
  horizon:7,reset:true};
export const reunion={...alternative,moves:[leave,swap([2],[0],[],[0]),
  swap([0],[1],[],[1]),swap([1],[2],[],[2]),swap([0,2],[],[],[3],read)]};
