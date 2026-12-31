import './globals.css';
import type { Metadata } from 'next';
import ChatWidget from '../components/ChatWidget';
import WhatsAppFloating from '../components/WhatsAppFloating';
import MobileBottomNav from '../components/MobileBottomNav';

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://learncarebd.com'),
    title: {
        default: 'LearnCare Academy - স্পোকেন English ও IELTS এআই লার্নিং প্ল্যাটফর্ম',
        template: '%s | LearnCare Academy',
    },
    description: 'ব্রিটিশ উচ্চারণ (IPA), New Headway Dictation, Cambridge 9-20 Test এবং AI Speaking-Writing মূল্যায়নে সাবলীল ইংরেজি শিখুন ঘরে বসেই।',
    keywords: [
        'IELTS preparation bangladesh',
        'spoken english course bd',
        'british pronunciation course',
        'learncare academy',
        'cambridge ielts mock test',
        'ai english tutor bangladesh',
    ],
    authors: [{ name: 'LearnCare Academy' }],
    openGraph: {
        title: 'LearnCare Academy - স্পোকেন English ও IELTS এআই লার্নিং প্ল্যাটফর্ম',
        description: 'সহজ পদ্ধতিতে স্পোকেন English ও IELTS Band 7.5+ প্রস্তুতি। রিয়েল-টাইম এআই Speaking ও Writing ইভ্যালুয়েশন।',
        url: 'https://learncarebd.com',
        siteName: 'LearnCare Academy',
        images: [
            {
                url: '/images/learncare-logo.jpg',
                width: 913,
                height: 862,
                alt: 'LearnCare Academy',
            },
        ],
        locale: 'bn_BD',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'LearnCare Academy - IELTS & Spoken English AI Platform',
        description: 'সহজ পদ্ধতিতে স্পোকেন English ও IELTS Band 7.5+ প্রস্তুতি।',
        images: ['/images/learncare-logo.jpg'],
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="bn" suppressHydrationWarning className="font-bangla">
            <body suppressHydrationWarning className="antialiased bg-[#FAF9F6] text-slate-900 font-bangla selection:bg-red-600 selection:text-white pb-16 md:pb-0">
                {children}
                <MobileBottomNav />
                <ChatWidget />
                <WhatsAppFloating />
            </body>
        </html>
    );
}
