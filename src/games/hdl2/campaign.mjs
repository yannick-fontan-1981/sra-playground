/* HDL2 campaign. All action effects and room transitions are synchronous. */
import HDL2Engine from './engine.mjs';
import { frame as renderFrame } from './render.mjs';

const copy=x=>JSON.parse(JSON.stringify(x));
class HDL2Game {
  constructor(levels) {
    this.levels=levels;
    this.engine=new HDL2Engine(levels);
    this.completed=new Set();
    this.mode='campaign';
    this.status='NOT_FINISHED';
    this.totalActions=0;
    this.levelActions=Array(levels.length).fill(0);
    this.actionInput={id:0,data:{}};
    this.lastEvent=null;
    this.fullReset=true;
    this.lastFrames=[this.render()];
  }
  render(options={}) {
    return renderFrame(this.engine.state,this.engine.level,Object.assign({completed:[...this.completed],levelCount:this.levels.length},options));
  }
  observe() {
    return copy({game_id:'hdl2-v1',guid:'hdl2-browser',frame:this.lastFrames,state:this.status,
      levels_completed:this.completed.size,win_levels:this.mode==='practice'?1:this.levels.length,
      score:this.completed.size,available_actions:this.status==='NOT_FINISHED'?[1,2,3,4,5,6,7]:[],
      action_input:this.actionInput,full_reset:this.fullReset});
  }
  reset(options={}) {
    if(options.full) {
      this.mode='campaign';this.completed.clear();this.totalActions=0;
      this.levelActions=Array(this.levels.length).fill(0);this.engine.loadLevel(0);
    } else {
      this.totalActions+=1;
      this.levelActions[this.engine.state.levelIndex]+=1;
      this.completed.delete(this.engine.state.levelIndex);
      this.engine.loadLevel(this.engine.state.levelIndex);
    }
    this.status='NOT_FINISHED';this.fullReset=!!options.full;
    this.actionInput={id:0,data:{}};this.lastEvent={kind:'reset',blocked:false};
    this.lastFrames=[this.render()];return this.observe();
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Unknown level.');
    this.mode='practice';this.completed.clear();this.totalActions=0;
    this.levelActions=Array(this.levels.length).fill(0);this.engine.loadLevel(index);
    this.status='NOT_FINISHED';this.fullReset=true;this.actionInput={id:0,data:{}};
    this.lastEvent={kind:'practice',blocked:false};this.lastFrames=[this.render()];return this.observe();
  }
  step(action,data={}) {
    if(typeof action==='object'&&action!==null) {data=action.data||{};action=action.id;}
    const id=action==='RESET'?0:(typeof action==='string'&&/^ACTION[1-7]$/.test(action)?Number(action.slice(6)):action);
    if(!Number.isInteger(id)||id<0||id>7)throw new RangeError('Expected RESET or ACTION1–ACTION7.');
    if(id===0)return this.reset();
    if(this.status!=='NOT_FINISHED')throw new Error('This run is complete. RESET starts another attempt.');
    if(id===6&&(!Number.isInteger(data.x)||!Number.isInteger(data.y)||data.x<0||data.x>63||data.y<0||data.y>63))throw new RangeError('ACTION6 needs integer x and y in 0–63.');
    const index=this.engine.state.levelIndex;
    this.totalActions+=1;this.levelActions[index]+=1;
    this.fullReset=false;this.actionInput={id,data:id===6?{x:data.x,y:data.y}:{}};
    const event=this.engine.step(id,data);this.lastEvent=event;
    this.lastFrames=[];
    if(id===5||event.blocked||event.lateralExit||event.flash?.gates?.length||event.flash?.plates?.length)this.lastFrames.push(this.render({flash:event.flash}));
    this.lastFrames.push(this.render());
    if(event.solved) {
      this.completed.add(index);
      this.lastFrames.push(this.render());
      event.completedLevel=index;
      if(this.mode==='campaign'&&index<this.levels.length-1) {
        this.engine.loadLevel(index+1);
        this.lastFrames.push(this.render());
        event.advanced=true;
      } else this.status='WIN';
    }
    return this.observe();
  }
}

export default HDL2Game;
