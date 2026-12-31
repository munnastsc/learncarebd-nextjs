import Link from 'next/link';
import { getDynamicPageContent } from '../lib/dynamicPages';

export default async function Footer() {
    const data = await getDynamicPageContent('FOOTER_SETTINGS');

    const columns = data?.columns || [
        {
            title: 'শেখার ধাপসমূহ (Learning Tracks)',
            links: [
                { label: 'ধাপ ১: Starter ৩-প্যাকেজ (Phonics, IPA, Reading)', url: '/starter' },
                { label: 'ধাপ ২: Spoken English Hub', url: '/dashboard/spoken-english' },
                { label: 'ধাপ ৩: ৪৮টি মাস্টার Labs', url: '/dashboard/spoken-english/academy-labs' },
                { label: 'বই পড়া ও Chunking (ফ্রি: Rich Dad Poor Dad)', url: '/book-reading' },
                { label: 'ধাপ ৪: IELTS Band 7.5+ Workspace', url: '/dashboard' },
                { label: '৩০-দিনের Study Roadmap', url: '/study-plan' },
            ]
        },
        {
            title: 'গুরুত্বপূর্ণ Link (Resources)',
            links: [
                { label: 'Our Services (সব কোর্স, বই ও অ্যাপ এক পাতায়)', url: '/services' },
                { label: 'ফ্রি Level Test', url: '/level-test' },
                { label: '১০০ নম্বরের Live Exam', url: '/dashboard/spoken-english/online-test' },
                { label: 'সকল প্রিমিয়াম Course', url: '/courses' },
                { label: 'বই সম্ভার (Store)', url: '/books' },
                { label: '৩০০০ শব্দ Audio App', url: '/3000-words' },
            ]
        },
        {
            title: 'Support ও অ্যাকাউন্ট',
            links: [
                { label: 'Student Login', url: '/login' },
                { label: 'আমাদের সম্পর্কে (About)', url: '/about' },
                { label: 'Return & Refund Policy', url: '/return-refund-policy' },
                { label: 'ব্লগ ও Guide', url: '/blog' },
                { label: 'WhatsApp Support: 01714740430', url: 'https://wa.me/8801714740430' },
            ]
        }
    ];

    return (
        <footer className="bg-slate-900 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 mb-10 sm:mb-14 border-b border-slate-800 pb-10 sm:pb-14">
                    <div className="lg:col-span-1 space-y-5">
                        <div className="flex items-center gap-3">
                            <div className="bg-white px-3 py-2 rounded-2xl shadow-md">
                                <img
                                    src="/images/learncare-logo.png"
                                    alt="LearnCare Academy"
                                    className="h-12 w-auto object-contain"
                                />
                            </div>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
                            বাংলাদেশের শিক্ষার্থীদের জন্য শূন্য থেকে ইংরেজি Reading, ব্রিটিশ উচ্চারণ (IPA), সাবলীল স্পোকেন English এবং IELTS Band 7.5+ প্রস্তুতির সম্পূর্ণ এআই প্ল্যাটফর্ম।
                        </p>
                    </div>

                    {columns.map((col: any, idx: number) => (
                        <div key={idx}>
                            <h4 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">{col.title}</h4>
                            <ul className="space-y-2.5 text-slate-400 text-sm">
                                {col.links.map((link: any, lIdx: number) => {
                                    const safeUrl = link.url === '/#courses' ? '/#premium-courses' : link.url;
                                    const isExternal = safeUrl.startsWith('http');
                                    return (
                                        <li key={lIdx}>
                                            {isExternal ? (
                                                <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition">
                                                    {link.label}
                                                </a>
                                            ) : (
                                                <Link href={safeUrl} className="hover:text-emerald-400 transition">
                                                    {link.label}
                                                </Link>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Official EPS Payment Gateway Accepted Methods Banner */}
                <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5">
                    <div className="flex flex-col items-center gap-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
                            Verified &amp; Secured Online Payment Partner — EPS (Easy Payment System)
                        </p>
                        <img
                            src="/images/eps/footer-desktop-dark.png"
                            alt="Pay securely with EPS - Visa, Mastercard, bKash, Nagad, Rocket & Bank Transfer"
                            className="hidden md:block w-full max-w-4xl h-auto rounded-xl object-contain"
                            loading="lazy"
                        />
                        <img
                            src="/images/eps/footer-mobile-dark.png"
                            alt="Pay securely with EPS - Visa, Mastercard, bKash, Nagad, Rocket & Bank Transfer"
                            className="block md:hidden w-full max-w-md h-auto rounded-xl object-contain"
                            loading="lazy"
                        />
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                    <p>© {new Date().getFullYear()} LearnCare Academy. All rights reserved.</p>
                    <div className="flex flex-wrap gap-4 justify-center">
                        <Link href="/terms" className="hover:text-slate-300">Terms</Link>
                        <Link href="/privacy" className="hover:text-slate-300">Privacy &amp; Data Security</Link>
                        <Link href="/return-refund-policy" className="hover:text-slate-300">Return &amp; Refund Policy</Link>
                        <Link href="/about" className="hover:text-slate-300">About Us</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
