// The engine's number crunching: matrix multiplies for js/maia3.js, as WebAssembly SIMD code
// (assembled right here from the instruction lists below; no build step) with a plain-JavaScript
// fallback for browsers without WebAssembly SIMD. Both work on the same WebAssembly.Memory, which
// holds the model's weights and all scratch space; pointers are byte offsets into it.
//
//   q8(x, ldx, T, IN, w, scale, group, OUT, bias, y, ldy)
//   f32(x, ldx, T, IN, w, wso, wsi, OUT, bias, y, ldy)
//       y[t][o] = bias[o] + sum_i x[t][i] * W[o][i]      for t < T, o < OUT  (bias 0 = none)
//
// x has T rows of IN floats, ldx floats apart; y gets T rows of OUT floats, ldy floats apart.
// OUT must be a multiple of 16. The weights W come in two forms:
//   q8:  int8, 16 output rows interleaved: W[o][i] is byte w + ((o >> 4) * IN + i) * 16 + (o & 15),
//        times a float scale per output row and group of `group` inputs, laid out the same way:
//        float scale + 4 * (((o >> 4) * (IN / group) + i / group) * 16 + (o & 15)).
//   f32: floats, W[o][i] at byte w + o * wso + i * wsi, so a transposed or strided matrix (one
//        attention head's keys or values) is used in place.
//
// Method: x is repacked into tiles of `tile` rows (zero-padded), each block of 16 rows of W into a
// float panel, and a tile x 16 register-blocked loop does the multiply-adds.

export const DEFAULT_TILE = 4;

/** Scratch bytes the kernels need for inputs of up to maxT rows and maxIn columns. */
export function scratchBytes(maxT, maxIn, tile = DEFAULT_TILE) {
  return 4 * (Math.ceil(maxT / tile) * tile * maxIn + 16 * maxIn) + 16;
}

// ---- A small WebAssembly assembler: just what the kernels below need ----

const TYPE = { i32: 0x7f, f32: 0x7d, v128: 0x7b };
const simd = (op) => [0xfd, ...uleb(op)];
const OPS = {
  block: [0x02], loop: [0x03], if: [0x04], else: [0x05], end: [0x0b], br: [0x0c], br_if: [0x0d],
  "local.get": [0x20], "local.set": [0x21], "local.tee": [0x22],
  "f32.load": [0x2a], "f32.store": [0x38], "i32.const": [0x41], "f32.const": [0x43],
  "i32.eqz": [0x45], "i32.ne": [0x47], "i32.lt_u": [0x49], "i32.ge_u": [0x4f],
  "i32.add": [0x6a], "i32.sub": [0x6b], "i32.mul": [0x6c], "i32.div_u": [0x6e], "i32.rem_u": [0x70],
  "i32.shl": [0x74],
  "v128.load": simd(0x00), "v128.load32_splat": simd(0x09), "v128.store": simd(0x0b), "v128.const": simd(0x0c),
  "i16x8.extend_low_i8x16_s": simd(0x87), "i16x8.extend_high_i8x16_s": simd(0x88),
  "i32x4.extend_low_i16x8_s": simd(0xa7), "i32x4.extend_high_i16x8_s": simd(0xa8),
  "f32x4.add": simd(0xe4), "f32x4.mul": simd(0xe6), "f32x4.convert_i32x4_s": simd(0xfa),
};
const MEM_ALIGN = { "f32.load": 2, "f32.store": 2, "v128.load": 4, "v128.store": 4, "v128.load32_splat": 2 };

function uleb(n) {
  const out = [];
  do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; out.push(b); } while (n);
  return out;
}
function sleb(n) {
  const out = [];
  for (;;) {
    const b = n & 0x7f; n >>= 7;
    if ((n === 0 && !(b & 0x40)) || (n === -1 && b & 0x40)) { out.push(b); return out; }
    out.push(b | 0x80);
  }
}
const utf8 = (s) => [...uleb(s.length), ...[...s].map((ch) => ch.charCodeAt(0))];
const vec = (items) => [...uleb(items.length), ...items.flat()];
const section = (id, bytes) => [id, ...uleb(bytes.length), ...bytes];

