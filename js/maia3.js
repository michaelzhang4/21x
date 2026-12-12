// Maia-3 (Chessformer): loads the weights file made by tools/convert_maia3.py and predicts which
// move a human of a given rating would play.
//
// Maia-3 is by the CSSLab at the University of Toronto: https://github.com/CSSLab/maia3
// ("Chessformer: A Unified Architecture for Chess Modeling", ICLR 2026). Its weights are
// AGPL-3.0; see model/README.md. This file is checked against a PyTorch reference
// (tools/maia3_reference.py) by test/maia3.test.js. The matrix multiplies are in js/kernels.js
// (WebAssembly SIMD, or plain JavaScript where that's missing).
//
// The network can be spread over several threads: splitModel() cuts the weights into a "main"
// share (input, attention-bias generators, norms, value head) and n "parts", each holding a slice
// of every layer's attention heads, feed-forward units and policy-head units. Each part works out
// its slice's contribution and the main share adds them up, so a part can run in its own Web
// Worker (js/part-worker.js). loadModel() puts everything on the calling thread.
//
// No DOM: runs in the engine worker and in Node.

import { createKernels, scratchBytes } from "./kernels.js";

const MOVE_COUNT = 4096 + 256; // every from-square x to-square, plus 8 x 8 x 4 promotions
const PAGE = 65536;
const align16 = (n) => (n + 15) & ~15;

// ---- Weights file ----

/** The header and tensors of a weights file (a Uint8Array); tensor data are views into it. */
export function readWeights(bytes) {
  if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) throw new Error("Needs a little-endian CPU");
  if (String.fromCharCode(...bytes.subarray(0, 4)) !== "MA3W") throw new Error("Not a Maia-3 weights file");
  const headerLength = new DataView(bytes.buffer, bytes.byteOffset, 8).getUint32(4, true);
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + headerLength)));
  if (header.format !== "maia3-weights/2") throw new Error("Unsupported weights file: " + header.format);
  const base = 8 + headerLength, tensors = {};
  const view = (at, n) => {
    if (base + at + n > bytes.length) throw new Error("Weights file is cut short");
    return bytes.subarray(base + at, base + at + n);
  };
  for (const t of header.tensors) {
    tensors[t.name] = t.dtype === "q8"
      ? { dtype: "q8", shape: t.shape, group: t.group, data: view(t.offset, t.bytes),
          scales: view(t.scale_offset, (4 * t.shape[0] * t.shape[1]) / t.group) }
      : { dtype: t.dtype, shape: t.shape, data: view(t.offset, t.bytes) };
  }
  return { header, config: header.config, tensors };
}

// Slices of q8 matrices (layout in js/kernels.js): whole blocks of 16 rows are contiguous, and a
// range of columns is contiguous within each block.
function q8Rows(t, ranges) {
  const [, IN] = t.shape, perRow = IN / t.group;
  const rows = ranges.reduce((s, [a, b]) => s + b - a, 0);
  const data = new Uint8Array(rows * IN), scales = new Uint8Array(rows * perRow * 4);
  let d = 0, s = 0;
  for (const [a, b] of ranges) {
    data.set(t.data.subarray(a * IN, b * IN), d); d += (b - a) * IN;
    scales.set(t.scales.subarray(a * perRow * 4, b * perRow * 4), s); s += (b - a) * perRow * 4;
  }
  return { dtype: "q8", shape: [rows, IN], group: t.group, data, scales };
}
function q8Cols(t, c0, c1) {
  const [OUT, IN] = t.shape, n = c1 - c0, g = t.group;
  const data = new Uint8Array(OUT * n);
  for (let ob = 0; ob < OUT / 16; ob++) data.set(t.data.subarray((ob * IN + c0) * 16, (ob * IN + c1) * 16), ob * n * 16);
  if (g === IN) return { dtype: "q8", shape: [OUT, n], group: n, data, scales: t.scales.slice() }; // one scale per row
  if (c0 % g || c1 % g) throw new Error("Column slice doesn't line up with the int8 groups");
  const perRow = IN / g, groups = n / g, scales = new Uint8Array(OUT * groups * 4);
  for (let ob = 0; ob < OUT / 16; ob++) {
    scales.set(t.scales.subarray((ob * perRow + c0 / g) * 64, (ob * perRow + c1 / g) * 64), ob * groups * 64);
  }
  return { dtype: "q8", shape: [OUT, n], group: g, data, scales };
}
function f32Cols(t, c0, c1) {
  const [rows, cols] = t.shape, src = new Float32Array(t.data.slice().buffer), out = new Float32Array(rows * (c1 - c0));
  for (let r = 0; r < rows; r++) out.set(src.subarray(r * cols + c0, r * cols + c1), r * (c1 - c0));
  return { dtype: "f32", shape: [rows, c1 - c0], data: new Uint8Array(out.buffer) };
}
const f32Range = (t, a, b) => ({ dtype: "f32", shape: [b - a], data: t.data.slice(a * 4, b * 4) });
const own = (t) => ({ ...t, data: t.data.slice(), ...(t.scales ? { scales: t.scales.slice() } : {}) });

