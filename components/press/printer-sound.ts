"use client";

let audio: AudioContext | null = null;

function context() {
  audio ??= new AudioContext();
  void audio.resume();
  return audio;
}

function beep(ctx: AudioContext, at: number, frequency: number) {
  const tone = ctx.createOscillator();
  const level = ctx.createGain();
  tone.frequency.value = frequency;
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(0.06, at + 0.01);
  level.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
  tone.connect(level).connect(ctx.destination);
  tone.start(at);
  tone.stop(at + 0.18);
}

export function playReady() {
  const ctx = context();
  beep(ctx, ctx.currentTime, 1175);
}

/** A soft roller noise, made in the browser so there is no audio file to download. */
export function playPrinting() {
  const ctx = context();
  const now = ctx.currentTime;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2.2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.9;
  const level = ctx.createGain();
  level.gain.setValueAtTime(0, now);
  for (let pull = 0; pull < 9; pull += 1) {
    const at = now + 0.55 + pull * (1.5 / 9);
    level.gain.linearRampToValueAtTime(0.13, at + 0.04);
    level.gain.linearRampToValueAtTime(0.02, at + 0.15);
  }
  level.gain.linearRampToValueAtTime(0, now + 2.15);
  source.connect(filter).connect(level).connect(ctx.destination);
  source.start(now);
  beep(ctx, now + 2.1, 1175);
  beep(ctx, now + 2.24, 1568);
}
