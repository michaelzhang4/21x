// Maia-3 (Chessformer) in plain JavaScript: loads the weights file made by
// tools/convert_maia3.py and predicts which move a human of a given rating would play.
//
// Maia-3 is by the CSSLab at the University of Toronto: https://github.com/CSSLab/maia3
// ("Chessformer: A Unified Architecture for Chess Modeling", ICLR 2026). Its weights are
// AGPL-3.0; see model/README.md. This file is checked against a PyTorch reference
// (tools/maia3_reference.py) by test/maia3.test.js.
//
// No DOM: runs in the engine worker and in Node.

const MOVE_COUNT = 4096 + 256; // every from-square x to-square, plus 8 x 8 x 4 promotions

// ---- Weights file ----

const HALF_TO_FLOAT = (() => {
  const t = new Float32Array(65536);
  for (let h = 0; h < 65536; h++) {
    const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, f = h & 0x3ff;
    t[h] = e === 0 ? s * f * 2 ** -24 : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * 2 ** (e - 15);
  }
  return t;
})();

/** Parse a Maia-3 weights file (ArrayBuffer) into a ready-to-run model. */
export function loadModel(buffer) {
  if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) throw new Error("Needs a little-endian CPU");
  const bytes = new Uint8Array(buffer);
  if (String.fromCharCode(...bytes.subarray(0, 4)) !== "MA3W") throw new Error("Not a Maia-3 weights file");
  const headerLength = new DataView(buffer).getUint32(4, true);
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + headerLength)));
  const base = 8 + headerLength;
  const tensors = {};
  for (const t of header.tensors) {
    const count = t.shape.reduce((a, b) => a * b, 1);
    let data;
    if (t.dtype === "f16") {
      const raw = new Uint16Array(buffer, base + t.offset, count);
      data = new Float32Array(count);
      for (let i = 0; i < count; i++) data[i] = HALF_TO_FLOAT[raw[i]];
    } else if (t.dtype === "f32") {
      data = new Float32Array(buffer, base + t.offset, count).slice();
    } else {
      throw new Error("Unknown tensor type " + t.dtype);
    }
    tensors[t.name] = { shape: t.shape, data };
  }
  return new Maia3(header, tensors);
}

// ---- Maths ----

