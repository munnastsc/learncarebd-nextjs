import Link from 'next/link';
import { getDynamicPageContent } from '../lib/dynamicPages';

export default async function Footer() {
    const data = await getDynamicPageContent('FOOTER_SETTINGS');

    const columns = data?.columns || [
        {
            title: 'শেখার ধাপসমূহ (Learning Tracks)',
            links: [
                { label: 'ধাপ ১: শূন্য থেকে রিডিং ও IPA (Starter)', url: '/learn/foundations/sounds' },
                { label: 'ধাপ ২: Spoken English Hub', url: '/dashboard/spoken-english' },
                { label: 'ধাপ ৩: ৪৮টি মাস্টার ল্যাবস', url: '/dashboard/spoken-english/academy-labs' },
                { label: 'ধাপ ৪: IELTS Band 7.5+ Workspace', url: '/dashboard' },
                { label: '৩০-দিনের Study Roadmap', url: '/study-plan' },
            ]
        },
        {
            title: 'গুরুত্বপূর্ণ লিংক (Resources)',
            links: [
                { label: 'ফ্রি লেভেল টেস্ট', url: '/level-test' },
                { label: '১০০ নম্বরের লাইভ এক্সাম', url: '/dashboard/spoken-english/online-test' },
                { label: 'সকল প্রিমিয়াম কোর্স', url: '/courses' },
                { label: 'বই সম্ভার (Store)', url: '/books' },
                { label: '৩০০০ শব্দ অডিও অ্যাপ', url: '/3000-words' },
            ]
        },
        {
            title: 'সাপোর্ট ও অ্যাকাউন্ট',
            links: [
                { label: 'স্টুডেন্ট লগইন', url: '/login' },
                { label: 'আমাদের সম্পর্কে (About)', url: '/about' },
                { label: 'ব্লগ ও গাইড', url: '/blog' },
                { label: 'WhatsApp সাপোর্ট: 01714740430', url: 'https://wa.me/8801714740430' },
            ]
        }
    ];

    return (
        <footer className="bg-slate-900 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-14 border-b border-slate-800 pb-14">
                    <div className="lg:col-span-1 space-y-5">
                        <div className="flex items-center gap-3">
                            <div className="bg-white px-2.5 py-1.5 rounded-xl shadow-md">
                                <img
                                    src="https://learncarebd.com/wp-content/uploads/2025/12/Learncare-academy-1-scaled.png"
                                    alt="LearnCare Academy"
                                    className="h-8 w-auto object-contain"
                                />
                            </div>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
                            বাংলাদেশের শিক্ষার্থীদের জন্য শূন্য থেকে ইংরেজি রিডিং, ব্রিটিশ উচ্চারণ (IPA), সাবলীল স্পোকেন ইংলিশ এবং IELTS Band 7.5+ প্রস্তুতির সম্পূর্ণ এআই প্ল্যাটফর্ম।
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

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                    <p>© {new Date().getFullYear()} LearnCare Academy. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link href="/terms" className="hover:text-slate-300">Terms</Link>
                        <Link href="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
                        <Link href="/about" className="hover:text-slate-300">About Us</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