/** [start, end) ranges splitting `total` into n nearly equal runs of whole `unit`s. */
function splitRange(total, n, unit) {
  const units = total / unit, out = [];
  for (let i = 0, at = 0; i < n; i++) {
    const take = Math.floor(units / n) + (i < units % n ? 1 : 0);
    out.push([at * unit, (at + take) * unit]);
    at += take;
  }
  return out;
}

/** The most parts a model can be split into. */
export function maxParts(config) {
  return Math.min(config.num_heads, config.mlp_dim / 16, config.head_hid_dim / 16);
}

/**
 * Split a weights file (Uint8Array) into { main, parts: [n] }: plain objects of typed arrays (own
 * copies), ready to hand to new Maia3(main, ...) and new Maia3Part(part) or another thread.
 */
export function splitModel(bytes, n = 1) {
  const { config: c, tensors } = readWeights(bytes);
  n = Math.max(1, Math.min(n, maxParts(c)));
  const D = c.dim_vit, hd = D / c.num_heads;
  const get = (name) => {
    if (!tensors[name]) throw new Error("Missing weights: " + name);
    return tensors[name];
  };
  const main = {};
  const keep = (name) => { main[name] = own(get(name)); };
  ["token_projection.weight", "token_projection.bias", "elo_embedding_low.weight", "elo_embedding_high.weight",
    "transformer.norm.weight", "transformer.norm.bias", "last_ln.weight", "last_ln.bias",
    "fc_value_hid.weight", "fc_value_hid.bias", "fc_value.weight", "fc_value.bias"].forEach(keep);
  for (let l = 0; l < c.num_blocks; l++) {
    const p = `transformer.layers.${l}.`, a = p + "self_attn.";
    if (c.gab_per_square_dim) [a + "sm1.weight", a + "sm1.bias"].forEach(keep);
    ["sm2.weight", "sm2.bias", "ln1.weight", "ln1.bias", "sm3.weight", "sm3.bias", "ln2.weight", "ln2.bias"]
      .forEach((s) => keep(a + s));
    [p + "norm1.weight", p + "norm2.weight", p + "linear2.bias"].forEach(keep);
  }
  const heads = splitRange(c.num_heads, n, 1), ffs = splitRange(c.mlp_dim, n, 16), hds = splitRange(c.head_hid_dim, n, 16);
  const parts = heads.map(([h0, h1], i) => {
    const [f0, f1] = ffs[i], [d0, d1] = hds[i];
    const t = { gab: own(get("gab_shared_weight")) };
    for (let l = 0; l < c.num_blocks; l++) {
      const p = `transformer.layers.${l}.`;
      t[p + "qkv"] = q8Rows(get(p + "self_attn.mha.in_proj_weight"), [0, D, 2 * D].map((o) => [o + h0 * hd, o + h1 * hd]));
      t[p + "out"] = q8Cols(get(p + "self_attn.mha.out_proj.weight"), h0 * hd, h1 * hd);
      t[p + "ff1"] = q8Rows(get(p + "linear1.weight"), [[f0, f1]]);
      t[p + "ff1.bias"] = f32Range(get(p + "linear1.bias"), f0, f1);
      t[p + "ff2"] = q8Cols(get(p + "linear2.weight"), f0, f1);
    }
    t.from = q8Rows(get("proj_sq_from.weight"), [[d0, d1]]);
    t.to = q8Rows(get("proj_sq_to.weight"), [[d0, d1]]);
    t.promo = f32Cols(get("promo_bias_proj.weight"), d0, d1);
    return { config: c, heads: [h0, h1], ff: [f0, f1], hd: [d0, d1], tensors: t };
  });
  return { main: { config: c, tensors: main }, parts };
}