/** y[t][o] = b[o] + sum_i x[t][i] * W[o][i]   (x: T x IN, W: OUT x IN, y: T x OUT, row-major) */
function linear(y, x, W, b, T, IN, OUT) {
  let t = 0;
  for (; t + 4 <= T; t += 4) {
    const x0 = t * IN, x1 = x0 + IN, x2 = x1 + IN, x3 = x2 + IN;
    let o = 0;
    for (; o + 4 <= OUT; o += 4) {
      const w0 = o * IN, w1 = w0 + IN, w2 = w1 + IN, w3 = w2 + IN;
      let a00 = 0, a01 = 0, a02 = 0, a03 = 0, a10 = 0, a11 = 0, a12 = 0, a13 = 0;
      let a20 = 0, a21 = 0, a22 = 0, a23 = 0, a30 = 0, a31 = 0, a32 = 0, a33 = 0;
      for (let i = 0; i < IN; i++) {
        const wa = W[w0 + i], wb = W[w1 + i], wc = W[w2 + i], wd = W[w3 + i];
        let v = x[x0 + i]; a00 += v * wa; a01 += v * wb; a02 += v * wc; a03 += v * wd;
        v = x[x1 + i]; a10 += v * wa; a11 += v * wb; a12 += v * wc; a13 += v * wd;
        v = x[x2 + i]; a20 += v * wa; a21 += v * wb; a22 += v * wc; a23 += v * wd;
        v = x[x3 + i]; a30 += v * wa; a31 += v * wb; a32 += v * wc; a33 += v * wd;
      }
      const b0 = b ? b[o] : 0, b1 = b ? b[o + 1] : 0, b2 = b ? b[o + 2] : 0, b3 = b ? b[o + 3] : 0;
      let r = t * OUT + o;
      y[r] = a00 + b0; y[r + 1] = a01 + b1; y[r + 2] = a02 + b2; y[r + 3] = a03 + b3; r += OUT;
      y[r] = a10 + b0; y[r + 1] = a11 + b1; y[r + 2] = a12 + b2; y[r + 3] = a13 + b3; r += OUT;
      y[r] = a20 + b0; y[r + 1] = a21 + b1; y[r + 2] = a22 + b2; y[r + 3] = a23 + b3; r += OUT;
      y[r] = a30 + b0; y[r + 1] = a31 + b1; y[r + 2] = a32 + b2; y[r + 3] = a33 + b3;
    }
    for (; o < OUT; o++) {
      const w0 = o * IN;
      let a0 = 0, a1 = 0, a2 = 0, a3 = 0;
      for (let i = 0; i < IN; i++) {
        const w = W[w0 + i];
        a0 += x[x0 + i] * w; a1 += x[x1 + i] * w; a2 += x[x2 + i] * w; a3 += x[x3 + i] * w;
      }
      const bo = b ? b[o] : 0;
      y[t * OUT + o] = a0 + bo; y[(t + 1) * OUT + o] = a1 + bo;
      y[(t + 2) * OUT + o] = a2 + bo; y[(t + 3) * OUT + o] = a3 + bo;
    }
  }
  for (; t < T; t++) {
    const x0 = t * IN;
    for (let o = 0; o < OUT; o++) {
      const w0 = o * IN;
      let a = b ? b[o] : 0;
      for (let i = 0; i < IN; i++) a += x[x0 + i] * W[w0 + i];
      y[t * OUT + o] = a;
    }
  }
}

// erf by Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7), for the exact (erf) GELU PyTorch uses.
function erf(x) {
  const s = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const p = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return s * (1 - p * Math.exp(-x * x));
}
function geluInPlace(a, n = a.length) {
  for (let i = 0; i < n; i++) { const v = a[i]; a[i] = 0.5 * v * (1 + erf(v * Math.SQRT1_2)); }
}

function layerNormRows(a, rows, n, w, b, eps) {
  for (let r = 0; r < rows; r++) {
    const o = r * n;
    let mean = 0;
    for (let i = 0; i < n; i++) mean += a[o + i];
    mean /= n;
    let v = 0;
    for (let i = 0; i < n; i++) { const d = a[o + i] - mean; v += d * d; }
    const inv = 1 / Math.sqrt(v / n + eps);
    for (let i = 0; i < n; i++) a[o + i] = (a[o + i] - mean) * inv * w[i] + b[i];
  }
}

/** x = RMSNorm(x + add) row by row (the residual, then Maia-3's post-norm). */
function addRmsNormRows(x, add, rows, n, w, eps) {
  for (let r = 0; r < rows; r++) {
    const o = r * n;
    let ss = 0;
    for (let i = 0; i < n; i++) { const v = x[o + i] + add[o + i]; x[o + i] = v; ss += v * v; }
    const inv = 1 / Math.sqrt(ss / n + eps);
    for (let i = 0; i < n; i++) x[o + i] = x[o + i] * inv * w[i];
  }
}

