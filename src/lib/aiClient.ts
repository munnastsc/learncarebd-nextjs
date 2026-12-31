import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

export interface UnifiedChatMessage {
    role: 'user' | 'assistant' | 'model';
    content?: string;
    parts?: Array<{ text: string }>;
}

export interface AiGenerateParams {
    systemPrompt?: string;
    prompt?: string;
    messages?: UnifiedChatMessage[];
    image?: { data: string; mimeType?: string } | null;
    audio?: { data: string; mimeType?: string } | null;
    temperature?: number;
    maxTokens?: number;
    timeoutMs?: number;
    arenaModel?: string;
}

export interface AiTextResult {
    text: string;
    source: string;
}

const ARENA_BASE_URL = (process.env.ARENA_API_BASE_URL || 'https://api.arena.ai/v1').replace(/\/$/, '');
// Default to DeepSeek Flash on Arena (~$0.00016/call vs $0.01+ on random frontier routing)
const DEFAULT_ARENA_MODEL = process.env.ARENA_AI_MODEL || 'deepseek-v4p1-flash-1214';
const DEEPSEEK_BASE_URL = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/$/, '');
const GROQ_BASE_URL = (process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, '');

export function hasAnyAiKey(): boolean {
    return Boolean(
        process.env.ARENA_API_KEY?.trim() ||
            process.env.DEEPSEEK_API_KEY?.trim() ||
            process.env.GROQ_API_KEY?.trim() ||
            process.env.GEMINI_API_KEY?.trim() ||
            (process.env.OPENAI_API_KEY?.trim() &&
                process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here')
    );
}

function normalizeMessages(
    messages: UnifiedChatMessage[] | undefined,
    prompt?: string
): Array<{ role: 'user' | 'assistant'; text: string }> {
    const out: Array<{ role: 'user' | 'assistant'; text: string }> = [];
    for (const m of messages || []) {
        const text =
            typeof m.content === 'string'
                ? m.content.trim()
                : Array.isArray(m.parts)
                  ? m.parts.map((p) => p?.text || '').join('\n').trim()
                  : '';
        if (!text) continue;
        out.push({
            role: m.role === 'user' ? 'user' : 'assistant',
            text,
        });
    }
    if (prompt?.trim()) {
        out.push({ role: 'user', text: prompt.trim() });
    }
    return out;
}

function stripJsonFences(raw: string): string {
    return raw
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
}

export function extractJsonFromText<T>(raw: string): T | null {
    const cleaned = stripJsonFences(raw);
    try {
        return JSON.parse(cleaned) as T;
    } catch {
        const objStart = cleaned.indexOf('{');
        const arrStart = cleaned.indexOf('[');
        const start =
            objStart !== -1 && (arrStart === -1 || objStart < arrStart)
                ? objStart
                : arrStart;
        if (start === -1) return null;
        const endChar = start === objStart ? '}' : ']';
        const end = cleaned.lastIndexOf(endChar);
        if (end <= start) return null;
        try {
            return JSON.parse(cleaned.slice(start, end + 1)) as T;
        } catch {
            return null;
        }
    }
}

async function callOpenAiCompatible(params: {
    apiKey: string;
    baseURL?: string;
    model: string;
    systemPrompt?: string;
    messages: Array<{ role: 'user' | 'assistant'; text: string }>;
    image?: { data: string; mimeType?: string } | null;
    audio?: { data: string; mimeType?: string } | null;
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    sourceLabel: string;
}): Promise<AiTextResult> {
    const client = new OpenAI({
        apiKey: params.apiKey,
        ...(params.baseURL ? { baseURL: params.baseURL } : {}),
        timeout: params.timeoutMs,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const apiMessages: any[] = [];
    if (params.systemPrompt) {
        apiMessages.push({ role: 'system', content: params.systemPrompt });
    }

    const lastIdx = params.messages.length - 1;
    params.messages.forEach((msg, idx) => {
        const isLastUser = idx === lastIdx && msg.role === 'user';
        if (isLastUser && (params.image || params.audio)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const parts: any[] = [];
            if (params.image) {
                const rawImg = params.image.data.replace(/^data:[^;]+;base64,/, '');
                const mime = params.image.mimeType || 'image/jpeg';
                parts.push({
                    type: 'image_url',
                    image_url: { url: `data:${mime};base64,${rawImg}` },
                });
            }
            if (params.audio) {
                const rawAudio = params.audio.data.replace(/^data:[^;]+;base64,/, '');
                const mime = (params.audio.mimeType || 'audio/webm').toLowerCase();
                const format = mime.includes('mp3') || mime.includes('mpeg')
                    ? 'mp3'
                    : mime.includes('wav')
                      ? 'wav'
                      : mime.includes('ogg')
                        ? 'ogg'
                        : 'webm';
                parts.push({
                    type: 'input_audio',
                    input_audio: { data: rawAudio, format },
                });
            }
            parts.push({ type: 'text', text: msg.text });
            apiMessages.push({ role: 'user', content: parts });
        } else {
            apiMessages.push({ role: msg.role, content: msg.text });
        }
    });

    const completion = await client.chat.completions.create({
        model: params.model,
        messages: apiMessages,
        temperature: params.temperature,
        max_tokens: params.maxTokens,
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) {
        throw new Error(`Empty response from ${params.sourceLabel}`);
    }
    return {
        text,
        source: `${params.sourceLabel}:${completion.model || params.model}`,
    };
}

async function callGeminiFallback(params: {
    apiKey: string;
    systemPrompt?: string;
    messages: Array<{ role: 'user' | 'assistant'; text: string }>;
    image?: { data: string; mimeType?: string } | null;
    audio?: { data: string; mimeType?: string } | null;
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
}): Promise<AiTextResult> {
    const MODELS = ['gemini-2.0-flash', 'gemini-2.5-flash'];
    let lastError: unknown = null;

    const historyTurns = params.messages.slice(0, -1);
    const lastTurn = params.messages[params.messages.length - 1];
    const cleanHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const h of historyTurns) {
        const gRole = h.role === 'user' ? 'user' : 'model';
        if (cleanHistory.length === 0 && gRole !== 'user') continue;
        if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === gRole) continue;
        cleanHistory.push({ role: gRole, parts: [{ text: h.text }] });
    }
    if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
        cleanHistory.pop();
    }

    for (const modelName of MODELS) {
        try {
            const genAI = new GoogleGenerativeAI(params.apiKey);
            const model = genAI.getGenerativeModel({
                model: modelName,
                ...(params.systemPrompt ? { systemInstruction: params.systemPrompt } : {}),
            });
            const chat = model.startChat({
                history: cleanHistory,
                generationConfig: {
                    temperature: params.temperature,
                    maxOutputTokens: params.maxTokens,
                },
            });

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const parts: any[] = [];
            if (params.image) {
                parts.push({
                    inlineData: {
                        mimeType: params.image.mimeType || 'image/jpeg',
                        data: params.image.data.replace(/^data:[^;]+;base64,/, ''),
                    },
                });
            }
            if (params.audio) {
                parts.push({
                    inlineData: {
                        mimeType: params.audio.mimeType || 'audio/webm',
                        data: params.audio.data.replace(/^data:[^;]+;base64,/, ''),
                    },
                });
            }
            parts.push({ text: lastTurn?.text || '' });

            const timeoutPromise = new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('TIMEOUT')), params.timeoutMs)
            );
            const res = await Promise.race([chat.sendMessage(parts), timeoutPromise]);
            const text = (res as Awaited<ReturnType<typeof chat.sendMessage>>).response.text().trim();
            if (text) return { text, source: modelName };
        } catch (err) {
            lastError = err;
        }
    }

    throw lastError instanceof Error ? lastError : new Error('Gemini request failed');
}