/** Every ArrayBuffer in a split share, for postMessage's transfer list. */
export function buffersOf(share) {
  return Object.values(share.tensors).flatMap((t) => (t.scales ? [t.data.buffer, t.scales.buffer] : [t.data.buffer]));
}

// ---- Tensors in WebAssembly memory ----

class Store {
  /** tensors: from splitModel; buffers: { name: float count } of working space. */
  constructor(tensors, buffers, maxIn, options) {
    let at = 64; // byte 0 means "none"
    const place = (n) => { const p = align16(at); at = p + n; return p; };
    this.tensors = {};
    for (const [name, t] of Object.entries(tensors)) {
      this.tensors[name] = { ...t, ptr: place(t.data.length), scalePtr: t.scales ? place(t.scales.length) : 0 };
    }
    this.buf = {};
    for (const [name, n] of Object.entries(buffers)) this.buf[name] = place(4 * n);
    const scratch = place(scratchBytes(64, maxIn, options.tile));
    this.memory = new WebAssembly.Memory({ initial: Math.ceil(at / PAGE) });
    const u8 = new Uint8Array(this.memory.buffer);
    for (const t of Object.values(this.tensors)) {
      u8.set(t.data, t.ptr);
      if (t.scales) u8.set(t.scales, t.scalePtr);
      delete t.data; delete t.scales;
    }
    this.f = new Float32Array(this.memory.buffer);
    this.k = createKernels(this.memory, { scratch, maxT: 64, maxIn }, options);
  }

  find(name, shape, dtype) {
    const t = this.tensors[name];
    if (!t) throw new Error("Missing weights: " + name);
    if (t.shape.join() !== shape.join()) throw new Error(`${name}: shape ${t.shape} != ${shape}`);
    if (t.dtype !== dtype) throw new Error(`${name}: ${t.dtype}, expected ${dtype}`);
    return t;
  }
  /** A float32 tensor's float offset in memory. */
  f32(name, shape) { return this.find(name, shape, "f32").ptr >> 2; }
  /** An int8 matrix, as the kernels want it. */
  q8(name, shape) {
    const t = this.find(name, shape, "q8");
    return { w: t.ptr, scale: t.scalePtr, group: t.group, out: shape[0], in: shape[1] };
  }
  /** y = x W^T + b for an int8 matrix M (x, y: byte offsets of tightly packed rows; b: float offset or 0). */
  lin(x, T, M, b, y) {
    this.k.q8(x, M.in, T, M.in, M.w, M.scale, M.group, M.out, b ? b << 2 : 0, y, M.out);
  }
  view(name, n) { return this.f.subarray(this.buf[name] >> 2, (this.buf[name] >> 2) + n); }
}

// ---- Element-wise maths on a Float32Array, at float offsets ----

// erf by Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7), for the exact (erf) GELU PyTorch uses.
function erf(x) {
  const s = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const p = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return s * (1 - p * Math.exp(-x * x));
}
function gelu(f, at, n) {
  for (let i = at; i < at + n; i++) { const v = f[i]; f[i] = 0.5 * v * (1 + erf(v * Math.SQRT1_2)); }
}

