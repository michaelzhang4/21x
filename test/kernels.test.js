// Checks the matrix-multiply kernels (js/kernels.js), WebAssembly and plain JavaScript, against a
// straightforward float64 computation, over awkward shapes: one row, rows not a multiple of the
// tile, int8 scales per row and per group, strided and transposed float matrices.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createKernels, hasWasmSimd, pickTile, scratchBytes } from "../js/kernels.js";

const MB = 1 << 20;
const memory = new WebAssembly.Memory({ initial: (40 * MB) / 65536 });
const scratch = 24 * MB, maxT = 64, maxIn = 2048;
const X = 1 * MB, W = 4 * MB, SCALE = 12 * MB, BIAS = 13 * MB, Y = 14 * MB;
let seed = 7;
const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32) - 0.5;

/** Fills x, W (as q8 or f32) and bias with random numbers; returns the float64 answer. */
function q8Case(T, IN, OUT, group, ldx, ldy) {
  const f = new Float32Array(memory.buffer), q = new Int8Array(memory.buffer);
  const w = new Float64Array(OUT * IN), groups = IN / group;
  for (let o = 0; o < OUT; o++) {
    for (let g = 0; g < groups; g++) {
      const s = Math.fround(0.005 + Math.abs(rand()) * 0.03);
      f[(SCALE >> 2) + ((o >> 4) * groups + g) * 16 + (o & 15)] = s;
      for (let i = g * group; i < (g + 1) * group; i++) {
        const v = Math.round(rand() * 254);
        q[W + ((o >> 4) * IN + i) * 16 + (o & 15)] = v;
        w[o * IN + i] = Math.fround(v * s);
      }
    }
  }
  return fillAndAnswer(T, IN, OUT, ldx, ldy, (o, i) => w[o * IN + i], true);
}
function f32Case(T, IN, OUT, wso, wsi, ldx, ldy) {
  const f = new Float32Array(memory.buffer);
  const at = (o, i) => (W + o * wso + i * wsi) >> 2;
  for (let o = 0; o < OUT; o++) for (let i = 0; i < IN; i++) f[at(o, i)] = rand();
  return fillAndAnswer(T, IN, OUT, ldx, ldy, (o, i) => f[at(o, i)], false);
}
function fillAndAnswer(T, IN, OUT, ldx, ldy, weight, withBias) {
  const f = new Float32Array(memory.buffer);
  for (let t = 0; t < T; t++) for (let i = 0; i < IN; i++) f[(X >> 2) + t * ldx + i] = rand();
  for (let o = 0; o < OUT; o++) f[(BIAS >> 2) + o] = rand();
  f.fill(NaN, Y >> 2, (Y >> 2) + T * ldy);
  const want = [], size = [];
  for (let t = 0; t < T; t++) {
    for (let o = 0; o < OUT; o++) {
      let s = withBias ? f[(BIAS >> 2) + o] : 0, m = Math.abs(s);
      for (let i = 0; i < IN; i++) { const p = f[(X >> 2) + t * ldx + i] * weight(o, i); s += p; m += Math.abs(p); }
      want.push(s); size.push(m);
    }
  }
  return { want, size };
}
function check(label, T, OUT, ldy, { want, size }) {
  const f = new Float32Array(memory.buffer);
  for (let t = 0; t < T; t++) {
    for (let o = 0; o < ldy; o++) {
      const got = f[(Y >> 2) + t * ldy + o];
      if (o >= OUT) { assert.ok(Number.isNaN(got), `${label}: wrote past the row end`); continue; }
      const err = Math.abs(got - want[t * OUT + o]);
      assert.ok(err <= 1e-5 * size[t * OUT + o] + 1e-6, `${label}: y[${t}][${o}] = ${got}, want ${want[t * OUT + o]}`);
    }
  }
}

const Q8_SHAPES = [ // T, IN, OUT, group
  [1, 2048, 128, 2048], [3, 128, 64, 64], [64, 1024, 96, 1024], [32, 128, 256, 128], [64, 256, 32, 64], [5, 64, 16, 32],
];
const F32_SHAPES = [ // T, IN, OUT, transposed
  [64, 32, 64, false], [64, 64, 32, true], [7, 32, 16, false], [64, 96, 48, true],
];
const variants = [{ js: true }, ...[1, 2, 3, 4].map((tile) => ({ tile }))];

test("WebAssembly SIMD is available in this Node, so the fast kernels get tested", () => {
  assert.ok(hasWasmSimd());
  assert.equal(createKernels(memory, { scratch, maxT, maxIn }).kind, "wasm");
});

for (const v of variants) {
  const name = v.js ? "plain JavaScript" : `WebAssembly, tile ${v.tile}`;
  test(`${name}: int8 matrices`, () => {
    const k = createKernels(memory, { scratch, maxT, maxIn }, v);
    for (const [T, IN, OUT, group] of Q8_SHAPES) {
      const ldx = IN + 3, ldy = OUT + 5, ans = q8Case(T, IN, OUT, group, ldx, ldy);
      k.q8(X, ldx, T, IN, W, SCALE, group, OUT, BIAS, Y, ldy);
      check(`${T}x${IN}->${OUT} group ${group}`, T, OUT, ldy, ans);
    }
  });
  test(`${name}: float matrices, strided and transposed, no bias`, () => {
    const k = createKernels(memory, { scratch, maxT, maxIn }, v);
    for (const [T, IN, OUT, transposed] of F32_SHAPES) {
      const stride = 4 * 291, wso = transposed ? 4 : stride, wsi = transposed ? stride : 4;
      const ans = f32Case(T, IN, OUT, wso, wsi, IN, OUT);
      k.f32(X, IN, T, IN, W, wso, wsi, OUT, 0, Y, OUT);
      check(`f32 ${T}x${IN}->${OUT}${transposed ? " transposed" : ""}`, T, OUT, OUT, ans);
    }
  });
}

test("scratch space is enough for the largest shapes", () => {
  assert.ok(scratchBytes(maxT, maxIn, 4) <= 40 * MB - scratch);
});

test("pickTile picks one of the tiles it tried", () => {
  assert.ok([2, 4].includes(pickTile()));
});
