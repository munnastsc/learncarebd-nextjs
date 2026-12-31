import { NextResponse } from 'next/server';
import { generateAiJson, hasAnyAiKey } from '../../../lib/aiClient';
import { checkAndConsumeAiQuota } from '../../../lib/aiQuota';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const { text } = await request.json();
        if (!text?.trim()) return NextResponse.json({ error: 'No text.' }, { status: 400 });

        if (!hasAnyAiKey()) {
            return NextResponse.json({ error: 'API not configured.' }, { status: 500 });
        }

        const quota = await checkAndConsumeAiQuota();
        if (!quota.allowed) {
            return NextResponse.json({ error: quota.messageBn, quotaLimitReached: true }, { status: 429 });
        }

        const prompt = `You are an English grammar teacher for IELTS students. Analyze this text and return ONLY valid JSON.

Text: "${text}"

Return this exact JSON shape:
{
  "corrected": "the fully corrected version of the text",
  "errors": [
    {
      "original": "wrong phrase from text",
      "fix": "corrected version",
      "explanation": "বাংলায় ব্যাখ্যা — কেন ভুল এবং কীভাবে ঠিক করলে",
      "type": "grammar|spelling|punctuation|word_choice|article"
    }
  ],
  "overallFeedback": "বাংলায় সামগ্রিক মন্তব্য — ২-৩ বাক্য",
  "ieltsScore": number (0-9, estimate of the writing quality)
}

If no errors found, return errors as empty array and corrected same as input.`;

        try {
            const { data, source } = await generateAiJson<Record<string, unknown>>({
                prompt,
                temperature: 0.2,
                maxTokens: 1500,
            });
            return NextResponse.json({ ...data, source });
        } catch {
            return NextResponse.json({ error: 'Could not analyze. Try again.' }, { status: 500 });
        }
    } catch {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
}
