const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { AudioRing, Shadow, startShadow } = require("../app/intelligence");

test("20 ms audio blocks wrap in order, signal gaps, and reset cleanly", () => {
  const audio = new AudioRing();
  for (let i = 0; i < 27; i++) audio.push(Buffer.alloc(640, i));
  const batch = audio.drain();
  assert.equal(batch.reset, true);
  assert.deepEqual(
    batch.blocks.map((block) => block[0]),
    Array.from({ length: 25 }, (_, i) => i + 2),
  );
  audio.push(Buffer.alloc(640));
  assert.equal(audio.drain().reset, false);
  audio.push(Buffer.alloc(640));
  audio.clear();
  assert.deepEqual(audio.drain(), { reset: true, blocks: [] });
});

test("the audio ring rejects blocks that are not exact 16 kHz 20 ms PCM", () => {
  const audio = new AudioRing();
  audio.push(Buffer.alloc(960));
  assert.deepEqual(audio.drain(), { reset: true, blocks: [] });
  audio.push(Buffer.alloc(640));
  assert.equal(audio.drain().blocks.length, 1);
});

test("a correction replaces pending inference and suppresses stale worker replies", () => {
  const sent = [];
  const seen = [];
  const worker = Object.assign(new EventEmitter(), {
    postMessage: (data) => sent.push(data),
    unref() {},
    terminate() {},
  });
  const shadow = new Shadow(worker, (result) => seen.push(result));
  const reply = (data) => worker.emit("message", data);
  reply({ ready: true });
  shadow.update("send it");
  shadow.update("wait");
  shadow.update("mat bhejna");
  assert.equal(sent.length, 1);
  reply({ revision: sent[0].revision });
  assert.equal(sent[1].text, "mat bhejna");
  assert.deepEqual(seen, []);
  reply({ revision: sent[1].revision });
  assert.equal(seen.length, 1);
  shadow.update("hello");
  shadow.close();
  reply({ revision: sent[2].revision });
  assert.equal(seen.length, 1);
});

test("shadow inference stays disabled when optional model assets are absent", (t) => {
  const root = mkdtempSync(join(tmpdir(), "opensky-ml-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(startShadow(() => {}, { root }), undefined);
});
