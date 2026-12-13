export function reprise(edit) {
  const ici = '      bindTransferableControlExperiment(scene, h, o);';
  edit(
    ici,
    ici +
      `
      if(h.relayField?.question&&!h.relay?.length){
        globalThis.poursuivre({h,scene,pose:relayPose(scene,h),decodeCell,o,remaining});
      }`,
  );
}