function softmaxRows(a, rows, n) {
  for (let r = 0; r < rows; r++) {
    const o = r * n;
    let m = -Infinity;
    for (let i = 0; i < n; i++) if (a[o + i] > m) m = a[o + i];
    let s = 0;
    for (let i = 0; i < n; i++) { const e = Math.exp(a[o + i] - m); a[o + i] = e; s += e; }
    for (let i = 0; i < n; i++) a[o + i] /= s;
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

export class Maia3 {
  constructor(header, tensors) {
    const c = header.config;
    this.header = header;
    this.config = c;
    if (c.gab_per_square_dim !== 0) throw new Error("Only the Maia3-5M layout is supported");
    const get = (name, shape) => {
      const t = tensors[name];
      if (!t) throw new Error("Missing weights: " + name);
      if (shape && t.shape.join() !== shape.join()) throw new Error(`${name}: shape ${t.shape} != ${shape}`);
      return t.data;
    };
    const D = c.dim_vit, H = c.num_heads, G = c.gab_gen_size, GI = c.gab_intermediate_dim;
    const FF = c.mlp_dim, HD = c.head_hid_dim, E = c.dim_emb, IN = 12 * c.history;
    this.D = D; this.H = H; this.G = G; this.GI = GI; this.FF = FF; this.HD = HD; this.E = E; this.IN = IN;

    this.eloLow = get("elo_embedding_low.weight", [1, E]);
    this.eloHigh = get("elo_embedding_high.weight", [1, E]);
    // Token projection, split into the piece part (transposed: one row per input feature, since
    // the board input is one-hot) and the Elo part.
    const tp = get("token_projection.weight", [D, IN + 2 * E]);
    this.tpBias = get("token_projection.bias", [D]);
    this.tpPieces = new Float32Array(IN * D);
    this.tpElo = new Float32Array(D * 2 * E);
    for (let o = 0; o < D; o++) {
      for (let i = 0; i < IN; i++) this.tpPieces[i * D + o] = tp[o * (IN + 2 * E) + i];
      for (let j = 0; j < 2 * E; j++) this.tpElo[o * 2 * E + j] = tp[o * (IN + 2 * E) + IN + j];
    }
    this.gab = get("gab_shared_weight", [4096, G]);
    this.layers = [];
    for (let l = 0; l < c.num_blocks; l++) {
      const p = `transformer.layers.${l}.`;
      this.layers.push({
        inProj: get(p + "self_attn.mha.in_proj_weight", [3 * D, D]),
        outProj: get(p + "self_attn.mha.out_proj.weight", [D, D]),
        sm2W: get(p + "self_attn.sm2.weight", [GI, D]), sm2B: get(p + "self_attn.sm2.bias", [GI]),
        ln1W: get(p + "self_attn.ln1.weight", [GI]), ln1B: get(p + "self_attn.ln1.bias", [GI]),
        sm3W: get(p + "self_attn.sm3.weight", [H * G, GI]), sm3B: get(p + "self_attn.sm3.bias", [H * G]),
        ln2W: get(p + "self_attn.ln2.weight", [H * G]), ln2B: get(p + "self_attn.ln2.bias", [H * G]),
        lin1W: get(p + "linear1.weight", [FF, D]), lin1B: get(p + "linear1.bias", [FF]),
        lin2W: get(p + "linear2.weight", [D, FF]), lin2B: get(p + "linear2.bias", [D]),
        norm1: get(p + "norm1.weight", [D]), norm2: get(p + "norm2.weight", [D]),
      });
    }
    this.normW = get("transformer.norm.weight", [D]); this.normB = get("transformer.norm.bias", [D]);
    this.lastLnW = get("last_ln.weight", [D]); this.lastLnB = get("last_ln.bias", [D]);
    this.valHidW = get("fc_value_hid.weight", [HD, D]); this.valHidB = get("fc_value_hid.bias", [HD]);
    this.valW = get("fc_value.weight", [3, HD]); this.valB = get("fc_value.bias", [3]);
    this.fromW = get("proj_sq_from.weight", [HD, D]);
    this.toW = get("proj_sq_to.weight", [HD, D]);
    this.promoW = get("promo_bias_proj.weight", [4, HD]);

    // Scratch space, reused by every run.
    const hd = D / H;
    this.s = {
      x: new Float32Array(64 * D), tmp: new Float32Array(64 * D), ctx: new Float32Array(64 * D),
      qkv: new Float32Array(64 * 3 * D), ff: new Float32Array(64 * FF), bias: new Float32Array(H * 4096),
      mean: new Float32Array(D), y1: new Float32Array(GI), y2: new Float32Array(H * G),
      q: new Float32Array(64 * hd), k: new Float32Array(64 * hd), vt: new Float32Array(hd * 64),
      att: new Float32Array(64 * 64), head: new Float32Array(64 * hd),
      sqFrom: new Float32Array(64 * HD), sqTo: new Float32Array(64 * HD), scores: new Float32Array(64 * 64),
      elo: new Float32Array(2 * E), base: new Float32Array(D), v: new Float32Array(D), vh: new Float32Array(HD),
    };
  }

  eloEmbedding(out, offset, elo) {
    const e = Math.min(this.config.elo_max, Math.max(0, Math.round(elo)));
    const wLow = e / this.config.elo_max;
    for (let j = 0; j < this.E; j++) out[offset + j] = wLow * this.eloLow[j] + (1 - wLow) * this.eloHigh[j];
  }

  /**
   * Run the network.
   * frames: the game's positions, oldest first, ending with the one to move in (only the last
   *   `history` are used; fewer are padded with the earliest). Each is { board, blackToMove },
   *   board an array of 64 piece codes (a1 = 0; 1..6 white P N B R Q K, 9..14 black).
   * Returns { logits: Float32Array(4352), value: [loss, draw, win] logits for the side to move }.
   */
  run(frames, selfElo, oppoElo) {
    const { D, H, G, GI, FF, HD, E, IN } = this;
    const c = this.config, s = this.s, T = 64, hd = D / H;
    const x = s.x;

    // Input: last `history` positions, each seen from its own side to move, plus both Elos.
    this.eloEmbedding(s.elo, 0, selfElo);
    this.eloEmbedding(s.elo, E, oppoElo);
    linear(s.base, s.elo, this.tpElo, this.tpBias, 1, 2 * E, D);
    for (let t = 0; t < T; t++) x.set(s.base, t * D);
    const recent = frames.slice(-c.history);
    while (recent.length < c.history) recent.unshift(recent[0]);
    recent.forEach((frame, f) => {
      const flip = frame.blackToMove ? 1 : 0;
      for (let sq = 0; sq < 64; sq++) {
        const p = frame.board[sq];
        if (!p) continue;
        const isBlack = p & 8 ? 1 : 0;
        const channel = (p & 7) - 1 + ((isBlack ^ flip) ? 6 : 0);
        const row = (f * 12 + channel) * D, to = (flip ? sq ^ 56 : sq) * D;
        for (let o = 0; o < D; o++) x[to + o] += this.tpPieces[row + o];
      }
    });

    const scale = 1 / Math.sqrt(hd);
    for (const L of this.layers) {
      // Geometric attention bias: from the mean token, one 64 x 64 bias per head.
      s.mean.fill(0);
      for (let t = 0; t < T; t++) for (let i = 0; i < D; i++) s.mean[i] += x[t * D + i];
      for (let i = 0; i < D; i++) s.mean[i] /= T;
      linear(s.y1, s.mean, L.sm2W, L.sm2B, 1, D, GI);
      geluInPlace(s.y1);
      layerNormRows(s.y1, 1, GI, L.ln1W, L.ln1B, c.layer_norm_eps);
      linear(s.y2, s.y1, L.sm3W, L.sm3B, 1, GI, H * G);
      geluInPlace(s.y2);
      layerNormRows(s.y2, 1, H * G, L.ln2W, L.ln2B, c.layer_norm_eps);
      linear(s.bias, s.y2, this.gab, null, H, G, 4096);

      // Multi-head self-attention over the 64 squares.
      linear(s.qkv, x, L.inProj, null, T, D, 3 * D);
      for (let h = 0; h < H; h++) {
        for (let t = 0; t < T; t++) {
          const r = t * 3 * D + h * hd;
          for (let j = 0; j < hd; j++) {
            s.q[t * hd + j] = s.qkv[r + j] * scale;
            s.k[t * hd + j] = s.qkv[r + D + j];
            s.vt[j * T + t] = s.qkv[r + 2 * D + j];
          }
        }
        linear(s.att, s.q, s.k, null, T, hd, T);
        const hb = h * 4096;
        for (let i = 0; i < T * T; i++) s.att[i] += s.bias[hb + i];
        softmaxRows(s.att, T, T);
        linear(s.head, s.att, s.vt, null, T, T, hd);
        for (let t = 0; t < T; t++) for (let j = 0; j < hd; j++) s.ctx[t * D + h * hd + j] = s.head[t * hd + j];
      }
      linear(s.tmp, s.ctx, L.outProj, null, T, D, D);
      addRmsNormRows(x, s.tmp, T, D, L.norm1, c.rms_norm_eps);

      // Feed-forward.
      linear(s.ff, x, L.lin1W, L.lin1B, T, D, FF);
      geluInPlace(s.ff);
      linear(s.tmp, s.ff, L.lin2W, L.lin2B, T, FF, D);
      addRmsNormRows(x, s.tmp, T, D, L.norm2, c.rms_norm_eps);
    }
    layerNormRows(x, T, D, this.normW, this.normB, c.layer_norm_eps);

    // Policy: every (from, to) pair scored by attention between the squares, plus promotions.
    linear(s.sqFrom, x, this.fromW, null, T, D, HD);
    linear(s.sqTo, x, this.toW, null, T, D, HD);
    linear(s.scores, s.sqFrom, s.sqTo, null, T, HD, T);
    const logits = new Float32Array(MOVE_COUNT);
    const inv = 1 / Math.sqrt(HD);
    for (let i = 0; i < 4096; i++) logits[i] = s.scores[i] * inv;
    const promo = new Float32Array(32);
    linear(promo, s.sqTo.subarray(56 * HD), this.promoW, null, 8, HD, 4);
    for (let ff = 0; ff < 8; ff++) {
      for (let tf = 0; tf < 8; tf++) {
        const base = logits[(48 + ff) * 64 + 56 + tf];
        for (let pc = 0; pc < 4; pc++) logits[4096 + ff * 32 + tf * 4 + pc] = base + promo[tf * 4 + pc] * Math.sqrt(HD);
      }
    }

    // Value: [loss, draw, win] for the side to move.
    s.v.fill(0);
    for (let t = 0; t < T; t++) for (let i = 0; i < D; i++) s.v[i] += x[t * D + i];
    for (let i = 0; i < D; i++) s.v[i] /= T;
    layerNormRows(s.v, 1, D, this.lastLnW, this.lastLnB, c.layer_norm_eps);
    linear(s.vh, s.v, this.valHidW, this.valHidB, 1, D, HD);
    for (let i = 0; i < HD; i++) if (s.vh[i] < 0) s.vh[i] = 0;
    const value = new Float32Array(3);
    linear(value, s.vh, this.valW, this.valB, 1, HD, 3);
    return { logits, value };
  }

  /**
   * Move probabilities for the legal moves (UCI) of the last frame, highest first, and the
   * predicted result for the side to move as probabilities { win, draw, loss }.
   */
  predict(frames, legalUcis, selfElo, oppoElo) {
    const { logits, value } = this.run(frames, selfElo, oppoElo);
    const black = frames[frames.length - 1].blackToMove;
    const ls = legalUcis.map((u) => logits[moveIndex(u, black)]);
    const m = Math.max(...ls);
    const es = ls.map((l) => Math.exp(l - m));
    const sum = es.reduce((a, b) => a + b, 0);
    const moves = legalUcis.map((uci, i) => ({ uci, p: es[i] / sum })).sort((a, b) => b.p - a.p);
    const vm = Math.max(value[0], value[1], value[2]);
    const [l, d, w] = [value[0], value[1], value[2]].map((v) => Math.exp(v - vm));
    const vs = l + d + w;
    return { moves, result: { win: w / vs, draw: d / vs, loss: l / vs } };
  }
}
