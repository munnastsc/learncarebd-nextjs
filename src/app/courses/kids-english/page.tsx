import type { Metadata } from 'next';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import KidsEnglishClient from './KidsEnglishClient';

export const metadata: Metadata = {
    title: 'Kids English Course (৳৫,০০০) — Phonics, Reading & Spoken | LearnCare Academy',
    description:
        '৫–১৩ বছর বয়সী শিশুদের জন্য Phonics ৪-বই, রিডিং, স্পোকেন ইংলিশ ও Basic Grammar সম্পূর্ণ কোর্স — মাত্র ৳৫,০০০।',
};

export default function KidsEnglishCoursePage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
            <Navbar />
            <KidsEnglishClient />
            <Footer />
        </div>
    );
}
