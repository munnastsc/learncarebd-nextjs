import { NextResponse } from 'next/server';
import { generateAiText, hasAnyAiKey } from '../../../../lib/aiClient';
import { checkAndConsumeAiQuota } from '../../../../lib/aiQuota';

export const runtime = 'nodejs';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const audioFile = formData.get('audio');

        if (!hasAnyAiKey()) {
            return NextResponse.json({ error: 'AI API key is not configured.' }, { status: 500 });
        }

        const quota = await checkAndConsumeAiQuota();
        if (!quota.allowed) {
            return NextResponse.json({ error: quota.messageBn, quotaLimitReached: true }, { status: 429 });
        }

        if (!audioFile || !(audioFile instanceof File)) {
            return NextResponse.json({ error: 'No audio file provided.' }, { status: 400 });
        }

        const audioBytes = await audioFile.arrayBuffer();
        const base64Audio = Buffer.from(audioBytes).toString('base64');
        const mimeType = (audioFile.type || 'audio/webm') as string;

        const res = await generateAiText({
            prompt: 'Transcribe exactly what is spoken in this audio in English. Return only the transcription text, nothing else. If there is no speech, return an empty string.',
            audio: { data: base64Audio, mimeType },
            temperature: 0,
            maxTokens: 600,
        });

        return NextResponse.json({ transcript: res.text.trim(), source: res.source });
    } catch (e: unknown) {
        const msg = String(e instanceof Error ? e.message : e || '').toLowerCase();
        if (msg.includes('429') || msg.includes('quota') || msg.includes('limit')) {
            return NextResponse.json(
                {
                    error: 'এআই ট্রান্সক্রিপশন কোটা সাময়িকভাবে শেষ হয়ে গেছে। অনুগ্রহ করে নিচে নিজে টাইপ করুন অথবা একটু পর আবার চেষ্টা করুন।',
                },
                { status: 429 }
            );
        }
        return NextResponse.json(
            { error: e instanceof Error ? e.message : 'Transcription failed.' },
            { status: 500 }
        );
    }
}
