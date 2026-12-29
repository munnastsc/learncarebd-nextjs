import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import AmericanPronunciationLandingClient from './AmericanPronunciationLandingClient';

export const metadata = {
    title: 'American Pronunciation Practice Mastery (110 Modules) — LearnCare Academy',
    description:
        '১১০টি আমেরিকান উচ্চারণ মডিউল, ৩৭৪টি ইন্টারঅ্যাক্টিভ লেসন, ৩৬৫ অডিও, ৭১ মাউথ-পজিশন ভিডিও এবং AI ভয়েস শ্যাডোয়িং প্র্যাকটিস — মাত্র ৳২৯৯ Lifetime!',
};

export default function AmericanPronunciationCourseLandingPage() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
            <Navbar dark />
            <AmericanPronunciationLandingClient />
            <Footer />
        </div>
    );
}
