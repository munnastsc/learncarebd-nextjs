import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Word audio is served in development only from the supplied Oxford Audio folder.
const SAFE_WORD = /^[a-z]{1,40}$/;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const folder = process.env.NODE_ENV === 'development' ? process.env.OXFORD_AUDIO_DIR : undefined;
  if (!folder || !SAFE_WORD.test(id)) return NextResponse.json({ error: 'Recording not available.' }, { status: 404 });
  try {
    const file = await readFile(path.join(folder, `${id}.mp3`));
    return new Response(new Uint8Array(file), {
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(file.length), 'Cache-Control': 'public, max-age=86400' },
    });
  } catch {
    return NextResponse.json({ error: 'Recording not available.' }, { status: 404 });
  }
}
