import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const CSV_URL =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vSV6cs8uPi3qHVNcOVWMK8VtFB6DkWMD8vduvrXzv9MndBTw60ekitqFn_yvBE9VRnnWyLihUWOKxG9/pub?output=csv';

let cachedCsv: { text: string; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour in-memory server cache

export async function GET() {
    const now = Date.now();
    if (cachedCsv && now - cachedCsv.fetchedAt < CACHE_TTL_MS) {
        return new Response(cachedCsv.text, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
            },
        });
    }

    try {
        const res = await fetch(CSV_URL, {
            signal: AbortSignal.timeout(12000),
            next: { revalidate: 3600 },
        });
        if (!res.ok) {
            if (cachedCsv) {
                return new Response(cachedCsv.text, {
                    status: 200,
                    headers: {
                        'Content-Type': 'text/csv; charset=utf-8',
                        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400',
                    },
                });
            }
            return NextResponse.json({ error: 'Failed to load dictionary dataset.' }, { status: 502 });
        }

        const text = await res.text();
        if (text.length > 1000) {
            cachedCsv = { text, fetchedAt: now };
        }

        return new Response(text, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
            },
        });
    } catch {
        if (cachedCsv) {
            return new Response(cachedCsv.text, {
                status: 200,
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Cache-Control': 'public, s-maxage=600',
                },
            });
        }
        return NextResponse.json({ error: 'Dictionary request timed out.' }, { status: 504 });
    }
}
