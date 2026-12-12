import fs from 'node:fs';
const inject=(p,src,repl)=>{const s=fs.readFileSync(p,'utf8');if(!s.includes(src))throw Error(src);fs.writeFileSync(p,s.replace(src,repl))};
inject('src/sic/resolution-explanation-migration.ts','    if (exact) return exact;',`    if (exact) return exact;
    const n=choice?.capturedAt?.sequence, k=input.gameCode;
    const token=k&&n!=null&&signatures[k]?.[field]?.[n];
    if(token){
      const digest=exactFieldDigest(input), raw=resolutionSentence(clause,palette,choice), plan=planReading(input);
      console.log('MISS '+JSON.stringify({k,n:n+1,field,token,digest,raw,plan,choice,clause,legacy,returnedRef:input.returnedRef}));
    }`);
const p=process.env.D+'/../delivery/ordinary.mjs';
inject(p,'const page=await context.newPage();',`const page=await context.newPage();
      const seen=new Set();
      page.on('console',m=>{
        const s=m.text();
        if(!s.startsWith('MISS ')||seen.has(s))return;
        seen.add(s);
        const o=JSON.parse(s.slice(5));
        writeFileSync(join(out,game+'.miss'),s.slice(5)+'\\n',{flag:'a'});
      });`);
inject(p,"    assert.deepEqual(report.delta.map",`    const unexpected=report.delta.filter(d=>!reviewed.some(x=>d.at===game+'/'+x.sequence+'/'+x.field&&d.after.text===x.text));
    if(unexpected.length)console.log('REGRESSION',game,unexpected.length,unexpected.slice(0,25).map(d=>d.at).join(' '));
    assert.deepEqual(report.delta.map`);
