/**
 * Optimize (~1.64GB -> ~850MB) and upload all 810 American Pronunciation files
 * (365 MP3s, 71 MP4 mouth-position videos, 374 PDFs) to Cloudflare R2.
 *
 * Usage:
 *   1. Optimize locally first (resumable, puts fast-streaming files in E:\Pronunciation\r2-optimized):
 *        node scripts/upload-american-pronunciation-r2.mjs --optimize-only
 *
 *   2. Upload optimized files to Cloudflare R2 (requires R2 env vars):
 *        set R2_ACCOUNT_ID=...
 *        set R2_ACCESS_KEY_ID=...
 *        set R2_SECRET_ACCESS_KEY=...
 *        set R2_BUCKET_NAME=learncare-media
 *        node scripts/upload-american-pronunciation-r2.mjs
 */
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';

const execFileAsync = promisify(execFile);

const MANIFEST_PATH = path.join(process.cwd(), 'scripts', 'american-pronunciation-manifest.json');
const STAGE_ROOT = process.env.R2_STAGE_DIR || 'E:/Pronunciation/r2-optimized';
const FFMPEG_BIN =
  process.env.FFMPEG_PATH ||
  'C:/Users/Faisa/AppData/Local/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe';

const OPTIMIZE_ONLY = process.argv.includes('--optimize-only');
const SKIP_OPTIMIZE = process.argv.includes('--skip-optimize');

async function ensureOptimizedFile(item) {
  const destPath = path.join(STAGE_ROOT, item.r2Key);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 500) {
    return destPath;
  }

  if (item.type === 'pdf') {
    fs.copyFileSync(item.localPath, destPath);
    return destPath;
  }

  if (!fs.existsSync(FFMPEG_BIN)) {
    fs.copyFileSync(item.localPath, destPath);
    return destPath;
  }

  const tmpDest = `${destPath}.tmp`;
  try {
    if (item.type === 'mp3') {
      await execFileAsync(FFMPEG_BIN, [
        '-y',
        '-i', item.localPath,
        '-ac', '1',
        '-ar', '44100',
        '-b:a', '64k',
        '-map_metadata', '-1',
        tmpDest,
      ]);
    } else if (item.type === 'mp4') {
      await execFileAsync(FFMPEG_BIN, [
        '-y',
        '-i', item.localPath,
        '-vf', 'scale=w=1280:h=720:force_original_aspect_ratio=decrease:force_divisible_by=2',
        '-c:v', 'libx264',
        '-preset', 'fast',
        '-crf', '26',
        '-c:a', 'aac',
        '-b:a', '96k',
        '-movflags', '+faststart',
        tmpDest,
      ]);
    }
    fs.renameSync(tmpDest, destPath);
    return destPath;
  } catch (err) {
    if (fs.existsSync(tmpDest)) fs.unlinkSync(tmpDest);
    console.warn(`FFmpeg fallback copy for ${item.r2Key}:`, err.message);
    fs.copyFileSync(item.localPath, destPath);
    return destPath;
  }
}

function getContentType(type) {
  if (type === 'mp3') return 'audio/mpeg';
  if (type === 'mp4') return 'video/mp4';
  if (type === 'pdf') return 'application/pdf';
  return 'application/octet-stream';
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('Manifest not found. Run: node scripts/build-american-pronunciation-data.mjs');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const items = manifest.files || [];
  console.log(`Loaded ${items.length} media files from manifest.`);

  let origBytes = 0;
  let optBytes = 0;
  const staged = [];

  if (!SKIP_OPTIMIZE) {
    console.log(`Optimizing into ${STAGE_ROOT}...`);
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      origBytes += item.sizeBytes || 0;
      const outFile = await ensureOptimizedFile(item);
      optBytes += fs.statSync(outFile).size;
      staged.push({ ...item, filePath: outFile });
      if ((i + 1) % 40 === 0 || i === items.length - 1) {
        console.log(`  Processed ${i + 1}/${items.length} (${(origBytes / 1e6).toFixed(1)} MB -> ${(optBytes / 1e6).toFixed(1)} MB)`);
      }
    }
  } else {
    for (const item of items) {
      const outFile = path.join(STAGE_ROOT, item.r2Key);
      staged.push({ ...item, filePath: fs.existsSync(outFile) ? outFile : item.localPath });
    }
  }

  if (OPTIMIZE_ONLY) {
    console.log('Optimization complete (--optimize-only). Ready to upload to Cloudflare R2.');
    return;
  }

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    console.error('\nMissing Cloudflare R2 credentials in environment:');
    console.error('  R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME');
    console.error('Tip: Or run with --optimize-only first, then upload E:\\Pronunciation\\r2-optimized to R2.');
    process.exit(1);
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  let cursor = 0;
  let uploaded = 0;
  let skipped = 0;
  const CONCURRENCY = 6;

  async function worker() {
    while (cursor < staged.length) {
      const idx = cursor++;
      const item = staged[idx];
      try {
        await client.send(new HeadObjectCommand({ Bucket: bucket, Key: item.r2Key }));
        skipped++;
      } catch {
        const body = fs.readFileSync(item.filePath);
        await client.send(new PutObjectCommand({
          Bucket: bucket,
          Key: item.r2Key,
          Body: body,
          ContentType: getContentType(item.type),
          CacheControl: 'public, max-age=31536000, immutable',
        }));
        uploaded++;
      }
      if ((uploaded + skipped) % 40 === 0 || uploaded + skipped === staged.length) {
        console.log(`  R2 Progress: ${uploaded + skipped}/${staged.length} (uploaded: ${uploaded}, already in R2: ${skipped})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(`\nDone! Uploaded ${uploaded} new files, skipped ${skipped} existing files.`);
  console.log('Set NEXT_PUBLIC_AMERICAN_PRONUNCIATION_CDN_URL in Vercel to your public R2 bucket URL (e.g. https://pub-xxxx.r2.dev).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
