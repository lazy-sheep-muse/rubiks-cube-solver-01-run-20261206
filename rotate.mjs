// The 24 whole-cube rotations, built from 3D coordinates: each facelet position is a point on the cube's surface
// (face order U,R,F,D,L,B; r row 0..2 top->bottom, c col 0..2 left->right in the net), each rotation a signed axis
// permutation with determinant +1. rotInfo gives newPos (where each facelet moves) and pi (which face a colour
// becomes); rotateString re-labels a facelet string into the rotated frame, mapMoveBack maps a move found in the
// rotated frame back to the original frame. Pure: nothing read, nothing random, nothing clocked.

// 3D coords per facelet position (face order U,R,F,D,L,B; r row 0..2 top->bottom, c col 0..2 left->right in the net)
const FACES = 'URFDLB';
const coord = new Array(54);
const faceOf = new Array(54);
for (let f = 0; f < 6; f++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const i = 9 * f + 3 * r + c;
  faceOf[i] = f;
  if (f === 0) coord[i] = [c - 1, 1, r - 1];       // U
  if (f === 1) coord[i] = [1, 1 - r, 1 - c];       // R
  if (f === 2) coord[i] = [c - 1, 1 - r, 1];       // F
  if (f === 3) coord[i] = [c - 1, -1, 1 - r];      // D
  if (f === 4) coord[i] = [-1, 1 - r, c - 1];      // L
  if (f === 5) coord[i] = [1 - c, 1 - r, -1];      // B
}
const NORMALS = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const coordKey = new Map(coord.map((v, i) => [v.join(',') + '|' + NORMALS[faceOf[i]].join(','), i]));
const normalKey = new Map(NORMALS.map((v, i) => [v.join(','), i]));
// all 24 rotation matrices: permute axes with signs, det +1
function rotations() {
  const out = [];
  const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for (const p of perms) {
    const parity = ((p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2])) % 2 === 0 ? 1 : -1;
    for (let s0 of [-1, 1]) for (let s1 of [-1, 1]) for (let s2 of [-1, 1]) {
      if (s0 * s1 * s2 * parity !== 1) continue;
      // M rows: new coord axis a = s_a * old coord axis p[a]
      const M = [[0,0,0],[0,0,0],[0,0,0]];
      const s = [s0, s1, s2];
      for (let a = 0; a < 3; a++) M[a][p[a]] = s[a];
      out.push(M);
    }
  }
  return out;
}
export const ROTS = rotations();
export function rotInfo(M) {
  // newPos[i]: position where facelet i moves; pi[f]: face letter f maps to (face whose centre colour it becomes)
  const newPos = new Array(54);
  for (let i = 0; i < 54; i++) {
    const v = coord[i];
    const n = NORMALS[faceOf[i]];
    const nv = [M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2], M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2], M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2]];
    const nn = [M[0][0]*n[0]+M[0][1]*n[1]+M[0][2]*n[2], M[1][0]*n[0]+M[1][1]*n[1]+M[1][2]*n[2], M[2][0]*n[0]+M[2][1]*n[1]+M[2][2]*n[2]];
    newPos[i] = coordKey.get(nv.join(',') + '|' + nn.join(','));
  }
  const pi = new Array(6);
  for (let f = 0; f < 6; f++) {
    const n = NORMALS[f];
    const nn = [M[0][0]*n[0]+M[0][1]*n[1]+M[0][2]*n[2], M[1][0]*n[0]+M[1][1]*n[1]+M[1][2]*n[2], M[2][0]*n[0]+M[2][1]*n[1]+M[2][2]*n[2]];
    pi[f] = normalKey.get(nn.join(','));
  }
  return { newPos, pi };
}
export function rotateString(s, info) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[info.newPos[i]] = FACES[info.pi[FACES.indexOf(s[i])]];
  return out.join('');
}
// map a move (face f, power p) in rotated frame back to original frame: face = piInv[f]
export function mapMoveBack(m, piInv) {
  return piInv[(m / 3) | 0] * 3 + (m % 3);
}
export function invertPi(pi) {
  const inv = new Array(6);
  for (let f = 0; f < 6; f++) inv[pi[f]] = f;
  return inv;
}
