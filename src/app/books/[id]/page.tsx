import { prisma } from '../../../lib/prisma';
import SpokenBookLanding from './SpokenBookLanding';
import { notFound } from 'next/navigation';
import GenericBookDetails from './GenericBookDetails';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';

export const dynamic = 'force-dynamic';

export default async function DynamicBookPage({ params }: { params: Promise<{ id: string }> }) {
    const param = (await params).id;
    const decodedId = decodeURIComponent(param);
    // For the original Spoken book page (hardcoded content with 3000 words or Bengali slug)
    if (decodedId === '3000-words' || decodedId === 'শিখতেই-হবে-৩০০০-শব্দ') {
        return (
            <>
                <Navbar />
                <SpokenBookLanding />
                <Footer />
            </>
        );
    }

    let book = null;
    try {
        book = await prisma.book.findUnique({
            where: { slug: param }
        });

        if (!book) {
            book = await prisma.book.findUnique({
                where: { id: param }
            });
        }
    } catch {
        book = null;
    }

    if (!book) {
        return notFound();
    }

    return (
        <>
            <Navbar />
            <GenericBookDetails book={book} />
            <Footer />
        </>
    );
}
