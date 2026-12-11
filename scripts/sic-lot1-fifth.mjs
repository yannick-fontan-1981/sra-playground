// Keep the C4 proof parser and comparison semantics. Change only the source of candidates and parent seals.
process.argv.splice(2,0,'--fifth');
await import('./sic-lot1-fourth.mjs');
