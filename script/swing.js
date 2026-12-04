"use strict";

const { RenderingAudioContext } = require("../src");

function wave(ctx) {
  const real = new Float32Array(21);
  const imag = new Float32Array(21);
  for (let n = 1; n <= 20; n++) imag[n] = 1 / n;
  return ctx.createPeriodicWave(real, imag);
}

function render(opts) {
  const ctx = new RenderingAudioContext({
    sampleRate: 3000,
    numberOfChannels: 1,
    blockSize: 128,
  });
  const osc = ctx.createOscillator();
  if (opts.custom) {
    osc.setPeriodicWave(wave(ctx));
  } else {
    osc.type = opts.type;
  }
  if (opts.jump) {
    osc.frequency.setValueAtTime(40, 0);
    osc.frequency.setValueAtTime(400, 64 / 3000);
  } else {
    osc.frequency.value = opts.freq;
  }
  if (opts.detune) osc.detune.value = opts.detune;
  osc.connect(ctx.destination);
  osc.start(0);
  ctx.processTo(0.05);
  return ctx.exportAsAudioData().channelData[0];
}

function pick(data, idx) {
  return idx.map((i) => data[i]).join(" ");
}

const low = [0, 8, 17, 30, 45, 80];
const high = [0, 5, 12, 28, 60, 90];
const oct = [0, 4, 9, 20, 40, 70];
const jump = [60, 63, 64, 70, 96, 127];

console.log("低音", pick(render({ custom: true, freq: 40 }), low));
console.log("高音", pick(render({ custom: true, freq: 200 }), high));
console.log("升八度", pick(render({ custom: true, freq: 200, detune: 1200 }), oct));
console.log("中途", pick(render({ custom: true, jump: true }), jump));
console.log("锯齿", pick(render({ type: "sawtooth", freq: 40 }), low));
console.log("正弦", pick(render({ type: "sine", freq: 40 }), low));