function encodeFunction(fn) {
  const index = new Map(fn.params.map((p, i) => [p, i]));
  const locals = Object.entries(fn.locals);
  locals.forEach(([n], i) => index.set(n, fn.params.length + i));
  const labels = [], code = [];
  for (const line of fn.body) {
    const [op, ...args] = line.split(" ");
    if (!OPS[op]) throw new Error(`${fn.name}: unknown instruction ${op}`);
    code.push(...OPS[op]);
    if (op === "block" || op === "loop" || op === "if") { labels.push(args[0]); code.push(0x40); }
    else if (op === "end") labels.pop();
    else if (op === "br" || op === "br_if") {
      const at = labels.lastIndexOf(args[0]);
      if (at < 0) throw new Error(`${fn.name}: no label ${args[0]}`);
      code.push(...uleb(labels.length - 1 - at));
    } else if (op.startsWith("local.")) {
      if (!index.has(args[0])) throw new Error(`${fn.name}: no local ${args[0]}`);
      code.push(...uleb(index.get(args[0])));
    } else if (op in MEM_ALIGN) {
      code.push(...uleb(MEM_ALIGN[op]), ...uleb(args.length ? Number(args[0].slice(7)) : 0)); // offset=N
    } else if (op === "i32.const") code.push(...sleb(Number(args[0]) | 0));
    else if (op === "f32.const") code.push(...new Uint8Array(new Float32Array([Number(args[0])]).buffer));
    else if (op === "v128.const") code.push(...new Uint8Array(16)); // only zero is used
  }
  if (labels.length) throw new Error(`${fn.name}: unclosed block`);
  const body = [...vec(locals.map(([, t]) => [1, TYPE[t]])), ...code, 0x0b];
  return [...uleb(body.length), ...body];
}

/** A module importing env.memory and exporting the given functions (all-i32 params, no result). */
function assemble(functions) {
  const arities = [...new Set(functions.map((f) => f.params.length))];
  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...section(1, vec(arities.map((n) => [0x60, ...vec(Array(n).fill([TYPE.i32])), 0]))),
    ...section(2, vec([[...utf8("env"), ...utf8("memory"), 0x02, 0x00, 0x01]])),
    ...section(3, vec(functions.map((f) => uleb(arities.indexOf(f.params.length))))),
    ...section(7, vec(functions.map((f, i) => [...utf8(f.name), 0x00, ...uleb(i)]))),
    ...section(10, vec(functions.map(encodeFunction))),
  ]);
}

// ---- The kernels ----

const get = (n) => `local.get ${n}`, set = (n) => `local.set ${n}`, tee = (n) => `local.tee ${n}`;
const c = (v) => `i32.const ${v}`;
const range = (n) => [...Array(n).keys()];
const ZERO = "v128.const";

