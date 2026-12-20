// Reuse I3's receipt validation and tables, with I3B's three controlled arms.
process.env.GSA_REVIEW_ROUTING = '1';
await import('./i3-review.mjs');
