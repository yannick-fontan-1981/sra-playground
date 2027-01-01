// Authority experiment. This description deliberately contains no goals,
// names, positions, controls, future returns, or proposed commands.
// "Measured" here would be misleading: all dates are forecasts.
function inside(x,n){
  return Number.isSafeInteger(x)&&x>=1&&x<=n;
}
export function openingWindow(project){
  if(!project)return {present:false};
  const horizon=project.steps.length;
  const obligations=project.basis.map(t=>inside(t.contact,horizon)?t.contact:null);
  const readings=project.info.map(t=>t.in).filter(t=>inside(t,horizon));
  if(!Number.isSafeInteger(project.exposure)||project.exposure<0||!horizon)
    throw new TypeError('Invalid opening project');
  return {present:true,horizon,exposure:project.exposure,readings,obligations};
}
export function responsibility(w,mode){
  if(!['guarded','permissive','cautious'].includes(mode))throw new TypeError('Invalid authority');
  if(!w.present)return {window:w,reason:'no-project',defer:false};
  const {exposure,readings,obligations}=w;
  const experimental=obligations.length>0&&obligations.every(n=>n!==null);
  // A contrast predicted before a projected achievement does not itself
  // guarantee the continuation. A plan serving only an inquiry has a
  // different obligation. Exposure alone does not date a contrast.
  const reason=!exposure?'unexposed':!readings.length?'undated':
    !obligations.length?'unspecified':experimental?'inquiry':'contingent';
  const defer=mode==='cautious'?exposure>0:mode==='guarded'&&reason==='contingent';
  return {window:w,reason,defer};
}