/**
 * Generates text across Arena AI -> DeepSeek -> Groq -> Gemini -> OpenAI in cost-optimized order.
 */
export async function generateAiText(params: AiGenerateParams): Promise<AiTextResult> {
    const messages = normalizeMessages(params.messages, params.prompt);
    if (messages.length === 0) {
        throw new Error('No prompt or messages provided');
    }

    const temperature = params.temperature ?? 0.4;
    const maxTokens = params.maxTokens ?? 1000;
    const timeoutMs = params.timeoutMs ?? 25000;
    const hasMedia = Boolean(params.image || params.audio);
    const errors: string[] = [];

    // 1. Arena AI (low-cost DeepSeek Flash for text; Gemini Flash/Neon for media)
    const arenaKey = process.env.ARENA_API_KEY?.trim();
    if (arenaKey) {
        const candidateModel =
            params.arenaModel || (hasMedia ? 'gemini-3.8-flash' : DEFAULT_ARENA_MODEL);
        try {
            return await callOpenAiCompatible({
                apiKey: arenaKey,
                baseURL: ARENA_BASE_URL,
                model: candidateModel,
                systemPrompt: params.systemPrompt,
                messages,
                image: params.image,
                audio: params.audio,
                temperature,
                maxTokens,
                timeoutMs,
                sourceLabel: 'arena',
            });
        } catch (err) {
            errors.push(`arena(${candidateModel}): ${err instanceof Error ? err.message : String(err)}`);
            if (!params.audio && candidateModel !== 'arena-auto') {
                try {
                    return await callOpenAiCompatible({
                        apiKey: arenaKey,
                        baseURL: ARENA_BASE_URL,
                        model: 'arena-auto',
                        systemPrompt: params.systemPrompt,
                        messages,
                        image: params.image,
                        temperature,
                        maxTokens,
                        timeoutMs,
                        sourceLabel: 'arena',
                    });
                } catch (err2) {
                    errors.push(`arena(auto): ${err2 instanceof Error ? err2.message : String(err2)}`);
                }
            }
        }
    }

    // 2. DeepSeek Direct API (commercial ultra-low-cost primary after Arena expires)
    const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (deepseekKey && !hasMedia) {
        try {
            return await callOpenAiCompatible({
                apiKey: deepseekKey,
                baseURL: DEEPSEEK_BASE_URL,
                model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
                systemPrompt: params.systemPrompt,
                messages,
                temperature,
                maxTokens,
                timeoutMs,
                sourceLabel: 'deepseek',
            });
        } catch (err) {
            errors.push(`deepseek: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    // 3. Groq Cloud (fast OpenAI-compatible text inference)
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (groqKey && !hasMedia) {
        try {
            return await callOpenAiCompatible({
                apiKey: groqKey,
                baseURL: GROQ_BASE_URL,
                model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
                systemPrompt: params.systemPrompt,
                messages,
                temperature,
                maxTokens,
                timeoutMs,
                sourceLabel: 'groq',
            });
        } catch (err) {
            errors.push(`groq: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    // 4. Gemini API (handles images/audio natively + text fallback)
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
        try {
            return await callGeminiFallback({
                apiKey: geminiKey,
                systemPrompt: params.systemPrompt,
                messages,
                image: params.image,
                audio: params.audio,
                temperature,
                maxTokens,
                timeoutMs,
            });
        } catch (err) {
            errors.push(`gemini: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    // 5. OpenAI fallback
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    if (openaiKey && openaiKey !== 'sk-your-openai-api-key-here' && !params.audio) {
        try {
            return await callOpenAiCompatible({
                apiKey: openaiKey,
                model: 'gpt-4o-mini',
                systemPrompt: params.systemPrompt,
                messages,
                image: params.image,
                temperature,
                maxTokens,
                timeoutMs,
                sourceLabel: 'openai',
            });
        } catch (err) {
            errors.push(`openai: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    throw new Error(errors.join(' | ') || 'No AI API key configured');
}

/**
 * Generates structured JSON output via Arena / DeepSeek / Groq / Gemini with fence stripping.
 */
export async function generateAiJson<T>(params: AiGenerateParams): Promise<{ data: T; source: string }> {
    const res = await generateAiText(params);
    const parsed = extractJsonFromText<T>(res.text);
    if (!parsed) {
        throw new Error(`Invalid JSON from ${res.source}`);
    }
    return { data: parsed, source: res.source };
}
