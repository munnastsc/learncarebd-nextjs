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

    if (decodedId === 'how-to-read-english') {
        const howToReadBook = {
            id: '',
            slug: 'how-to-read-english',
            digitalProductId: 'how_to_read',
            digitalPreviewHref: '/dashboard/books/how-to-read-english',
            title: 'How to Read English (Reading & Pronunciation) — The Ultimate Master Guide',
            price: 450,
            originalPrice: 600,
            imageUrl: '/images/how-to-read-cover.jpg',
            description:
                '<p>যেকোনো বয়স ও স্তরের শিক্ষার্থীদের জন্য বাংলায় ইংরেজি রিডিং এবং নেটিভ (British & American) উচ্চারণ শেখার ১২৫ পৃষ্ঠা ও ২৪ অধ্যায়ের পূর্ণাঙ্গ গাইড। <strong>বিনিময় মূল্য মাত্র ৳৪৫০ টাকা — প্রিন্টেড বই অর্ডার করলেই প্রতিটি শব্দ ও বাক্যের UK/US অডিওসহ সম্পূর্ণ ডিজিটাল প্যাক আপনার অ্যাকাউন্টে ফ্রি আনলক হবে!</strong></p>',
            features: [
                '২৪টি পরিপূর্ণ অধ্যায় (১২৫ পৃষ্ঠা): Sounds, Blending, Silent E, Bossy R, Schwa ও 44 IPA',
                'US vs UK Pronunciation, Clear L vs Dark L, Top 50 Mispronounced Words ও Homophones',
                'Connected Speech, Chunking, Intonation এবং ২০০টি Master Sentences + Master Words',
                '🎁 সাথে ফ্রি: Interactive Digital Pack (যেকোনো শব্দ ও বাক্যে ক্লিক করে UK/US Audio শুনুন!)',
                'কুরিয়ারে সারা বাংলাদেশে ক্যাশ অন ডেলিভারি ও অর্ডার কনফার্মেই অ্যাকাউন্টে অটো আনলক',
            ],
        };
        return (
            <>
                <Navbar />
                <GenericBookDetails book={howToReadBook} />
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