function linearFunction(kind, TILE) {
  const params = ["$x", "$ldx", "$T", "$IN", "$w", "$a", "$b", "$OUT", "$bias", "$y", "$ldy", "$xp", "$wp"];
  const locals = { $tiles: "i32", $r: "i32", $src: "i32", $dst: "i32", $end: "i32", $ob: "i32", $tile: "i32",
    $g: "i32", $p: "i32", $q: "i32", $yr: "i32", $s: "i32", $xv: "v128", $v: "v128", $lo: "v128", $hi: "v128" };
  for (const j of range(4)) Object.assign(locals, { [`$w${j}`]: "v128", [`$s${j}`]: "v128", [`$b${j}`]: "v128" });
  for (const t of range(TILE)) for (const j of range(4)) locals[`$a${t}_${j}`] = "v128";
  const body = [];
  const emit = (...lines) => { for (const l of lines.flat(Infinity)) body.push(l); };

  // 1. Repack x: xp[r / TILE][i][r % TILE] = x[r][i], zero for rows r >= T.
  emit(get("$T"), c(TILE - 1), "i32.add", c(TILE), "i32.div_u", set("$tiles"), c(0), set("$r"));
  emit("block $xdone", "loop $xrow",
    get("$r"), get("$tiles"), c(TILE), "i32.mul", "i32.ge_u", "br_if $xdone",
    get("$xp"), get("$r"), c(TILE), "i32.div_u", get("$IN"), "i32.mul", c(TILE), "i32.mul",
    get("$r"), c(TILE), "i32.rem_u", "i32.add", c(2), "i32.shl", "i32.add", tee("$dst"),
    get("$IN"), c(TILE * 4), "i32.mul", "i32.add", set("$end"),
    get("$x"), get("$r"), get("$ldx"), "i32.mul", c(2), "i32.shl", "i32.add", set("$src"),
    get("$r"), get("$T"), "i32.lt_u",
    "if",
    "loop $xcopy",
    get("$dst"), get("$src"), "f32.load", "f32.store",
    get("$src"), c(4), "i32.add", set("$src"),
    get("$dst"), c(TILE * 4), "i32.add", tee("$dst"), get("$end"), "i32.ne", "br_if $xcopy",
    "end",
    "else",
    "loop $xzero",
    get("$dst"), "f32.const 0", "f32.store",
    get("$dst"), c(TILE * 4), "i32.add", tee("$dst"), get("$end"), "i32.ne", "br_if $xzero",
    "end",
    "end",
    get("$r"), c(1), "i32.add", set("$r"), "br $xrow",
    "end", "end");

  // 2. Each block of 16 output rows.
  emit(c(0), set("$ob"), "loop $oblock");
  // 2a. Panel: wp[i][j] = W[ob * 16 + j][i] as floats.
  emit(get("$wp"), tee("$dst"), get("$IN"), c(6), "i32.shl", "i32.add", set("$end"));
  if (kind === "q8") {
    emit(get("$w"), get("$ob"), get("$IN"), "i32.mul", c(4), "i32.shl", "i32.add", set("$src"));
    emit(get("$a"), get("$ob"), get("$IN"), get("$b"), "i32.div_u", "i32.mul", c(6), "i32.shl", "i32.add", set("$s"));
    emit(c(0), set("$g"));
    emit("loop $pack",
      get("$g"), "i32.eqz",
      "if", // next group of inputs: load its 16 scales
      range(4).map((j) => [get("$s"), `v128.load offset=${16 * j}`, set(`$s${j}`)]),
      get("$s"), c(64), "i32.add", set("$s"), get("$b"), set("$g"),
      "end",
      get("$g"), c(1), "i32.sub", set("$g"),
      get("$src"), "v128.load", tee("$v"), "i16x8.extend_low_i8x16_s", set("$lo"),
      get("$v"), "i16x8.extend_high_i8x16_s", set("$hi"),
      [["$lo", "low"], ["$lo", "high"], ["$hi", "low"], ["$hi", "high"]].map(([half, part], j) => [
        get("$dst"), get(half), `i32x4.extend_${part}_i16x8_s`, "f32x4.convert_i32x4_s", get(`$s${j}`), "f32x4.mul",
        `v128.store offset=${16 * j}`]),
      get("$src"), c(16), "i32.add", set("$src"),
      get("$dst"), c(64), "i32.add", tee("$dst"), get("$end"), "i32.ne", "br_if $pack",
      "end");
  } else {
    emit(get("$w"), get("$ob"), c(4), "i32.shl", get("$a"), "i32.mul", "i32.add", set("$src"));
    emit("loop $pack",
      get("$src"), set("$p"),
      range(16).map((j) => [
        get("$dst"), get("$p"), "f32.load", `f32.store offset=${4 * j}`,
        j < 15 ? [get("$p"), get("$a"), "i32.add", set("$p")] : [],
      ]),
      get("$src"), get("$b"), "i32.add", set("$src"),
      get("$dst"), c(64), "i32.add", tee("$dst"), get("$end"), "i32.ne", "br_if $pack",
      "end");
  }
  // 2b. Bias for these 16 outputs.
  emit(get("$bias"), "i32.eqz", "if",
    range(4).map((j) => [ZERO, set(`$b${j}`)]),
    "else",
    range(4).map((j) => [get("$bias"), get("$ob"), c(6), "i32.shl", "i32.add", `v128.load offset=${16 * j}`, set(`$b${j}`)]),
    "end");
  // 2c. Every tile of x against the panel.
  emit(c(0), set("$tile"), "loop $tiles",
    range(TILE).map((t) => range(4).map((j) => [ZERO, set(`$a${t}_${j}`)])),
    get("$wp"), set("$p"),
    get("$xp"), get("$tile"), get("$IN"), "i32.mul", c(TILE * 4), "i32.mul", "i32.add", set("$q"),
    "loop $k",
    range(4).map((j) => [get("$p"), `v128.load offset=${16 * j}`, set(`$w${j}`)]),
    range(TILE).map((t) => [
      get("$q"), `v128.load32_splat offset=${4 * t}`, set("$xv"),
      range(4).map((j) => [get(`$a${t}_${j}`), get("$xv"), get(`$w${j}`), "f32x4.mul", "f32x4.add", set(`$a${t}_${j}`)]),
    ]),
    get("$q"), c(TILE * 4), "i32.add", set("$q"),
    get("$p"), c(64), "i32.add", tee("$p"), get("$end"), "i32.ne", "br_if $k",
    "end",
    range(TILE).map((t) => [ // store the rows that exist
      get("$tile"), c(TILE), "i32.mul", c(t), "i32.add", tee("$r"), get("$T"), "i32.lt_u",
      "if",
      get("$y"), get("$r"), get("$ldy"), "i32.mul", get("$ob"), c(4), "i32.shl", "i32.add", c(2), "i32.shl", "i32.add", set("$yr"),
      range(4).map((j) => [get("$yr"), get(`$a${t}_${j}`), get(`$b${j}`), "f32x4.add", `v128.store offset=${16 * j}`]),
      "end",
    ]),
    get("$tile"), c(1), "i32.add", tee("$tile"), get("$tiles"), "i32.ne", "br_if $tiles",
    "end");
  emit(get("$ob"), c(1), "i32.add", tee("$ob"), get("$OUT"), c(16), "i32.div_u", "i32.ne", "br_if $oblock", "end");
  return { name: `linear_${kind}`, params, locals, body };
}

