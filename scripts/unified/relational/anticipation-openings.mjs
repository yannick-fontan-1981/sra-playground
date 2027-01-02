// Public constructed demonstrations. No outcome, examiner's choice,
// direction of composition or target pair is supplied to the reader.
const fact=(kind,role,unit,power=2)=>({kind,subject:45,scope:81,role,unit,power});
const record=fact('reading','witness','source');
const decision=fact('conclusion','discriminant','judgement');
const source={...record,origin:13};
const offer=(id,gives,more={})=>({id,duration:1,lag:[0,0],needs:[],removes:[],gives,...more});

function frame(lifetime,possible=false){
  return {
    now:0,deadline:5,stock:[source],preserve:[record],goal:[decision],
    catalog:[
      offer(64,[{...record,origin:13}]),
      offer(38,[{...record,origin:54,power:1}]),
      offer(95,[{...decision,origin:32}],{duration:2,needs:[source],removes:[source]}),
      offer(11,[{...record,origin:42,ttl:lifetime,...possible&&{possible:true}}]),
      offer(82,[{...record,origin:73,unit:'report'}]),
      offer(49,[{...record,origin:56,ttl:1}])
    ]
  };
}
export const openings=()=>[frame(3),frame(2),frame(3,true)];