function layerNorm(f, at, rows, n, w, b, eps) {
  for (let r = 0; r < rows; r++) {
    const o = at + r * n;
    let mean = 0;
    for (let i = 0; i < n; i++) mean += f[o + i];
    mean /= n;
    let v = 0;
    for (let i = 0; i < n; i++) { const d = f[o + i] - mean; v += d * d; }
    const inv = 1 / Math.sqrt(v / n + eps);
    for (let i = 0; i < n; i++) f[o + i] = (f[o + i] - mean) * inv * f[w + i] + f[b + i];
  }
}

/** x = RMSNorm(x + add) row by row (the residual, then Maia-3's post-norm). */
function addRmsNorm(f, x, add, rows, n, w, eps) {
  for (let r = 0; r < rows; r++) {
    const o = x + r * n, a = add + r * n;
    let ss = 0;
    for (let i = 0; i < n; i++) { const v = f[o + i] + f[a + i]; f[o + i] = v; ss += v * v; }
    const inv = 1 / Math.sqrt(ss / n + eps);
    for (let i = 0; i < n; i++) f[o + i] = f[o + i] * inv * f[w + i];
  }
}

function meanRows(f, out, at, rows, n) {
  for (let i = 0; i < n; i++) f[out + i] = 0;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) f[out + i] += f[at + r * n + i];
  for (let i = 0; i < n; i++) f[out + i] /= rows;
}

// ---- A part: a slice of the attention heads, feed-forward units and policy-head units ----

export class Maia3Part {
  constructor(share, options = {}) {
    const c = share.config;
    const D = c.dim_vit, G = c.gab_gen_size, hd = D / c.num_heads;
    const [h0, h1] = share.heads, [f0, f1] = share.ff, [d0, d1] = share.hd;
    const nh = h1 - h0, A = nh * hd, nf = f1 - f0, nd = d1 - d0;
    Object.assign(this, { c, D, G, hd, h0, h1, nh, A, nf, nd });
    const s = new Store(share.tensors, {
      x: 64 * D, y2: nh * G, bias: nh * 4096, qkv: 64 * 3 * A, att: 64 * 64, ctx: 64 * A, ff: 64 * nf,
      out: 64 * D, sqFrom: 64 * nd, sqTo: 64 * nd, scores: 4096,
    }, Math.max(D, A, nf, nd, G, 64), options);
    this.s = s;
    this.gab = s.q8("gab", [4096, G]);
    this.layers = [];
    for (let l = 0; l < c.num_blocks; l++) {
      const p = `transformer.layers.${l}.`;
      this.layers.push({
        qkv: s.q8(p + "qkv", [3 * A, D]), out: s.q8(p + "out", [D, A]),
        ff1: s.q8(p + "ff1", [nf, D]), ff1B: s.f32(p + "ff1.bias", [nf]), ff2: s.q8(p + "ff2", [D, nf]),
      });
    }
    this.from = s.q8("from", [nd, D]);
    this.to = s.q8("to", [nd, D]);
    this.promo = s.f32("promo", [4, nd]);
  }

  get backend() { return this.s.k.kind; }

