const { test } = require("node:test");
const assert = require("node:assert/strict");
const { resamplePcm16 } = require("../app/pcm");

test("24 kHz 20 ms microphone frames convert to 640 bytes at 16 kHz", () => {
  const input = Buffer.alloc(960);
  for (let i = 0; i < 480; i++) input.writeInt16LE(i * 20 - 4800, i * 2);
  const output = resamplePcm16(input, 24000, 16000);
  assert.equal(output.length, 640);
  assert.equal(output.readInt16LE(0), input.readInt16LE(0));
  assert.ok(output.readInt16LE(2) > input.readInt16LE(2));
});

test("16 kHz frames remain 640 bytes and preserve samples", () => {
  const input = Buffer.alloc(640);
  for (let i = 0; i < 320; i++) input.writeInt16LE(i * 11 - 1600, i * 2);
  assert.deepEqual(resamplePcm16(input, 16000), input);
});

test("48 kHz frames also convert to the fixed 16 kHz block size", () => {
  const input = Buffer.alloc(1920);
  const output = resamplePcm16(input, 48000, 16000);
  assert.equal(output.length, 640);
  assert.deepEqual(output, Buffer.alloc(640));
});

test("malformed or unsupported frame sizes fail closed", () => {
  assert.equal(resamplePcm16(Buffer.alloc(800), 24000), null);
  assert.equal(resamplePcm16(Buffer.alloc(960), 22050), null);
  assert.equal(resamplePcm16(null, 24000), null);
});
