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

    if (decodedId === 'phonics-4-books') {
        const phonicsComboBook = {
            id: '',
            slug: 'phonics-4-books',
            digitalProductId: 'phonics',
            title: 'LearnCare 4-Book Illustrated Phonics Combo (Hardcopy + Free Digital Pack)',
            price: 1700,
            originalPrice: 1910,
            imageUrl: '/phonics-assets/illustrations/cover_l1.png',
            description:
                '<p>শিশু ও বিগিনারদের জন্য শূন্য থেকে ইংরেজি রিডিং, ৪২টি ব্রিটিশ ধ্বনি, Blending, Elkonin Spelling Boxes ও Visual Vocabulary-র পূর্ণাঙ্গ ৪টি রঙিন ছাপানো বই। <strong>প্রিন্টেড বই অর্ডার করলেই সাথে ৳১৯৯ মূল্যের সম্পূর্ণ Phonics ডিজিটাল প্যাক + ১,৩৫০+ Audio আপনার অ্যাকাউন্টে সম্পূর্ণ ফ্রি আনলক হবে!</strong></p>',
            features: [
                '৪টি পূর্ণাঙ্গ প্রিন্টেড রঙিন বই (মোট ২৭০ পৃষ্ঠা: Level 1 থেকে Level 4)',
                '🎁 সাথে ফ্রি: ২৭০ পৃষ্ঠার Interactive Digital Pack + ১,৩৫০+ British MP3 Audio',
                'অর্ডার কনফার্ম হলেই আপনার অ্যাকাউন্টে ডিজিটাল প্যাক অটো আনলক হবে',
                'কুরিয়ারে সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা',
            ],
        };
        return (
            <>
                <Navbar />
                <GenericBookDetails book={phonicsComboBook} />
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
