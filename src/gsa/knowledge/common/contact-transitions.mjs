// A site's availability is tested at the phase at which it is needed.
// Clients supply a view of the occupied sites, not a privileged list of
// objects that may be ignored. A participant can outlive one erosion.
export function applyChange(site,size,role,arrival,busy,loss){
  if(site<0)return {site,size};
  if(role==='erode')return size>1?{site,size:size-1}:{site:-1,size:0};
  if(role==='displace'&&arrival>=0&&!busy(arrival))
    return loss?.(arrival)?{site:-1,size:0}:{site:arrival,size};
  return {site,size};
}
