// Batch-render graphic beats with one bundle.
//
//   node render-beats.mjs beats.json OUT_DIR            -> OUT_DIR/<id>.mp4 for every beat
//   node render-beats.mjs beats.json OUT_DIR --stills   -> OUT_DIR/stills/<id>_f<frame>.jpg only (fast check)
//   add --only=b03,b07 to render a subset.
//
// beats.json: [{"id":"b02","type":"Counter","durationInFrames":51,"props":{"from":2026,"to":1453,"label":"BACK IN HISTORY"}}]
// Frame numbers inside props (tickAt, stepAt, labelAt, onAt, startFrame) count from the start of that beat.
// Add "format":"png" for a transparent overlay: writes OUT_DIR/<id>/ as PNG frames (frame-0000.png ...).
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, renderFrames, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const [beatsFile, outDir] = args.filter((a) => !a.startsWith('--'));
const stills = args.includes('--stills');
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
if (!beatsFile || !outDir) {
  console.error('Usage: node render-beats.mjs beats.json OUT_DIR [--stills] [--only=id1,id2]');
  process.exit(1);
}

const browserExecutable =
  process.env.REMOTION_BROWSER || [path.join(os.homedir(), 'tmp/chromium')].find((p) => fs.existsSync(p)) || null;

let beats = JSON.parse(fs.readFileSync(beatsFile, 'utf8'));
if (only.length) beats = beats.filter((b) => only.includes(b.id));
fs.mkdirSync(stills ? path.join(outDir, 'stills') : outDir, {recursive: true});

console.log(`Bundling... (${beats.length} beats, ${stills ? 'stills' : 'video'})`);
const serveUrl = await bundle({
  entryPoint: path.join(here, 'src/index.jsx'),
  publicDir: path.join(here, 'public'),
  rootDir: here,
});

for (const b of beats) {
  const inputProps = {...(b.props || {}), durationInFrames: b.durationInFrames};
  const composition = await selectComposition({serveUrl, id: b.type, inputProps, browserExecutable});
  const t0 = Date.now();
  if (stills) {
    const d = composition.durationInFrames;
    const frames = [...new Set([4, Math.floor(d / 2), d - 2].map((f) => Math.max(0, Math.min(d - 1, f))))];
    for (const frame of frames) {
      await renderStill({
        composition,
        serveUrl,
        frame,
        inputProps,
        browserExecutable,
        imageFormat: b.format === 'png' ? 'png' : 'jpeg',
        ...(b.format === 'png' ? {} : {jpegQuality: 85}),
        output: path.join(outDir, 'stills', `${b.id}_f${frame}.${b.format === 'png' ? 'png' : 'jpg'}`),
      });
    }
  } else if (b.format === 'png') {
    const dir = path.join(outDir, b.id);
    fs.rmSync(dir, {recursive: true, force: true});
    fs.mkdirSync(dir, {recursive: true});
    await renderFrames({
      composition,
      serveUrl,
      inputProps,
      browserExecutable,
      outputDir: dir,
      imageFormat: 'png',
      concurrency: Math.max(1, os.cpus().length),
      onStart: () => {},
      onFrameUpdate: () => {},
    });
    // normalise names to frame-0000.png for ffmpeg
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort((a, b) => parseInt(a.match(/(\d+)\.png$/)[1]) - parseInt(b.match(/(\d+)\.png$/)[1]));
    files.forEach((f, i) => fs.renameSync(path.join(dir, f), path.join(dir, `frame-${String(i).padStart(4, '0')}.png`)));
  } else {
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 16,
      x264Preset: 'veryfast',
      pixelFormat: 'yuv420p',
      imageFormat: 'jpeg',
      jpegQuality: 92,
      muted: true,
      inputProps,
      browserExecutable,
      concurrency: Math.max(1, os.cpus().length),
      outputLocation: path.join(outDir, `${b.id}.mp4`),
    });
  }
  console.log(`  ${b.id} ${b.type} ${b.durationInFrames}f done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
// the webpack bundle is ~47 MB per run: delete it, the local disk is small
try { fs.rmSync(serveUrl, {recursive: true, force: true}); } catch (e) {}
console.log('All beats rendered.');