const modules = new Map();
function kernelModule(tile) {
  if (!modules.has(tile)) modules.set(tile, new WebAssembly.Module(assemble([linearFunction("q8", tile), linearFunction("f32", tile)])));
  return modules.get(tile);
}

let simdSupport = null;
/** Whether this JavaScript engine runs WebAssembly SIMD. */
export function hasWasmSimd() {
  if (simdSupport === null) {
    try {
      simdSupport = typeof WebAssembly === "object" && WebAssembly.validate(assemble([linearFunction("q8", 1)]));
    } catch {
      simdSupport = false;
    }
  }
  return simdSupport;
}

/**
 * Kernels on `memory`, using WebAssembly SIMD if available (plain JavaScript otherwise, or if
 * asked for with { js: true }). `scratch` is a byte offset with scratchBytes(maxT, maxIn) free.
 */
export function createKernels(memory, { scratch, maxT, maxIn }, { js = false, tile = DEFAULT_TILE } = {}) {
  const xp = (scratch + 15) & ~15;
  const wp = xp + 4 * Math.ceil(maxT / tile) * tile * maxIn;
  if (js || !hasWasmSimd()) return { kind: "js", ...jsKernels(memory, maxIn) };
  const e = new WebAssembly.Instance(kernelModule(tile), { env: { memory } }).exports;
  return {
    kind: "wasm",
    q8: (x, ldx, T, IN, w, scale, group, OUT, bias, y, ldy) =>
      e.linear_q8(x, ldx, T, IN, w, scale, group, OUT, bias, y, ldy, xp, wp),
    f32: (x, ldx, T, IN, w, wso, wsi, OUT, bias, y, ldy) =>
      e.linear_f32(x, ldx, T, IN, w, wso, wsi, OUT, bias, y, ldy, xp, wp),
  };
}

/**
 * The faster register blocking on this device: 4 rows at a time suits CPUs with 32 vector
 * registers (ARM phones), 2 those with 16 (most PCs). Takes a few tens of milliseconds.
 */
export function pickTile(candidates = [2, 4]) {
  if (!hasWasmSimd()) return DEFAULT_TILE;
  const T = 64, IN = 256, OUT = 512;
  const w = 64, scale = w + OUT * IN, x = scale + 4 * OUT, y = x + 4 * T * IN, scratch = y + 4 * T * OUT;
  const memory = new WebAssembly.Memory({ initial: Math.ceil((scratch + scratchBytes(T, IN, 4)) / 65536) });
  const bytes = new Uint8Array(memory.buffer), f = new Float32Array(memory.buffer);
  for (let i = 0; i < OUT * IN; i++) bytes[w + i] = (i * 37) & 0xff;
  f.fill(1 / 127, scale >> 2, (scale >> 2) + OUT);
  for (let i = 0; i < T * IN; i++) f[(x >> 2) + i] = ((i % 13) - 6) / 7;
  let best = DEFAULT_TILE, bestTime = Infinity;
  for (const tile of candidates) {
    const k = createKernels(memory, { scratch, maxT: T, maxIn: IN }, { tile });
    let time = Infinity;
    for (let rep = 0; rep < 6; rep++) {
      const t0 = performance.now();
      for (let i = 0; i < 3; i++) k.q8(x, IN, T, IN, w, scale, IN, OUT, 0, y, OUT);
      time = Math.min(time, performance.now() - t0);
    }
    if (time < bestTime) { bestTime = time; best = tile; }
  }
  return best;
}

