import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const MANIFEST_PATH = path.join(process.cwd(), 'scripts', 'american-pronunciation-manifest.json');
const STAGE_DIR = 'E:/Pronunciation/git-media-stage';
const FFMPEG = 'ffmpeg';

const CONCURRENCY = 6;

async function processItem(item) {
  const dest = path.join(STAGE_DIR, item.r2Key);
  fs.mkdirSync(path.dirname(dest), { recursive: true });

  if (fs.existsSync(dest) && fs.statSync(dest).size > 200) {
    return fs.statSync(dest).size;
  }

  const tmp = `${dest}.tmp.${item.type}`;
  try {
    if (item.type === 'mp3') {
      await execFileAsync(FFMPEG, [
        '-y',
        '-i', item.localPath,
        '-ac', '1',
        '-ar', '22050',
        '-b:a', '24k',
        '-map_metadata', '-1',
        tmp,
      ]);
    } else if (item.type === 'mp4') {
      await execFileAsync(FFMPEG, [
        '-y',
        '-i', item.localPath,
        '-vf', 'scale=w=960:h=540:force_original_aspect_ratio=decrease:force_divisible_by=2',
        '-c:v', 'libx264',
        '-preset', 'fast',
        '-crf', '28',
        '-c:a', 'aac',
        '-b:a', '64k',
        '-movflags', '+faststart',
        tmp,
      ]);
    }
    fs.renameSync(tmp, dest);
  } catch (err) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    fs.copyFileSync(item.localPath, dest);
  }
  return fs.statSync(dest).size;
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const mediaItems = manifest.files.filter(f => f.type === 'mp3' || f.type === 'mp4');
  console.log(`Starting parallel compression of ${mediaItems.length} files (MP3 + MP4)...`);

  let cursor = 0;
  let done = 0;
  let totalBytes = 0;

  async function worker() {
    while (cursor < mediaItems.length) {
      const idx = cursor++;
      const sz = await processItem(mediaItems[idx]);
      totalBytes += sz;
      done++;
      if (done % 50 === 0 || done === mediaItems.length) {
        console.log(`  Compressed ${done}/${mediaItems.length} files (${(totalBytes / (1024 * 1024)).toFixed(2)} MB so far)`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(JSON.stringify({
    totalMediaFiles: mediaItems.length,
    totalCompressedMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    stageDir: STAGE_DIR,
  }));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
