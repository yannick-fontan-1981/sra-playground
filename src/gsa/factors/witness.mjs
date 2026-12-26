// A final image may already show the next task. Recover a reading of
// the old support only when the intervention is observable there.
// Accept repeated flashes only if they agree on the measured facts.
// The expected answer, reward and candidate outcome are not inputs.
export function witness(film,read,key){
 let found,record;
 const indices=[];
 for(const [i,rows]of (film??[]).entries()){
   if(!rows?.[0]?.length)continue;
   const scene={rows,h:rows.length,w:rows[0].length};
   const data=read(scene);
   if(data==null)continue;
   const fingerprint=key(data);
   if(found&&fingerprint!==record)return;
   indices.push(i);
   record=fingerprint;
   found??={scene,data,indices};
 }
 return found;
}
