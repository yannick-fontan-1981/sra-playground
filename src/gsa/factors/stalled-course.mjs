// Tolerate isolated mismatches. Revisit the authority of the plan
// only when the observation or the plan runs out of new evidence.
export class StalledCourse{
  reset(){
    this.returns=0;this.unanswered=0;this.failures=0;
    this.dead=0;this.reviews=0;this.doubt=0;
  }
  constructor(){this.reset()}
  assess(q){
    const repeated=q.familiar&&!q.afterReturn&&!q.closer;
    const question=q.unsupported||q.previousFailure;
    const costly=q.repeated&&!q.closer&&!q.afterReturn;
    const idle=q.open&&!q.closer;
    const revisit=q.returned&&!q.closer&&!q.afterReturn;
    const untested=idle&&question;
    const unproductive=untested||q.spent||q.persistent;
    const blocked=repeated&&(question||q.open||q.replan);
    const verify=costly||blocked;
    const combined=this.reviews>=1&&verify;
    return {
      repeated,question,costly,idle,revisit,untested,unproductive,blocked,verify,combined,
      recurring:this.returns>=1&&revisit,
      unanswered:this.unanswered>=1&&untested,
      deprived:this.unanswered>=2&&untested,
      retired:this.failures>=1&&q.contradiction,
      persists:this.dead>=1&&unproductive,
      multiple:this.doubt>=1&&repeated,
      crossed:this.returns>=1&&unproductive||this.dead>=1&&revisit,
      conjunction:repeated&&untested,
      unsupported:revisit&&question,
      openReturn:revisit&&idle,
      reconfirm:this.returns>=1&&revisit&&question,
      delayed:repeated&&this.dead>=1&&unproductive,
      reinforced:combined&&this.unanswered>=1,
      recurrentReview:combined&&this.dead>=1,
      released:combined&&this.dead>=1&&!q.afterReturn&&idle,
    };
  }
  accept(signs,claims){
    this.returns+=+claims.revisit;
    this.unanswered+=+claims.untested;
    this.failures+=+signs.contradiction;
    this.dead+=+claims.unproductive;
    this.reviews+=+claims.verify;
    this.doubt+=+claims.question;
  }
}
