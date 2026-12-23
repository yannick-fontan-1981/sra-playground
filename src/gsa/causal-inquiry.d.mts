import type {Board,Prediction} from './autonomous.ts';
export class Inquiry {
 boundary():void;
 before(b:Board,c:Prediction['command']):unknown;
 after(b:Board,c:Prediction['command'],next:Board,win:boolean):unknown;
 choose(b:Board,p:Prediction):Prediction;
}
