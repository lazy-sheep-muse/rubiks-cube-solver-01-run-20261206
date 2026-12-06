// A Rubik's Cube solver that beats make.fun's two-phase 1.0.0 house baseline by searching harder, not differently:
// Herbert Kociemba's two-phase algorithm (twophase.mjs, cubejs-derived, see NOTICE) run in every one of the cube's
// 24 orientations, in two face-try orders, each with a fixed node budget, keeping the shortest solution found. The
// search counts nodes, never the clock, so two runs write the same bytes.
//
// Per cube: first bank a solution (the first one of at most 22 moves, as the baseline does), then improve it with
// 24 orientations x 2 face orders x 1,000,000 nodes at maxLength 21. Fixed budgets only: no Date, no Math.random,
// no environment reads beyond the input/output directories. Node 22, standard library only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTS, rotInfo, rotateString, mapMoveBack, invertPi } from './rotate.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed work per cube: 24 orientations x 2 face orders x this many nodes each.
const NODES_PER_ORIENTATION = 1_000_000;
const FACE_ORDERS = [
  [0, 1, 2, 3, 4, 5], // U R F D L B
  [5, 4, 3, 2, 1, 0], // B L D F R U: the same search in reverse try-order reaches different endpoints
];
const INFOS = ROTS.map(rotInfo);
const PIINV = INFOS.map((info) => invertPi(info.pi));

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Bank a solution first, so every cube is answered even if the improvement passes find nothing shorter.
  let best = solve(cube, { maxLength: 22, first: true }).moves;
  if (best === null) throw new Error(`${id}: no solution of at most 22 moves`);

  // par is never below 14 (scramble length 16 to 18, less two), so a banked solution of 14 moves or fewer
  // already scores the full 1,000 points: nothing shorter can beat it, and the improvement passes are skipped.
  if (best.length > 14) for (const order of FACE_ORDERS) {
    for (let k = 0; k < 24; k++) {
      const rotated = Cube.fromFacelets(rotateString(facelets, INFOS[k]));
      const found = solve(rotated, { maxLength: 21, nodes: NODES_PER_ORIENTATION, faceOrder: order }).moves;
      if (found !== null && found.length < best.length) {
        const candidate = found.map((m) => mapMoveBack(m, PIINV[k]));
        // The rotation mapping is verified in development, but a mapped-back answer is only trusted
        // after it replays to solved on the original cube; otherwise keep the banked solution.
        if (cube.clone().apply(candidate).isSolved()) best = candidate;
      }
    }
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
