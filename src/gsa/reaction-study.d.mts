type Pose={at:string;boxes:string[];seen:number};
type Layout={floor:Set<string>;targets:Set<string>};
type Step={d:number;after:Pose;interaction?:string};
type RecordStudy={
  boundary():void;
  preview(field:Layout,start:Pose,budget:number,path:Step[]):{path:Step[];record:{changed:boolean}}|undefined;
  observe(start:Pose,d:number,actual:Pose,field:Layout,expected:Pose,source:string,ref:string):void;
  propose(field:Layout,start:Pose,budget:number):Step[]|undefined;
  explanation(path:Step[]):unknown;
};
export function reactionStudy(world:unknown):RecordStudy|undefined;
