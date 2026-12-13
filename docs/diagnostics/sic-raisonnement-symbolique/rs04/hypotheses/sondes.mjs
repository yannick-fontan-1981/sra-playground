export function raccorderF(edit) {
  const ici = '      bindTransferableControlExperiment(scene, h, o);';
  edit(
    ici,
    ici +
      `
 if(h.relayField?.enquête&&!h.relay?.length)
  globalThis.suiteF({h,scene,pose:relayPose(scene,h),o,remaining});`,
  );
  const garde = "if(relayAgreement(after,h,step.relay.after,policy,'after',step.relay)){";
  edit(
    garde,
    `const enquête=h.relayField?.enquête;
 const testF=enquête?.attente??enquête?.trace.questions.at(-1)?.choix;
 if(testF&&step.relay.before.actors[step.relay.actor]===testF.origine&&step.relay.action===testF.action){
   const vu=relayPose(after,h);
   globalThis.lireF(h,sameRelayPose(vu,step.relay.after)?true:sameRelayPose(vu,step.relay.before)?false:null,a.observation_ref);
 }` + garde,
  );
}
