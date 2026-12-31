// Convert one exact 20 ms mono PCM16 frame without changing the cloud audio.
// Local Vosk and the optional ML shadow both use 16 kHz; Gemini may use 24 kHz.
function resamplePcm16(input, sourceRate, targetRate = 16000) {
  if (
    !input ||
    !Number.isInteger(sourceRate) ||
    !Number.isInteger(targetRate) ||
    sourceRate < 8000 ||
    targetRate < 8000 ||
    sourceRate % 50 !== 0 ||
    targetRate % 50 !== 0
  )
    return null;
  const sourceSamples = sourceRate / 50;
  const targetSamples = targetRate / 50;
  if (input.byteLength !== sourceSamples * 2) return null;
  const source = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (sourceRate === targetRate) return Buffer.from(source);
  const output = Buffer.alloc(targetSamples * 2);
  for (let i = 0; i < targetSamples; i++) {
    const position = (i * sourceRate) / targetRate;
    const left = Math.floor(position);
    const right = Math.min(left + 1, sourceSamples - 1);
    const fraction = position - left;
    const a = source.readInt16LE(left * 2);
    const b = source.readInt16LE(right * 2);
    const value = Math.max(-32768, Math.min(32767, Math.round(a + (b - a) * fraction)));
    output.writeInt16LE(value, i * 2);
  }
  return output;
}

module.exports = { resamplePcm16 };
