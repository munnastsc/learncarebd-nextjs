import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import path from 'path';
import { readFile } from 'fs/promises';
import { getAccountSummary } from '../../../lib/entitlements';
import { STUDENT_SESSION_COOKIE } from '../../../lib/authCookie';

export const dynamic = 'force-dynamic';

interface BookBlock {
    type: 'subheading' | 'paragraph' | 'table';
    text?: string;
    speak?: string;
    rows?: string[][];
}

interface BookChapter {
    number: number;
    title: string;
    titleBn: string;
    blocks: BookBlock[];
}

interface HowToReadPayload {
    id: string;
    title: string;
    subtitle: string;
    author: string;
    printedPrice: number;
    digitalPrice: number;
    freeChaptersLimit: number;
    totalPages: number;
    totalChapters: number;
    chapters: BookChapter[];
}

let cachedBook: HowToReadPayload | null = null;

async function loadBook(): Promise<HowToReadPayload> {
    if (cachedBook) return cachedBook;
    const filePath = path.join(process.cwd(), 'data', 'books', 'how-to-read-english.json');
    const raw = await readFile(filePath, 'utf-8');
    cachedBook = JSON.parse(raw) as HowToReadPayload;
    return cachedBook;
}

export async function GET(request: Request) {
    try {
        const cookieStore = await cookies();
        const email = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;

        let isUnlocked = false;
        if (email) {
            try {
                const summary = await getAccountSummary(email);
                isUnlocked = Boolean(
                    summary?.activeProductIds.includes('how_to_read') || summary?.user.isSubscribed
                );
            } catch {
                isUnlocked = false;
            }
        }

        const book = await loadBook();
        const { searchParams } = new URL(request.url);
        const chapterParam = searchParams.get('chapter');
        const reqCh = chapterParam !== null ? Number.parseInt(chapterParam, 10) : 1;

        const chaptersMeta = book.chapters.map((c) => ({
            number: c.number,
            title: c.title,
            titleBn: c.titleBn,
            isFree: c.number <= book.freeChaptersLimit,
            blockCount: c.blocks.length,
        }));

        const selectedChapter =
            book.chapters.find((c) => c.number === reqCh) ||
            book.chapters.find((c) => c.number === 1) ||
            book.chapters[0];

        const allowed = isUnlocked || (selectedChapter ? selectedChapter.number <= book.freeChaptersLimit : true);

        return NextResponse.json({
            id: book.id,
            title: book.title,
            subtitle: book.subtitle,
            author: book.author,
            printedPrice: book.printedPrice,
            digitalPrice: book.digitalPrice,
            freeChaptersLimit: book.freeChaptersLimit,
            totalPages: book.totalPages,
            totalChapters: book.totalChapters,
            isUnlocked,
            chaptersMeta,
            activeChapter: allowed ? selectedChapter : null,
            lockedChapterNumber: selectedChapter?.number || reqCh,
        });
    } catch {
        return NextResponse.json({ error: 'Failed to load book content.' }, { status: 500 });
    }
}
