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

export async function GET(
    _request: Request,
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

        const filePath = path.join(process.cwd(), 'data', 'phonics-books', `${bookId}.json`);
        const raw = await readFile(filePath, 'utf-8');
        const book = JSON.parse(raw) as StoredPhonicsBook;

        const pageTitles = book.pages.map((p) => ({
            pageNumber: p.pageNumber,
            title: p.title,
            isFree: p.pageNumber <= PHONICS_FREE_PAGES_LIMIT,
        }));

        const visiblePages = isUnlocked
            ? book.pages
            : book.pages.slice(0, PHONICS_FREE_PAGES_LIMIT);

        return NextResponse.json({
            id: book.id,
            label: book.label,
            totalPages: book.totalPages,
            freePagesLimit: PHONICS_FREE_PAGES_LIMIT,
            isUnlocked,
            pageTitles,
            pages: visiblePages,
        });
    } catch {
        return NextResponse.json({ error: 'Failed to load phonics book.' }, { status: 500 });
    }
}
