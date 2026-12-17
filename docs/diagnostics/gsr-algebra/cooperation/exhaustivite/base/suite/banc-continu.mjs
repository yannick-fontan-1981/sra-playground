export const ids=[0,1,2],answers=[...ids,...ids]
export function table(mask,keep){
  return [...ids.map(i=>[(mask>>i)&1,((keep>>i)&1)?i:i+3]),...ids.map(i=>['fin',i+3])]
}
