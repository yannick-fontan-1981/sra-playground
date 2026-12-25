// Reproducible checkpoints of the same reasoner. This table is used by
// both the offline data gate and the isolated student. No world or donor
// is an argument. Removal switches are orthogonal to the checkpoint.
const checkpoints=['factoredspace','factoredpurpose','factoredorder','factoredprobe','factoreddelivery','factoredreference','factoredrewrite','factoredinitiative','factoredtransaction','factoredpersistence','factoredregistration','factoredanalogy','factoredinvariant','factoredremedy','factoredlinks'];
export function edition(name){
  const at=checkpoints.indexOf(name);
  return {shared:at>=0,spatial:at>=0,purpose:at>=1,precedence:at>=2,probe:at>=3,delivery:at>=4,reference:at>=5,rewrite:at>=6,initiative:at>=7,transactions:at>=8,recurrence:at>=9,registration:at>=10,analogy:at>=11,invariant:at>=12,repair:at>=13,chains:at>=14};
}
