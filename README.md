# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261206

Kociemba two-phase solver (cubejs-derived, see NOTICE) run in all 24 cube orientations
and two face-try orders, each with a fixed 1,000,000-node budget, keeping the shortest
solution found (at most 21 moves). Per cube it first banks a solution (first of at most
22 moves), then improves it; a banked solution of 14 moves or fewer already scores full
points (par is never below 14), so the improvement passes are skipped for it.
Deterministic: fixed node budgets only, no clock, no randomness — two runs write
identical bytes.

Run: `node main.ts` reads `/input/<id>/cube.txt` and writes `/output/<id>/solution.txt`
(`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the paths, as the kit's starter does).

Files: `main.ts` (driver), `cube.mjs` (cubie model), `twophase.mjs` (coordinates, tables,
search), `rotate.mjs` (the 24 whole-cube rotations). Node 22, standard library only.
