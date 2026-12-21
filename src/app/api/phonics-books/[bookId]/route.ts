import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import path from 'path';
import { readFile } from 'fs/promises';
import { prisma } from '../../../../lib/prisma';
import {
    PHONICS_FREE_PAGES_LIMIT,
    isValidPhonicsBookId,
} from '../../../../lib/phonicsBooksMeta';

export const dynamic = 'force-dynamic';

interface StoredPhonicsPage {
    pageNumber: number;
    title: string;
    className: string;
    html: string;
}

interface StoredPhonicsBook {
    id: string;
    label: string;
    totalPages: number;
    pages: StoredPhonicsPage[];
}

const BOOK_CACHE = new Map<string, StoredPhonicsBook>();

async function loadPhonicsBook(bookId: string): Promise<StoredPhonicsBook> {
    const cached = BOOK_CACHE.get(bookId);
    if (cached) return cached;
    const filePath = path.join(process.cwd(), 'data', 'phonics-books', `${bookId}.json`);
    const raw = await readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as StoredPhonicsBook;
    BOOK_CACHE.set(bookId, parsed);
    return parsed;
}

export async function GET(
    request: Request,
    context: { params: Promise<{ bookId: string }> }
) {
    try {
        const { bookId } = await context.params;
        if (!isValidPhonicsBookId(bookId)) {
            return NextResponse.json({ error: 'Invalid phonics book ID.' }, { status: 404 });
        }

        const cookieStore = await cookies();
        const email = cookieStore.get('student_session')?.value;

        let isUnlocked = false;
        if (email) {
            try {
                const user = await prisma.user.findUnique({
                    where: { email: email.trim().toLowerCase() },
                    select: { isSubscribed: true, subscriptionEnd: true },
                });
                if (user?.isSubscribed) {
                    const validUntil = user.subscriptionEnd ? new Date(user.subscriptionEnd) : null;
                    isUnlocked = !validUntil || new Date() <= validUntil;
                }
            } catch {
                isUnlocked = false;
            }
        }

        const book = await loadPhonicsBook(bookId);

        const { searchParams } = new URL(request.url);
        const pageParam = searchParams.get('page');
        const includeMeta = searchParams.get('meta') !== '0';

        const pageTitles = includeMeta
            ? book.pages.map((p) => ({
                  pageNumber: p.pageNumber,
                  title: p.title,
                  isFree: p.pageNumber <= PHONICS_FREE_PAGES_LIMIT,
              }))
            : undefined;

        if (pageParam !== null) {
            const reqPage = Number.parseInt(pageParam, 10);
            const safePage = Number.isFinite(reqPage) && reqPage >= 1 && reqPage <= book.totalPages ? reqPage : 1;
            const allowed = isUnlocked || safePage <= PHONICS_FREE_PAGES_LIMIT;
            const targetPage = allowed ? book.pages.find((p) => p.pageNumber === safePage) : null;

            return NextResponse.json({
                id: book.id,
                label: book.label,
                totalPages: book.totalPages,
                freePagesLimit: PHONICS_FREE_PAGES_LIMIT,
                isUnlocked,
                ...(pageTitles ? { pageTitles } : {}),
                pages: targetPage ? [targetPage] : [],
            });
        }

        const visiblePages = isUnlocked
            ? book.pages
            : book.pages.slice(0, PHONICS_FREE_PAGES_LIMIT);

        return NextResponse.json({
            id: book.id,
            label: book.label,
            totalPages: book.totalPages,
            freePagesLimit: PHONICS_FREE_PAGES_LIMIT,
            isUnlocked,
            ...(pageTitles ? { pageTitles } : {}),
            pages: visiblePages,
        });
    } catch {
        return NextResponse.json({ error: 'Failed to load phonics book.' }, { status: 500 });
    }
}
