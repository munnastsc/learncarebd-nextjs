import { NextResponse } from 'next/server';
import { generateAiJson } from '../../../lib/aiClient';

export async function POST(request: Request) {
    try {
        const { word } = await request.json();
        if (!word || typeof word !== 'string') return NextResponse.json({ bangla: '—', partOfSpeech: '' });

        const prompt = `Give the Bangla (Bengali) meaning of the English word or phrase: "${word}"
Return ONLY valid JSON, no markdown: {"bangla": "বাংলা অর্থ", "partOfSpeech": "noun/verb/adjective/adverb/preposition/conjunction/phrase"}
bangla: one short word or phrase in Bangla script. No explanation.`;

        const { data: parsed } = await generateAiJson<{ bangla?: string; partOfSpeech?: string }>({
            prompt,
            temperature: 0,
            maxTokens: 80,
        });
        return NextResponse.json({
            bangla: String(parsed?.bangla || '—'),
            partOfSpeech: String(parsed?.partOfSpeech || ''),
        });
    } catch {
        return NextResponse.json({ bangla: '—', partOfSpeech: '' });
    }
}
