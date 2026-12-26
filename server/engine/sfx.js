// Sound effects mixer: turns the animation's sound cues (window.__sfx: [{ t, k, v }]) into an audio track
// and muxes it into the rendered MP4. Sounds live in assets/sfx -- the original synthesized set (made by
// scripts/make-sfx.py, kept so a project rendered before Animora Audio V7 still sounds the same when
// re-rendered) plus the V7 library's 42 real recordings (3 variants x 14 categories).
import { readdirSync, existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { masterTrack } from './master.js';
import { MUSIC_V7_DIR } from './audio.js';

export const SFX_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/sfx');
export const MUSIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/music');
const SR = 44100;
let bankPromise = null;

export function sounds() {
  if (bankPromise) return bankPromise;
  bankPromise = (async () => {
    const bank = {};
    if (!existsSync(SFX_DIR)) return bank;
    const files = readdirSync(SFX_DIR).filter((f) => /\.wav$/i.test(f));
    // Every file goes through the same FFmpeg decode as music (handles any sample rate or channel count --
    // the V7 library ships 48 kHz stereo; the old synthesized set is 44.1 kHz mono -- both come out the
    // same: mono floats at SR), instead of the old hand-rolled parser that silently dropped anything that
    // wasn't exactly 44.1 kHz mono PCM.
    await Promise.all(files.map(async (f) => {
      try { bank[f.slice(0, -4)] = await decode(path.join(SFX_DIR, f)); }
      catch (e) { console.warn(`[sfx] could not decode ${f}:`, e.message); }
    }));
    return bank;
  })();
  return bankPromise;
}

// Decode any audio file/URL to mono 44.1 kHz floats with FFmpeg.
function decode(src) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', src, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const out = []; let err = '';
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => { err = (err + d).slice(-2000); });
    p.on('error', reject);
    p.on('close', (c) => { if (c) return reject(new Error(`decode: ${err}`)); const b = Buffer.concat(out); resolve(new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4))); });
  });
}
// The owner's own upload, a legacy builtin (/music/piano.mp3, /music/soft.mp3), or a V7 library pick
// (/music-v7/<name>.mp3) are all read straight from disk; anything else (an external URL) is fetched by ffmpeg.
const musicSource = (m) => {
  const u = m?.url || null;
  if (!u) return null;
  if (/^\/music\/[\w-]+\.mp3$/.test(u)) return path.join(MUSIC_DIR, path.basename(u));
  if (/^\/music-v7\/[\w-]+\.mp3$/.test(u)) return path.join(MUSIC_V7_DIR, path.basename(u));
  return u;
};

// Safety-net sound-effect density control: every engine already thins its own cues (priority, cooldowns,
// a cap per second) before they ever reach here, but this still applies the same two basic rules
// regardless of which engine made the events (and for anything that slips through): no more than
// MAX_SIMULTANEOUS sounds overlapping, and the same exact sound never retriggers inside COOLDOWN_MS of
// itself. It never adds sounds, only removes the noisiest overlaps, so a well-behaved engine's output
// passes through unchanged.
const MAX_SIMULTANEOUS = 4, COOLDOWN_MS = 90;
function thinEvents(events) {
  const sorted = [...(events || [])].filter((e) => e && e.k).sort((a, b) => a.t - b.t);
  const kept = [], lastByKey = new Map();
  for (const e of sorted) {
    const last = lastByKey.get(e.k);
    if (last != null && (e.t - last) * 1000 < COOLDOWN_MS) continue;   // same sound retriggering too fast
    const windowMs = 180;
    const overlapping = kept.filter((k) => Math.abs(k.t - e.t) * 1000 < windowMs);
    if (overlapping.length >= MAX_SIMULTANEOUS) {
      const weakest = overlapping.reduce((a, b) => ((a.v ?? 1) <= (b.v ?? 1) ? a : b));
      if ((weakest.v ?? 1) >= (e.v ?? 1)) continue;   // the new one is the quietest of a crowded moment: drop it
      kept.splice(kept.indexOf(weakest), 1);
    }
    kept.push(e);
    lastByKey.set(e.k, e.t);
  }
  return kept;
}

/** Mix the cues into a WAV buffer (mono, 44.1 kHz) of `duration` seconds. timeScale stretches cue times. */
export async function mixSfx(events, duration, { timeScale = 1, gain = 0.6, music = null } = {}) {
  const b = await sounds();
  const n = Math.ceil(duration * SR), mix = new Float32Array(n);
  const important = new Float32Array(n);   // marks moments with a loud/important effect, for ducking the music bed
  for (const e of thinEvents(events)) {
    const s = b[e.k]; if (!s) continue;
    const start = Math.round(e.t * timeScale * SR), v = (Number(e.v) || 1) * gain;
    for (let i = 0; i < s.length && start + i < n; i++) if (start + i >= 0) mix[start + i] += s[i] * v;
    if ((e.v ?? 1) >= 0.7) {   // an "important" hit (a strong impact, a reveal, a cash/chime moment) briefly ducks the music
      const lo = Math.max(0, start - SR * 0.05), hi = Math.min(n, start + SR * 0.35);
      for (let i = lo; i < hi; i++) important[i] = Math.max(important[i], 1 - Math.abs(i - start) / (SR * 0.35));
    }
  }
  // music sits under the effects before mastering: faded in, and a longer, more musical fade at the end
  // (a trimmed library track resolves gracefully instead of cutting off), ducked a little under an
  // important effect so the hit stays clear, about -10 dB at its peak otherwise. Never looped: the
  // library is duration-matched to the video already, so the one case this would otherwise fire -- the
  // render coming out a touch longer than the music file (rounding in the scene timing) -- must NOT
  // restart the track from its intro; it just finishes its own fade a little before the video does.
  if (music?.length) {
    let mp = 0; for (let i = 0; i < music.length; i++) mp = Math.max(mp, Math.abs(music[i]));
    const g = mp > 0 ? 0.22 / mp : 0, fin = SR * 0.4;
    const end = Math.min(n, music.length), fout = Math.min(SR * 2.2, end);
    for (let i = 0; i < end; i++) {
      const fade = Math.min(1, i / fin, (end - i) / fout);
      const duck = 1 - important[i] * 0.45;
      mix[i] += music[i] * g * fade * duck;
    }
  }
  // master: glue, loudness to the social-media level (about -14 LUFS measured; the built-in meter reads ~1.5 dB low), peaks under -1.5 dBFS
  masterTrack(mix, SR, { target: -12.5 });
  const pcm = Buffer.alloc(44 + n * 2);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i])) * 32767), 44 + i * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVE', 8); pcm.write('fmt ', 12);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
  return pcm;
}

function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', (d) => { err = (err + d).slice(-3000); });
    p.on('error', reject); p.on('close', (c) => (c === 0 ? resolve() : reject(new Error(`ffmpeg: ${err}`))));
  });
}

/** Write the sound track next to the video and mux it in (video stream copied, AAC audio). */
export async function addSfxToVideo(videoFile, outFile, events, duration, opts = {}) {
  const wav = `${videoFile}.sfx.wav`;
  let music = null;
  const src = musicSource(opts.music);
  if (src) { try { music = await decode(src); } catch (e) { console.warn('[sfx] music skipped:', e.message); } }
  await writeFile(wav, await mixSfx(events, duration, { ...opts, music }));
  await ffmpeg(['-y', '-loglevel', 'error', '-i', videoFile, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', outFile]);
  return outFile;
}