// ---- Plain JavaScript versions: same layouts and results, several times slower ----

function jsKernels(memory, maxIn) {
  const panel = new Float32Array(16 * maxIn);
  // y rows t, outputs ob*16 + j .. +3, from the panel; 4 rows x 4 outputs at a time.
  function run(x, ldx, T, IN, OUT, bias, y, ldy, fillPanel) {
    const f = new Float32Array(memory.buffer);
    x >>= 2; y >>= 2; bias >>= 2;
    for (let ob = 0; ob < OUT >> 4; ob++) {
      fillPanel(f, ob);
      for (let j = 0; j < 16; j += 4) {
        const o = ob * 16 + j;
        const b0 = bias ? f[bias + o] : 0, b1 = bias ? f[bias + o + 1] : 0, b2 = bias ? f[bias + o + 2] : 0, b3 = bias ? f[bias + o + 3] : 0;
        let t = 0;
        for (; t + 4 <= T; t += 4) {
          const x0 = x + t * ldx, x1 = x0 + ldx, x2 = x1 + ldx, x3 = x2 + ldx;
          let a00 = 0, a01 = 0, a02 = 0, a03 = 0, a10 = 0, a11 = 0, a12 = 0, a13 = 0;
          let a20 = 0, a21 = 0, a22 = 0, a23 = 0, a30 = 0, a31 = 0, a32 = 0, a33 = 0;
          for (let i = 0, p = j; i < IN; i++, p += 16) {
            const w0 = panel[p], w1 = panel[p + 1], w2 = panel[p + 2], w3 = panel[p + 3];
            let v = f[x0 + i]; a00 += v * w0; a01 += v * w1; a02 += v * w2; a03 += v * w3;
            v = f[x1 + i]; a10 += v * w0; a11 += v * w1; a12 += v * w2; a13 += v * w3;
            v = f[x2 + i]; a20 += v * w0; a21 += v * w1; a22 += v * w2; a23 += v * w3;
            v = f[x3 + i]; a30 += v * w0; a31 += v * w1; a32 += v * w2; a33 += v * w3;
          }
          let r = y + t * ldy + o;
          f[r] = a00 + b0; f[r + 1] = a01 + b1; f[r + 2] = a02 + b2; f[r + 3] = a03 + b3; r += ldy;
          f[r] = a10 + b0; f[r + 1] = a11 + b1; f[r + 2] = a12 + b2; f[r + 3] = a13 + b3; r += ldy;
          f[r] = a20 + b0; f[r + 1] = a21 + b1; f[r + 2] = a22 + b2; f[r + 3] = a23 + b3; r += ldy;
          f[r] = a30 + b0; f[r + 1] = a31 + b1; f[r + 2] = a32 + b2; f[r + 3] = a33 + b3;
        }
        for (; t < T; t++) {
          const xr = x + t * ldx;
          let a0 = 0, a1 = 0, a2 = 0, a3 = 0;
          for (let i = 0, p = j; i < IN; i++, p += 16) {
            const v = f[xr + i];
            a0 += v * panel[p]; a1 += v * panel[p + 1]; a2 += v * panel[p + 2]; a3 += v * panel[p + 3];
          }
          const r = y + t * ldy + o;
          f[r] = a0 + b0; f[r + 1] = a1 + b1; f[r + 2] = a2 + b2; f[r + 3] = a3 + b3;
        }
      }
    }
  }
  return {
    q8(x, ldx, T, IN, w, scale, group, OUT, bias, y, ldy) {
      const q = new Int8Array(memory.buffer);
      run(x, ldx, T, IN, OUT, bias, y, ldy, (f, ob) => {
        const groups = IN / group;
        for (let i = 0; i < IN; i++) {
          const s = (scale >> 2) + (ob * groups + Math.floor(i / group)) * 16, src = w + (ob * IN + i) * 16;
          for (let j = 0; j < 16; j++) panel[i * 16 + j] = q[src + j] * f[s + j];
        }
      });
    },
    f32(x, ldx, T, IN, w, wso, wsi, OUT, bias, y, ldy) {
      run(x, ldx, T, IN, OUT, bias, y, ldy, (f, ob) => {
        for (let i = 0; i < IN; i++) {
          for (let j = 0; j < 16; j++) panel[i * 16 + j] = f[(w + (ob * 16 + j) * wso + i * wsi) >> 2];
        }
      });
    },
  };
}
