// Checks the protocol between the engine worker and its helper threads (js/parts.js) over real
// MessageChannels: a network split across "remote" parts gives the same answers as one part, a
// helper that never starts or stops answering is noticed, and errors come back as errors.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BLACK, Position, START_FEN, moveToUci } from "../js/rules.js";
import { Maia3, Maia3Part, loadModel, splitModel } from "../js/maia3.js";
import { remotePart, servePart, whenReady } from "../js/parts.js";
import { readModelFile } from "../tools/model-file.js";

const file = readModelFile();

function frames(moves) {
  let pos = Position.fromFEN(START_FEN);
  const positions = [pos];
  for (const uci of moves) { pos = pos.play(pos.moveFromUci(uci)); positions.push(pos); }
  return { frames: positions.map((p) => ({ board: p.board, blackToMove: p.turn === BLACK })), legal: pos.legalMoves().map(moveToUci) };
}

test("a model split over helper ports gives the same answers as one part", async () => {
  const single = loadModel(file);
  const { main, parts } = splitModel(file, 3);
  const remotes = [], channels = [];
  for (const share of parts.slice(1)) {
    const channel = new MessageChannel();
    channels.push(channel);
    servePart(channel.port1);
    const port = await whenReady(channel.port2, 5000);
    assert.ok(port, "helper said hello");
    const r = remotePart(port);
    assert.deepEqual(Object.keys(await r.init(share, {})).sort(), ["backend", "id"]);
    remotes.push(r);
  }
  const split = new Maia3(main, [new Maia3Part(parts[0]), ...remotes]);
  assert.equal(split.threads, 3);
  for (const moves of [[], ["e2e4", "c7c5", "g1f3", "d7d6"], ["d2d4", "g8f6", "c2c4", "e7e6", "b1c3", "f8b4"]]) {
    const f = frames(moves);
    const a = await single.run(f.frames, 1500, 1600), b = await split.run(f.frames, 1500, 1600);
    let worst = 0;
    for (let i = 0; i < a.logits.length; i++) worst = Math.max(worst, Math.abs(a.logits[i] - b.logits[i]));
    for (let i = 0; i < 3; i++) worst = Math.max(worst, Math.abs(a.value[i] - b.value[i]));
    assert.ok(worst < 1e-4, `after ${moves.length} moves: differs by ${worst}`);
    const pa = await single.predict(f.frames, f.legal, 1500, 1600), pb = await split.predict(f.frames, f.legal, 1500, 1600);
    assert.equal(pa.moves[0].uci, pb.moves[0].uci);
  }
  for (const r of remotes) r.release();
  await assert.rejects(remotes[0].ffn(0, new Float32Array(10)), /Released/);
  for (const ch of channels) { ch.port1.close(); ch.port2.close(); } // open ports would keep Node running
});

test("whenReady gives up on a helper that never starts", async () => {
  const channel = new MessageChannel();
  assert.equal(await whenReady(channel.port2, 50), null);
  channel.port1.close();
});

test("a helper that stops answering fails the request, and later ones", async () => {
  const channel = new MessageChannel(); // nothing serves port1
  const r = remotePart(channel.port2, 100);
  await assert.rejects(r.ffn(0, new Float32Array(4)), /stopped answering/);
  await assert.rejects(r.heads(new Float32Array(4)), /stopped answering/);
  channel.port1.close();
  channel.port2.close();
});

test("errors in a helper come back as errors", async () => {
  const channel = new MessageChannel();
  servePart(channel.port1);
  const port = await whenReady(channel.port2, 5000);
  const r = remotePart(port);
  await assert.rejects(r.ffn(0, new Float32Array(4)), /Helper thread/); // no weights yet
  channel.port1.close();
  channel.port2.close();
});
