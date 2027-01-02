import './closed.mjs';
import {workshop} from './experiment-room.mjs';

const source='scope-experiments';
export const configuration={
  include:['witness-window'],flags:['observeWindow','noWindowAuthority','alwaysReopen'],
  changes:[
    [source,"import {sameCommand}",
      "import {reviewWindow} from '../experiments/witness-window.mjs';\nimport {sameCommand}"],
    [source,'const beforeCount=x.belief.size;',`const beforeCount=x.belief.size;
  if(options.observeWindow&&(action!=='point'||!stationary)){
    if(x.awaitingWindow)x.local=false;
    x.window=null;x.awaitingWindow=false;
  }`],
    [source,'x.local=!!frame;',`const window=options.observeWindow?reviewWindow(x,before,after,frame,g,options):null;
      x.local=!!frame||!!window?.reopen;`],
    [source,"return {...finish('measured','unique-contour'),frame};",
      "return {...finish('measured','unique-contour'),frame,...window&&{window}};"],
    [source,"return finish('contradicted','unconfirmed-contour');",
      "return {...finish('contradicted','unconfirmed-contour'),...window&&{window}};"]
  ]
};
export const build=()=>workshop(configuration);