  /** This slice's share of layer l's attention output (before the out-projection's sum), 64 x D. */
  attention(l, x, y2) {
    const { D, G, hd, h0, h1, nh, A } = this, s = this.s, f = s.f, b = s.buf, k = s.k, L = this.layers[l];
    f.set(x, b.x >> 2);
    f.set(y2.subarray(h0 * G, h1 * G), b.y2 >> 2);
    // Geometric attention bias for these heads: 64 x 64 each.
    k.q8(b.y2, G, nh, G, this.gab.w, this.gab.scale, this.gab.group, 4096, 0, b.bias, 4096);
    s.lin(b.x, 64, L.qkv, 0, b.qkv); // rows: [q | k | v] for these heads
    const scale = 1 / Math.sqrt(hd), Att = b.att >> 2;
    for (let h = 0; h < nh; h++) {
      const q = b.qkv + 4 * h * hd, key = q + 4 * A, val = q + 8 * A;
      k.f32(q, 3 * A, 64, hd, key, 12 * A, 4, 64, 0, b.att, 64); // att[t][u] = q_t . k_u
      const B = (b.bias >> 2) + h * 4096;
      for (let t = 0; t < 64; t++) {
        const r = Att + t * 64, br = B + t * 64;
        let mx = -Infinity;
        for (let u = 0; u < 64; u++) { const v = f[r + u] * scale + f[br + u]; f[r + u] = v; if (v > mx) mx = v; }
        let sum = 0;
        for (let u = 0; u < 64; u++) { const e = Math.exp(f[r + u] - mx); f[r + u] = e; sum += e; }
        for (let u = 0; u < 64; u++) f[r + u] /= sum;
      }
      k.f32(b.att, 64, 64, 64, val, 4, 12 * A, hd, 0, b.ctx + 4 * h * hd, A); // ctx_t = sum_u att[t][u] v_u
    }
    s.lin(b.ctx, 64, L.out, 0, b.out);
    return s.view("out", 64 * D);
  }

  /** This slice's share of layer l's feed-forward output (without the final bias), 64 x D. */
  ffn(l, x) {
    const s = this.s, b = s.buf, L = this.layers[l];
    s.f.set(x, b.x >> 2);
    s.lin(b.x, 64, L.ff1, L.ff1B, b.ff);
    gelu(s.f, b.ff >> 2, 64 * this.nf);
    s.lin(b.ff, 64, L.ff2, 0, b.out);
    return s.view("out", 64 * this.D);
  }

  /** This slice's share of the policy head: from-to scores (64 x 64) and promotion biases (8 x 4). */
  heads(x) {
    const { nd } = this, s = this.s, f = s.f, b = s.buf;
    f.set(x, b.x >> 2);
    s.lin(b.x, 64, this.from, 0, b.sqFrom);
    s.lin(b.x, 64, this.to, 0, b.sqTo);
    s.k.f32(b.sqFrom, nd, 64, nd, b.sqTo, 4 * nd, 4, 64, 0, b.scores, 64);
    const promo = new Float32Array(32), rows = (b.sqTo >> 2) + 56 * nd;
    for (let tf = 0; tf < 8; tf++) {
      for (let pc = 0; pc < 4; pc++) {
        let sum = 0;
        for (let i = 0; i < nd; i++) sum += f[rows + tf * nd + i] * f[this.promo + pc * nd + i];
        promo[tf * 4 + pc] = sum;
      }
    }
    return { scores: s.view("scores", 4096), promo };
  }
}

// ---- Moves ----

function squareIndex(name) { return (name.charCodeAt(1) - 49) * 8 + (name.charCodeAt(0) - 97); }

/**
 * Where a UCI move sits in Maia-3's 4352 move logits. The model always sees the board from the
 * side to move, so Black's moves are flipped top to bottom first.
 */
export function moveIndex(uci, blackToMove) {
  let from = squareIndex(uci.slice(0, 2)), to = squareIndex(uci.slice(2, 4));
  if (blackToMove) { from ^= 56; to ^= 56; }
  if (uci.length > 4) return 4096 + (from & 7) * 32 + (to & 7) * 4 + "qrbn".indexOf(uci[4]);
  return from * 64 + to;
}

/**
 * Pick a move from a policy (moves sorted by probability, highest first).
 * "top": the single most likely move. "human": sampled by probability, like a real player.
 */
export function pickMove(moves, style, random = Math.random) {
  if (!moves.length) return null;
  if (style === "top") return moves[0].uci;
  let r = random() * moves.reduce((s, m) => s + m.p, 0);
  for (const m of moves) { r -= m.p; if (r < 0) return m.uci; }
  return moves[moves.length - 1].uci;
}

// ---- The network ----

