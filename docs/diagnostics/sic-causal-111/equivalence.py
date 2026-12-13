"""Conservative offline inference from paired public returns, never from a game ID."""
def relation(trials,reference):
    """Each entry starts from the same public state and returns to it before the suffix."""
    index={tuple(t["pair"]):t for t in trials}
    if len(index)!=len(trials) or () not in index or tuple(reference) not in index:
        return {"status":"insufficient"}
    ref=index[tuple(reference)]
    if not ref["credited"] or not ref["frames"]:
        return {"status":"insufficient"}
    def equivalent(t):
        return t["credited"] and t["frames"]==ref["frames"]
    twins=[seq for seq,t in index.items() if seq and seq!=tuple(reference)
           and len(seq)==len(reference) and equivalent(t)]
    zero=index[()]
    if equivalent(zero):
        status="deletion_preserves_suffix"
    elif twins:
        status="duration_candidate" if zero["credited"] else "compensation_required_for_suffix"
    else:
        status="no_substitute_demonstrated"
    return dict(status=status,alternatives=twins,credit_without=zero["credited"],
        contradicted=[seq for seq,t in index.items() if len(seq)==len(reference) and not equivalent(t)])

def classify(proof):
    sign=proof['contrast']
    result=[dict(jeu="SIGN",niveau=6,**relation([
        dict(pair=t["prefix"],frames=t["suffix"],credited=t["credits"]==6) for t in sign['trials']],(1,2)))]
    for r in proof['transfer']:
        result.append(dict(jeu=r['game'],niveau=r['level'],**relation(r['trials'],r['reference'])))
    return result
