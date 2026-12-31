import { NextResponse } from 'next/server';
import { generateAiJson, hasAnyAiKey } from '../../../lib/aiClient';

interface GeneratedExercise {
    type: 'mcq' | 'gap' | 'translation';
    question: string;
    options: string[];
    answer: number; // Index of correct option (or correct order/index)
    correctText?: string; // For translation, the full correct English sentence
    explanation: string;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { ruleTitle, ruleConcept, ruleFormula, count = 5 } = body;

        if (!ruleTitle) {
            return NextResponse.json({ error: 'ruleTitle is required.' }, { status: 400 });
        }

        if (!hasAnyAiKey()) {
            return NextResponse.json({ error: 'AI API key is not configured.' }, { status: 500 });
        }

        const prompt = `You are a professional English language coach designing exercises based on the famous book 'English Grammar in Use' by Raymond Murphy.
Generate exactly ${count} highly engaging grammar practice exercises for English learners studying this rule:
Rule Name: "${ruleTitle}"
Concept/Meaning: "${ruleConcept}"
Formula: "${ruleFormula}"

Create a mixture of these three types of exercises:
1. "mcq" (Standard Multiple Choice Question)
2. "gap" (Fill in the gaps, e.g., "Sathi ___ to school daily." with blank option)
3. "translation" (Bengali sentence is given in "question", and the student must translate it to English. Provide the full correct English translation in "correctText" and list the individual words of the translation as separate strings in "options" so we can scramble them).

Return ONLY a JSON array of objects with this exact structure:
[
  {
    "type": "mcq",
    "question": "MCQ Question text here...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 1,
    "explanation": "Detailed explanation in Bengali showing why it is correct."
  },
  {
    "type": "gap",
    "question": "Sathi ___ (have/has) written an essay.",
    "options": ["have", "has", "is having", "having"],
    "answer": 1,
    "explanation": "Detailed explanation in Bengali..."
  },
  {
    "type": "translation",
    "question": "সাঁথি প্রতিদিন সকালে চা পান করে।",
    "correctText": "Sathi drinks tea every morning",
    "options": ["Sathi", "drinks", "tea", "every", "morning", "coffee", "night"],
    "answer": 0,
    "explanation": "Detailed step-by-step translation explanation in Bengali..."
  }
]

Make sure all questions are natural, helpful for IELTS prep, and have grammatically accurate correct answers and very clear Bengali explanations.`;

        const { data: parsed } = await generateAiJson<GeneratedExercise[]>({
            prompt,
            temperature: 0.3,
            maxTokens: 1500,
        });

        return NextResponse.json(parsed);

    } catch (err) {
        console.error('Failed to generate exercises:', err);
        return NextResponse.json({ error: 'Failed to generate exercises' }, { status: 500 });
    }
}