/**
 * A ready-to-run model from a weights file (ArrayBuffer or Uint8Array), all on this thread.
 * Options: { parts } splits the work as it would be across threads (for testing); { js: true }
 * uses the plain-JavaScript kernels; { tile } sets the kernels' register blocking.
 */
export function loadModel(bytes, options = {}) {
  const { main, parts } = splitModel(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), options.parts || 1);
  return new Maia3(main, parts.map((p) => new Maia3Part(p, options)), options);
}

export class Maia3 {
  /**
   * main: the main share from splitModel(). parts: Maia3Part objects on this thread, or proxies
   * for parts in other threads: objects with the same three methods returning promises of copies.
   * At least one part must be local (a Maia3Part); it works while the others do.
   */
  constructor(main, parts, options = {}) {
    const c = main.config;
    this.config = c;
    const D = c.dim_vit, H = c.num_heads, G = c.gab_gen_size, GI = c.gab_intermediate_dim, PSD = c.gab_per_square_dim;
    const FF = c.mlp_dim, HD = c.head_hid_dim, E = c.dim_emb, IN = 12 * c.history;
    Object.assign(this, { D, H, G, GI, PSD, FF, HD, E, IN });
    if (D % H || (D / H) % 16) throw new Error("Unsupported head size");
    this.local = parts.find((p) => p instanceof Maia3Part);
    if (!this.local) throw new Error("Needs a part on this thread");
    this.remote = parts.filter((p) => p !== this.local);

    const s = new Store(main.tensors, {
      x: 64 * D, tmp: 64 * D, sq: 64 * Math.max(PSD, 1), mean: D, y1: GI, y2: H * G, v: D, vh: HD,
    }, Math.max(D, 64 * PSD, GI, 64), options);
    this.s = s;
    this.tp = s.f32("token_projection.weight", [D, IN + 2 * E]);
    this.tpBias = s.f32("token_projection.bias", [D]);
    this.eloLow = s.f32("elo_embedding_low.weight", [1, E]);
    this.eloHigh = s.f32("elo_embedding_high.weight", [1, E]);
    this.layers = [];
    for (let l = 0; l < c.num_blocks; l++) {
      const p = `transformer.layers.${l}.`, a = p + "self_attn.";
      this.layers.push({
        sm1: PSD ? s.q8(a + "sm1.weight", [PSD, D]) : null, sm1B: PSD ? s.f32(a + "sm1.bias", [PSD]) : 0,
        sm2: s.q8(a + "sm2.weight", [GI, PSD ? 64 * PSD : D]), sm2B: s.f32(a + "sm2.bias", [GI]),
        ln1W: s.f32(a + "ln1.weight", [GI]), ln1B: s.f32(a + "ln1.bias", [GI]),
        sm3: s.q8(a + "sm3.weight", [H * G, GI]), sm3B: s.f32(a + "sm3.bias", [H * G]),
        ln2W: s.f32(a + "ln2.weight", [H * G]), ln2B: s.f32(a + "ln2.bias", [H * G]),
        norm1: s.f32(p + "norm1.weight", [D]), norm2: s.f32(p + "norm2.weight", [D]),
        ff2B: s.f32(p + "linear2.bias", [D]),
      });
    }
    this.normW = s.f32("transformer.norm.weight", [D]); this.normB = s.f32("transformer.norm.bias", [D]);
    this.lastLnW = s.f32("last_ln.weight", [D]); this.lastLnB = s.f32("last_ln.bias", [D]);
    this.valHid = s.q8("fc_value_hid.weight", [HD, D]); this.valHidB = s.f32("fc_value_hid.bias", [HD]);
    this.valW = s.f32("fc_value.weight", [3, HD]); this.valB = s.f32("fc_value.bias", [3]);

    // The input projection, split into the piece part (transposed: one row per input feature,
    // since the board input is one-hot) and the Elo part.
    const f = s.f, tp = this.tp;
    this.tpPieces = new Float32Array(IN * D);
    this.tpElo = new Float32Array(D * 2 * E);
    for (let o = 0; o < D; o++) {
      for (let i = 0; i < IN; i++) this.tpPieces[i * D + o] = f[tp + o * (IN + 2 * E) + i];
      for (let j = 0; j < 2 * E; j++) this.tpElo[o * 2 * E + j] = f[tp + o * (IN + 2 * E) + IN + j];
    }
    this.elo = new Float32Array(2 * E);
    this.base = new Float32Array(D);
  }

