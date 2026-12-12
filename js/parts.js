// Running parts of the network (see splitModel in js/maia3.js) in helper threads.
//
// The page starts each helper (js/part-worker.js) and hands it one end of a MessageChannel, and
// gives the engine worker the other end. Over it, the engine sends the helper its share of the
// weights once, then for every layer the current board features; the helper answers with its
// share of the layer's output. servePart() is the helper's side, remotePart() the engine's.

import { Maia3Part, buffersOf } from "./maia3.js";

/** The helper's side: answer requests for one part of the network arriving on `port`. */
export function servePart(port) {
  let part = null;
  port.onmessage = ({ data: msg }) => {
    try {
      if (msg.type === "init") {
        part = null;
        part = new Maia3Part(msg.share, msg.options || {});
        port.postMessage({ id: msg.id, backend: part.backend });
      } else if (msg.type === "attention" || msg.type === "ffn") {
        const out = msg.type === "attention" ? part.attention(msg.layer, msg.x, msg.y2) : part.ffn(msg.layer, msg.x);
        const y = out.slice();
        port.postMessage({ id: msg.id, y }, [y.buffer]);
      } else if (msg.type === "heads") {
        const r = part.heads(msg.x), scores = r.scores.slice();
        port.postMessage({ id: msg.id, scores, promo: r.promo }, [scores.buffer, r.promo.buffer]);
      } else if (msg.type === "release") {
        part = null;
      }
    } catch (err) {
      port.postMessage({ id: msg.id, error: String((err && err.message) || err) });
    }
  };
  port.postMessage({ type: "hello" });
}

/**
 * Resolves to `port` once its helper has started (said hello), or to null after `ms`.
 */
export function whenReady(port, ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => { port.onmessage = null; resolve(null); }, ms);
    port.onmessage = ({ data }) => {
      if (data && data.type === "hello") { clearTimeout(timer); port.onmessage = null; resolve(port); }
    };
  });
}

/**
 * The engine's side: a stand-in for a Maia3Part in another thread. Its methods return promises
 * of copies. A request that gets no answer within `timeoutMs` fails, and so does every later one.
 */
export function remotePart(port, timeoutMs = 10000) {
  const pending = new Map();
  let nextId = 1, broken = null;
  const fail = (err) => {
    broken = broken || err;
    for (const p of pending.values()) { clearTimeout(p.timer); p.reject(broken); }
    pending.clear();
  };
  port.onmessage = ({ data }) => {
    const p = pending.get(data.id);
    if (!p) return;
    pending.delete(data.id);
    clearTimeout(p.timer);
    if (data.error) p.reject(new Error("Helper thread: " + data.error));
    else p.resolve(data);
  };
  const call = (msg, transfer) => new Promise((resolve, reject) => {
    if (broken) { reject(broken); return; }
    const id = nextId++;
    const timer = setTimeout(() => fail(new Error("A helper thread stopped answering")), timeoutMs);
    pending.set(id, { resolve, reject, timer });
    port.postMessage({ ...msg, id }, transfer);
  });
  const copy = (a) => a.slice(); // views into the engine's memory can't be sent as they are
  return {
    init(share, options) {
      return call({ type: "init", share, options }, buffersOf(share));
    },
    attention(layer, x, y2) {
      const xs = copy(x), ys = copy(y2);
      return call({ type: "attention", layer, x: xs, y2: ys }, [xs.buffer, ys.buffer]).then((r) => r.y);
    },
    ffn(layer, x) {
      const xs = copy(x);
      return call({ type: "ffn", layer, x: xs }, [xs.buffer]).then((r) => r.y);
    },
    heads(x) {
      const xs = copy(x);
      return call({ type: "heads", x: xs }, [xs.buffer]).then((r) => ({ scores: r.scores, promo: r.promo }));
    },
    /** Free the helper's copy of the weights (it stays running, ready for another init). */
    release() {
      fail(new Error("Released"));
      try { port.postMessage({ type: "release" }); } catch { /* port already closed */ }
    },
  };
}
