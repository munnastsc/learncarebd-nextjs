import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
    ArrowRight,
    BookOpen,
    ExternalLink,
    Headphones,
    Languages,
    Moon,
    Sparkles,
    Volume2,
} from 'lucide-react';

export const metadata = {
    title: 'Book Reading Studio (Free) — LearnCare Academy',
    description:
        'বাক্যে ক্লিক করলেই বাংলা ভাব, ছোট ছোট Chunking, Vocabulary, Tense ও আসল অডিওসহ Rich Dad Poor Dad এবং ইংরেজি বই পড়া শিখুন।',
};

export default function BookReadingStudioPage() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
            <Navbar dark />

            {/* Top Free Launch Banner */}
            <div className="bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700 text-white px-4 py-2 text-center text-xs sm:text-sm font-black">
                🎁 নতুন সেকশন: Interactive Book Reading Studio এখন সবার জন্য সম্পূর্ণ ফ্রি! ক্লিক করেই পড়া ও শোনা শুরু করুন।
            </div>

            {/* Crimson-Warm Editorial Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#2a1506] to-[#581018] text-white px-4 sm:px-6 py-10 sm:py-16 border-b border-amber-800/40">
                <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-red-600/20 rounded-full blur-3xl" />

                <div className="mx-auto max-w-6xl relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-3.5 py-1 text-[11px] font-black text-emerald-200 uppercase">
                            <Sparkles size={13} className="text-amber-300" />
                            <span>FREE DIGITAL PACK · BOOK READING ACADEMY</span>
                        </div>

                        <h1 className="text-2xl sm:text-5xl font-black leading-[1.16]">
                            বিশ্বসেরা বই পড়ে{' '}
                            <span className="bg-gradient-to-r from-amber-300 via-orange-300 to-emerald-300 bg-clip-text text-transparent">
                                ইংরেজি Reading ও IELTS দক্ষতা গড়ুন
                            </span>
                        </h1>

                        <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                            বই পড়তে গিয়ে কঠিন বাক্যে আটকে যাওয়ার দিন শেষ! প্রতিটি বাক্যে ট্যাপ করলেই পাবেন সহজ বাংলা ভাব, রঙিন Chunking (থেমে থেমে পড়া), Core Vocabulary, Tense বিশ্লেষণ ও Slow/Normal অডিও।
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href="/book-reading/rich-dad-poor-dad"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-6 py-3.5 text-xs sm:text-sm font-black shadow-lg shadow-red-950/40 transition"
                            >
                                📖 এখনই Rich Dad Poor Dad পড়ুন (ফ্রি) <ArrowRight size={15} />
                            </Link>
                            <a
                                href="/book-reading/rich-dad-poor-dad/index.html?v=20261228b"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-3.5 text-xs sm:text-sm font-black transition"
                            >
                                <ExternalLink size={15} /> পূর্ণ স্ক্রিন রিডার
                            </a>
                        </div>
                    </div>

                    {/* Feature Highlights Card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-amber-400/35 bg-white/10 backdrop-blur-sm p-5 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-emerald-500 text-white px-3 py-0.5 text-[11px] font-black uppercase">
                                    🆓 ১০০% ফ্রি অ্যাক্সেস
                                </span>
                                <span className="text-xs font-bold text-amber-200">Full Interactive Book</span>
                            </div>

                            <h2 className="text-xl sm:text-2xl font-black text-white">
                                Rich Dad Poor Dad — Interactive Reader
                            </h2>

                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                                {[
                                    { val: '৪,৬০৯টি', lbl: 'ইন্টারঅ্যাক্টিভ বাক্য' },
                                    { val: '১,৪০১+', lbl: 'স্টুডিও MP3 অডিও ক্লিপ' },
                                    { val: '৫ ধাপ', lbl: 'প্রতি বাক্যের ব্যাখ্যা' },
                                    { val: 'Paper / Night', lbl: 'চোখ-আরামদায়ক থিম' },
                                ].map((s) => (
                                    <div key={s.lbl} className="rounded-xl border border-white/15 bg-black/25 p-3">
                                        <p className="text-base sm:text-lg font-black text-amber-300 leading-none">{s.val}</p>
                                        <p className="text-[11px] font-semibold text-slate-200 mt-1">{s.lbl}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Showcase & Features */}
            <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex-1 w-full space-y-10">
                {/* Book Card */}
                <section className="rounded-3xl border-2 border-red-200 bg-white p-6 sm:p-8 shadow-md grid lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#23102E] via-[#4A1259] to-[#88131B] text-white p-6 text-center space-y-3 shadow-lg border border-amber-400/30">
                        <span className="inline-block rounded-full bg-amber-400 text-slate-950 px-3 py-0.5 text-[10px] font-black uppercase">
                            BESTSELLER · ROBERT KIYOSAKI
                        </span>
                        <BookOpen size={44} className="mx-auto text-amber-300" />
                        <h3 className="text-2xl font-black leading-tight">
                            RICH DAD
                            <br />
                            POOR DAD
                        </h3>
                        <p className="text-xs text-amber-100 font-semibold">
                            Interactive Bilingual + Phonetic Chunking Reader
                        </p>
                        <div className="pt-2">
                            <span className="inline-block rounded-full bg-emerald-500 text-white px-4 py-1 text-xs font-black">
                                এখন সম্পূর্ণ ফ্রি (৳০)
                            </span>
                        </div>
                    </div>

                    <div className="lg:col-span-8 space-y-5">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                বই পড়ার সাথে সাথে ইংরেজি বোঝার ৫টি ম্যাজিক টুল
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                যেকোনো পৃষ্ঠার যেকোনো বাক্যে ক্লিক করলে ডানপাশে (মোবাইলে নিচের ড্রয়ারে) সবকিছু সাথে সাথে খুলে যাবে:
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            {[
                                {
                                    icon: Languages,
                                    title: '১. সহজ বাংলা ভাব ও বোঝার কৌশল',
                                    desc: 'পুরো বাক্য কীভাবে ধাপে ধাপে অনুবাদ ছাড়াই বুঝতে হয় তার গাইড ও বাংলা অডিও।',
                                },
                                {
                                    icon: Volume2,
                                    title: '২. রঙিন Chunking ও অংশ-ভিত্তিক Audio',
                                    desc: 'বাক্যকে ছোট ছোট অংশে (/ চিহ্নে) ভেঙে প্রতিটি পিল-এ ট্যাপ করে উচ্চারণ শোনা।',
                                },
                                {
                                    icon: Headphones,
                                    title: '৩. Slow (0.7x), Normal (1.0x) ও Read Full Page',
                                    desc: '১,৪০১+ আসল MP3 অডিও ও অটো-রিড মোডে পুরো পাতা একটানা শোনার সুবিধা।',
                                },
                                {
                                    icon: Moon,
                                    title: '৪. Vocabulary, Tense, Intonation ও Night Mode',
                                    desc: 'মূল শব্দার্থ, গ্রামার সিগন্যাল, কণ্ঠস্বরের সুর ও চ্যাপ্টার জাম্প কন্ট্রোল।',
                                },
                            ].map((feat) => {
                                const Icon = feat.icon;
                                return (
                                    <div key={feat.title} className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                                            <Icon size={18} />
                                        </div>
                                        <div>
                                            <h4 className="text-xs sm:text-sm font-black text-slate-900">{feat.title}</h4>
                                            <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">{feat.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href="/book-reading/rich-dad-poor-dad"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 text-white px-6 py-3.5 text-xs sm:text-sm font-black shadow-sm transition"
                            >
                                ▶ এখনই বই পড়া শুরু করুন (ফ্রি) <ArrowRight size={15} />
                            </Link>
                            <a
                                href="/book-reading/rich-dad-poor-dad/index.html?v=20261228b"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-5 py-3.5 text-xs sm:text-sm font-black transition"
                            >
                                <ExternalLink size={15} /> নতুন ট্যাবে ফুল রিডার
                            </a>
                        </div>
                    </div>
                </section>

                {/* Related Reading Courses Strip */}
                <section className="grid sm:grid-cols-2 gap-4">
                    <Link
                        href="/books/how-to-read-english"
                        className="rounded-2xl border border-slate-200 hover:border-red-400 bg-white p-5 flex items-center justify-between gap-4 transition shadow-2xs"
                    >
                        <div>
                            <span className="text-[10px] font-black text-red-600 uppercase">রিডিং ফাউন্ডেশন বই</span>
                            <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                                How to Read English (২৪ অধ্যায় + UK/US Audio)
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">বর্ণের ধ্বনি থেকে ইংরেজি রিডিংয়ের সম্পূর্ণ প্রিন্টেড ও ডিজিটাল বই</p>
                        </div>
                        <ArrowRight size={18} className="text-red-600 shrink-0" />
                    </Link>
                    <Link
                        href="/courses/ipa-phonetics-master"
                        className="rounded-2xl border border-slate-200 hover:border-red-400 bg-white p-5 flex items-center justify-between gap-4 transition shadow-2xs"
                    >
                        <div>
                            <span className="text-[10px] font-black text-teal-700 uppercase">শুদ্ধ উচ্চারণ মাস্টার কোর্স</span>
                            <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                                IPA 44 Sounds &amp; British Phonetics Master
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">ডিকশনারির যেকোনো শব্দের IPA পড়ে ব্রিটিশ উচ্চারণে পড়া শিখুন</p>
                        </div>
                        <ArrowRight size={18} className="text-teal-700 shrink-0" />
                    </Link>
                </section>
            </main>

            <Footer />
        </div>
    );
}
