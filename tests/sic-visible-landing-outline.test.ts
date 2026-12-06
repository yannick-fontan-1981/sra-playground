import assert from 'node:assert/strict';
import test from 'node:test';
import { landingPeers, observeLandingOutline, reachedLandingOutline, selectionReachedPeer } from '../src/sic/visible-landing-outline.ts';

for (const pitch of [3, 5]) test(`a ${pitch}-pixel outline over a patterned surface predicts a landing to test`, () => {
  const size = 8 * pitch + 4, midpoint = Math.floor(pitch / 2);
  const board = () => Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => {
    if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) return 4;
    if (x >= 2 + 7 * pitch && y < 2 + 5 * pitch) return 5;
    return y < 2 + 4 * pitch ? 3 : 9;
  }));
  const paint = (rows: number[][], column: number, row: number, pixel: (x: number, y: number, old: number) => number) => {
    for (let y = 0; y < pitch; y++) for (let x = 0; x < pitch; x++) {
      const line = rows[2 + row * pitch + y]!, index = 2 + column * pitch + x;
      line[index] = pixel(x, y, line[index]!);
    }
  };
  const cross = (ink: number, marker?: number) => (x: number, y: number, old: number) =>
    x === midpoint || y === midpoint ? (x === pitch - 1 && marker !== undefined ? marker : ink) : old;
  const support = (x: number, y: number) => (x + y) % 2 ? 13 : 10;
  const before = board(), aligned = board(), landed = board();
  for (const frame of [before, aligned, landed]) paint(frame, 5, 5, support);
  paint(before, 1, 2, cross(12, 0));
  paint(aligned, 2, 2, cross(12, 0));
  paint(aligned, 5, 5, cross(1));
  paint(landed, 5, 5, cross(12, 0));

  const outline = observeLandingOutline(before, aligned);
  assert.ok(outline);
  assert.equal(outline.ink, 12);
  assert.equal(outline.landing[0], 2 + 5 * pitch);
  assert.equal(outline.actor[0], 2 + 2 * pitch);
  assert.equal(reachedLandingOutline(aligned, outline), false);
  assert.equal(reachedLandingOutline(landed, outline), true);

  const other = pitch === 3 ? 6 : 14;
  paint(landed, 3, 2, cross(other));
  paint(landed, 0, 0, cross(7));
  const peers = landingPeers(landed, outline, 3);
  assert.deepEqual(peers.map(peer => peer.peerInk), [other, 7]);
  assert.equal(selectionReachedPeer(landed, peers[0]!), false);
  paint(landed, 5, 5, cross(12));
  paint(landed, 3, 2, cross(other, 0));
  assert.equal(selectionReachedPeer(landed, peers[0]!), true);
  assert.equal(selectionReachedPeer(landed, peers[1]!), false);

  assert.equal(observeLandingOutline(aligned, aligned), undefined);
  paint(before, 5, 5, cross(1));
  assert.equal(observeLandingOutline(before, aligned), undefined);
});
