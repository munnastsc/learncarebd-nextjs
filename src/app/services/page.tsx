import type { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ServicesShowcaseClient from '../../components/ServicesShowcaseClient';
import { getHomepageSettings } from '../../lib/homepageSettings';
import { resolveCourseImage } from '../../lib/homepageTypes';
import { prisma } from '../../lib/prisma';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Our Services — সকল কোর্স, বই, ল্যাব ও AI অ্যাপ | LearnCare Academy',
    description:
        'LearnCare Academy-র সব সার্ভিস এক পাতায়: Phonics, IPA 44 Sounds, How to Read English, American Pronunciation, Spoken Hub, Grammar, Oxford 3000 App, Printed Books এবং IELTS AI Workspace।',
};

export default async function OurServicesPage() {
    const settings = await getHomepageSettings();
    const dynamicCourses = (settings.coursesSection?.items || []).map((c) => ({
        id: c.id,
        title: c.title,
        price: c.price,
        originalPrice: c.originalPrice || null,
        image: resolveCourseImage(c.id, c.image),
        url: c.url || '/courses',
    }));

    let dynamicBooks: Array<{
        id: string;
        title: string;
        slug: string;
        price: number;
        originalPrice: number | null;
        imageUrl: string | null;
        features: string[];
    }> = [];

    try {
        dynamicBooks = await prisma.book.findMany({
            select: {
                id: true,
                title: true,
                slug: true,
                price: true,
                originalPrice: true,
                imageUrl: true,
                features: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    } catch {
        dynamicBooks = [];
    }

    return (
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
            <Navbar dark />
            <ServicesShowcaseClient
                dynamicCourses={dynamicCourses}
                dynamicBooks={dynamicBooks}
            />
            <Footer />
        </div>
    );
}