  /** "wasm" or "js": which kernels are doing the work. */
  get backend() { return this.s.k.kind; }
  /** How many threads share the work. */
  get threads() { return 1 + this.remote.length; }

  eloEmbedding(out, offset, elo) {
    const f = this.s.f, e = Math.min(this.config.elo_max, Math.max(0, Math.round(elo)));
    const wLow = e / this.config.elo_max;
    for (let j = 0; j < this.E; j++) out[offset + j] = wLow * f[this.eloLow + j] + (1 - wLow) * f[this.eloHigh + j];
  }

  /** out = sum over all parts of method(...args); remote parts first, so they work in parallel. */
  async gather(out, method, ...args) {
    const pending = this.remote.map((p) => p[method](...args));
    out.set(this.local[method](...args));
    for (const y of await Promise.all(pending)) for (let i = 0; i < out.length; i++) out[i] += y[i];
  }

  /**
   * Run the network.
   * frames: the game's positions, oldest first, ending with the one to move in (only the last
   *   `history` are used; fewer are padded with the earliest). Each is { board, blackToMove },
   *   board an array of 64 piece codes (a1 = 0; 1..6 white P N B R Q K, 9..14 black).
   * Resolves to { logits: Float32Array(4352), value: [loss, draw, win] logits for the side to move }.
   */
  async run(frames, selfElo, oppoElo) {
    const { D, H, G, GI, PSD, HD, E } = this;
    const c = this.config, s = this.s, f = s.f, b = s.buf, T = 64, eps = c.layer_norm_eps;
    const X = b.x >> 2;

    // Input: the last `history` positions, each seen from its own side to move, plus both Elos.
    this.eloEmbedding(this.elo, 0, selfElo);
    this.eloEmbedding(this.elo, E, oppoElo);
    for (let o = 0; o < D; o++) {
      let sum = f[this.tpBias + o];
      for (let j = 0; j < 2 * E; j++) sum += this.tpElo[o * 2 * E + j] * this.elo[j];
      this.base[o] = sum;
    }
    for (let t = 0; t < T; t++) f.set(this.base, X + t * D);
    const recent = frames.slice(-c.history);
    while (recent.length < c.history) recent.unshift(recent[0]);
    recent.forEach((frame, fi) => {
      const flip = frame.blackToMove ? 1 : 0;
      for (let sq = 0; sq < 64; sq++) {
        const p = frame.board[sq];
        if (!p) continue;
        const isBlack = p & 8 ? 1 : 0;
        const channel = (p & 7) - 1 + ((isBlack ^ flip) ? 6 : 0);
        const row = (fi * 12 + channel) * D, to = X + (flip ? sq ^ 56 : sq) * D;
        for (let o = 0; o < D; o++) f[to + o] += this.tpPieces[row + o];
      }
    });

    const x = s.view("x", T * D), tmp = s.view("tmp", T * D), y2 = s.view("y2", H * G);
    for (let l = 0; l < c.num_blocks; l++) {
      const L = this.layers[l];
      // Geometric attention bias generator: from each square's features (bigger models) or
      // their average (Maia3-5M) to H x G numbers; the parts expand them to 64 x 64 per head.
      if (PSD) {
        s.lin(b.x, T, L.sm1, L.sm1B, b.sq);
        s.lin(b.sq, 1, L.sm2, L.sm2B, b.y1);
      } else {
        meanRows(f, b.mean >> 2, X, T, D);
        s.lin(b.mean, 1, L.sm2, L.sm2B, b.y1);
      }
      gelu(f, b.y1 >> 2, GI);
      layerNorm(f, b.y1 >> 2, 1, GI, L.ln1W, L.ln1B, eps);
      s.lin(b.y1, 1, L.sm3, L.sm3B, b.y2);
      gelu(f, b.y2 >> 2, H * G);
      layerNorm(f, b.y2 >> 2, 1, H * G, L.ln2W, L.ln2B, eps);

      // Self-attention over the 64 squares, then feed-forward; each followed by the residual
      // and RMSNorm.
      await this.gather(tmp, "attention", l, x, y2);
      addRmsNorm(f, X, b.tmp >> 2, T, D, L.norm1, c.rms_norm_eps);
      await this.gather(tmp, "ffn", l, x);
      for (let t = 0; t < T; t++) for (let i = 0; i < D; i++) tmp[t * D + i] += f[L.ff2B + i];
      addRmsNorm(f, X, b.tmp >> 2, T, D, L.norm2, c.rms_norm_eps);
    }
    layerNorm(f, X, T, D, this.normW, this.normB, eps);

    // Policy: every (from, to) pair scored by attention between the squares, plus promotions.
    const pending = this.remote.map((p) => p.heads(x));
    const mine = this.local.heads(x);
    const scores = Float32Array.from(mine.scores), promo = Float32Array.from(mine.promo);
    for (const r of await Promise.all(pending)) {
      for (let i = 0; i < 4096; i++) scores[i] += r.scores[i];
      for (let i = 0; i < 32; i++) promo[i] += r.promo[i];
    }
    const logits = new Float32Array(MOVE_COUNT), inv = 1 / Math.sqrt(HD);
    for (let i = 0; i < 4096; i++) logits[i] = scores[i] * inv;
    for (let ff = 0; ff < 8; ff++) {
      for (let tf = 0; tf < 8; tf++) {
        const base = logits[(48 + ff) * 64 + 56 + tf];
        for (let pc = 0; pc < 4; pc++) logits[4096 + ff * 32 + tf * 4 + pc] = base + promo[tf * 4 + pc] * Math.sqrt(HD);
      }
    }

    // Value: [loss, draw, win] for the side to move.
    const V = b.v >> 2, VH = b.vh >> 2;
    meanRows(f, V, X, T, D);
    layerNorm(f, V, 1, D, this.lastLnW, this.lastLnB, eps);
    s.lin(b.v, 1, this.valHid, this.valHidB, b.vh);
    for (let i = 0; i < HD; i++) if (f[VH + i] < 0) f[VH + i] = 0;
    const value = new Float32Array(3);
    for (let o = 0; o < 3; o++) {
      let sum = f[this.valB + o];
      for (let i = 0; i < HD; i++) sum += f[this.valW + o * HD + i] * f[VH + i];
      value[o] = sum;
    }
    return { logits, value };
  }

  /**
   * Move probabilities for the legal moves (UCI) of the last frame, highest first, and the
   * predicted result for the side to move as probabilities { win, draw, loss }.
   */
  async predict(frames, legalUcis, selfElo, oppoElo) {
    const { logits, value } = await this.run(frames, selfElo, oppoElo);
    const black = frames[frames.length - 1].blackToMove;
    const ls = legalUcis.map((u) => logits[moveIndex(u, black)]);
    const mx = Math.max(...ls);
    const es = ls.map((l) => Math.exp(l - mx));
    const sum = es.reduce((a, v) => a + v, 0);
    const moves = legalUcis.map((uci, i) => ({ uci, p: es[i] / sum })).sort((a, b2) => b2.p - a.p);
    const vm = Math.max(value[0], value[1], value[2]);
    const [l, d, w] = [value[0], value[1], value[2]].map((v) => Math.exp(v - vm));
    const vs = l + d + w;
    return { moves, result: { win: w / vs, draw: d / vs, loss: l / vs } };
  }
}
