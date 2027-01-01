// Two levels of justification. Cost breaks ties within a level.
// Merely *considering* a proposal must never set a bound. A candidate
// which can still improve the evidence class deserves its full check.
export const cheaper=(a,b)=>a.some((v,i)=>v<b[i]&&a.slice(0,i).every((w,j)=>b[j]===w));

export function competition({first=false,preferEvidence=true}={}){
  let strong,ordinary;
  const improves=(next,current)=>!current||!first&&cheaper(next,current);
  return {
    worth(price,canStrengthen){
      if(strong)return improves(price,strong);
      return improves(price,ordinary)||canStrengthen();
    },
    accept(price,strengthened){
      if(!preferEvidence||strengthened){
        if(improves(price,strong))strong=price;
      }else if(improves(price,ordinary))ordinary=price;
    }
  };
}