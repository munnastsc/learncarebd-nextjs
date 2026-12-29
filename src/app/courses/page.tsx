import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Crown, Layers, Sparkles, Star } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { prisma } from '../../lib/prisma';
import { getHomepageSettings } from '../../lib/homepageSettings';
import { resolveCourseImage } from '../../lib/homepageTypes';
import { PRODUCT_CATALOG, type ProductId } from '../../lib/productCatalog';

export const dynamic = 'force-dynamic';

const DIGITAL_PACK_ORDER: ProductId[] = [
    'american_pronunciation',
    'ipa_phonetics',
    'spoken',
    'grammar_pro',
    'phonics',
    'how_to_read',
    'oxford_3000',
    'ielts_spoken',
    'unlimited_chat',
];

function stripHtmlTags(html: string): string {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default async function CoursesPage() {
    const settings = await getHomepageSettings();
    const flagshipCourses = settings.coursesSection?.items || [];

    let customCourses: Awaited<ReturnType<typeof prisma.customPost.findMany>> = [];
    try {
        customCourses = await prisma.customPost.findMany({
            where: { type: { in: ['COURSE', 'SERVICE'] } },
            orderBy: { createdAt: 'desc' },
        });
    } catch {
        customCourses = [];
    }

    const digitalPacks = DIGITAL_PACK_ORDER.map((id) => PRODUCT_CATALOG[id]);

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
            <Navbar dark />

            {/* Pro Dark-Navy + Crimson Red Header */}
            <section className="bg-gradient-to-br from-slate-950 via-[#0f172a] to-[#230b14] text-white px-4 sm:px-6 py-10 sm:py-14 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="mx-auto max-w-7xl relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-red-200">
                            <Layers size={11} className="text-amber-300" />
                            LearnCare Academy · Courses &amp; Packs
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                            আমাদের সকল{' '}
                            <span className="bg-gradient-to-r from-red-400 via-amber-300 to-emerald-300 bg-clip-text text-transparent">
                                লাইভ কোর্স ও ডিজিটাল প্যাক
                            </span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            মেন্টরশিপ, লাইভ ব্যাচ অথবা ২৪/৭ সেলফ-পেসড অনলাইন সাবস্ক্রিপশন — আপনার লক্ষ্য অনুযায়ী সেরা প্রোগ্রামটি বেছে নিন।
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 shrink-0">
                        <Link
                            href="/dashboard/account"
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-black shadow-md transition"
                        >
                            <Crown size={14} /> আমার কেনা কোর্স
                        </Link>
                        <Link
                            href="/books"
                            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-xs font-black transition"
                        >
                            প্রিন্টেড বইসমূহ →
                        </Link>
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-3.5 sm:px-6 py-8 sm:py-12 flex-1 w-full space-y-12">
                {/* Highlighted Course Banners */}
                <section className="space-y-6">
                    <div className="grid lg:grid-cols-2 gap-4">
                        <Link
                            href="/courses/american-pronunciation-practice"
                            className="group rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-[#7f1d1d] text-white p-5 sm:p-6 shadow-lg border border-indigo-700/40 flex flex-col justify-between gap-4 hover:brightness-110 transition lg:col-span-2"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                                        🇺🇸 NEW 110-MODULE STUDIO · 374 PDF + 365 Audio + 71 Videos
                                    </span>
                                    <h2 className="text-lg sm:text-2xl font-black leading-snug">
                                        American Pronunciation Practice Mastery (AI Voice Shadowing)
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-200">
                                        TH, V/W, R/L, T-Flap, Schwa, Linking ও Reductions — নিয়মিত <span className="line-through text-slate-400">৳১,২০০</span> → এখন মাত্র <strong className="text-amber-300 text-sm">৳২৯৯ (Lifetime)</strong> · প্রথম ৩ মডিউল ফ্রি!
                                    </p>
                                </div>
                                <span className="self-start md:self-center shrink-0 inline-flex items-center gap-2 rounded-xl bg-white text-red-700 font-black px-5 py-3 text-xs shadow-md">
                                    ফ্রি ডেমো ও ভর্তি <ArrowRight size={14} />
                                </span>
                            </div>
                        </Link>

                        <Link
                            href="/courses/ipa-phonetics-master"
                            className="group rounded-3xl bg-gradient-to-r from-[#581018] via-[#88131B] to-[#0F3D3E] text-white p-5 sm:p-6 shadow-lg border border-red-700/40 flex flex-col justify-between gap-4 hover:brightness-110 transition"
                        >
                            <div className="space-y-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                                    🎙️ NEW MASTER COURSE · ৪৪ IPA + 3D Studio
                                </span>
                                <h2 className="text-lg sm:text-xl font-black leading-snug">
                                    IPA 44 Sounds &amp; British Phonetics Master (৭৮ পাতা + Audio)
                                </h2>
                                <p className="text-xs text-red-100">
                                    অনলাইন কোর্স মাত্র <strong className="text-amber-300 text-sm">৳১৯৯</strong> (নিয়মিত ৳৫৫০) · প্রিন্টেড বই নিলে অনলাইন ফ্রি!
                                </p>
                            </div>
                            <span className="self-start inline-flex items-center gap-2 rounded-xl bg-white text-red-700 font-black px-4 py-2.5 text-xs shadow-md">
                                ফ্রি ডেমো ও ভর্তি <ArrowRight size={14} />
                            </span>
                        </Link>

                        <Link
                            href="/courses/reading-pronunciation"
                            className="group rounded-3xl bg-gradient-to-r from-slate-950 via-[#2a0a14] to-red-950 text-white p-5 sm:p-6 shadow-lg border border-red-800/40 flex flex-col justify-between gap-4 hover:brightness-110 transition"
                        >
                            <div className="space-y-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[10px] font-black text-white uppercase tracking-wider">
                                    🔥 লাইভ ব্যাচ: ২১ জানুয়ারি ২০২৭ · ৫০% ছাড়
                                </span>
                                <h2 className="text-lg sm:text-xl font-black leading-snug">
                                    English Reading &amp; Pronunciation Live Course
                                </h2>
                                <p className="text-xs text-slate-200">
                                    নিয়মিত ফি <span className="line-through text-slate-400">৳৩,০০০</span> → এখন মাত্র{' '}
                                    <strong className="text-amber-300 text-sm">৳১,৫০০ টাকা</strong> — ভর্তি ও পেমেন্ট চালু আছে।
                                </p>
                            </div>
                            <span className="self-start inline-flex items-center gap-2 rounded-xl bg-white text-red-700 font-black px-4 py-2.5 text-xs shadow-md">
                                ভর্তি ও বিস্তারিত <ArrowRight size={14} />
                            </span>
                        </Link>
                    </div>

                    {/* Flagship Courses Grid */}
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900">
                                ১. মেন্টরশিপ ও স্পেশাল কোর্সসমূহ
                            </h2>
                            <span className="text-xs font-bold text-slate-500">
                                {flagshipCourses.length + customCourses.length}টি কোর্স
                            </span>
                        </div>

                        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {flagshipCourses.map((course, idx) => {
                                const imgSrc = resolveCourseImage(course.id, course.image);
                                return (
                                    <Link
                                        key={course.id || idx}
                                        href={course.url || `/courses/${course.id}`}
                                        className="group rounded-3xl border border-slate-200 hover:border-red-400 bg-white p-3.5 shadow-xs hover:shadow-lg transition flex flex-col justify-between gap-3"
                                    >
                                        <div className="space-y-3">
                                            <div className="relative h-36 sm:h-40 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80">
                                                {idx === 0 && (
                                                    <span className="absolute top-2 left-2 z-10 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black uppercase text-white shadow">
                                                        Best Value
                                                    </span>
                                                )}
                                                <img
                                                    src={imgSrc}
                                                    alt={course.title}
                                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-300"
                                                />
                                            </div>

                                            <div className="px-1 space-y-1.5">
                                                <div className="flex items-center gap-1">
                                                    {[...Array(course.rating || 5)].map((_, i) => (
                                                        <Star key={i} size={11} className="text-amber-500 fill-amber-400" />
                                                    ))}
                                                    <span className="text-[10px] font-bold text-slate-400 ml-1">5.0</span>
                                                </div>
                                                <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-red-700 leading-snug underline decoration-transparent group-hover:decoration-red-600 transition">
                                                    {course.title}
                                                </h3>
                                                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                                    {course.subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="px-1 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-xl sm:text-2xl font-black text-red-600">৳{course.price}</span>
                                                {course.originalPrice && (
                                                    <span className="line-through text-xs text-slate-400">৳{course.originalPrice}</span>
                                                )}
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 group-hover:bg-red-600 px-3.5 py-2 text-xs font-black text-white transition">
                                                বিস্তারিত ও ভর্তি <ArrowUpRight size={13} />
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}

                            {/* Admin Custom Courses (Cleanly Sanitized & Framed) */}
                            {customCourses.map((c) => {
                                const imgSrc = resolveCourseImage(c.id, c.imageUrl);
                                const excerpt = stripHtmlTags(c.content || '');
                                return (
                                    <Link
                                        key={c.id}
                                        href={`/courses/${c.id}`}
                                        className="group rounded-3xl border border-slate-200 hover:border-red-400 bg-white p-3.5 shadow-xs hover:shadow-lg transition flex flex-col justify-between gap-3"
                                    >
                                        <div className="space-y-3">
                                            <div className="relative h-36 sm:h-40 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80">
                                                {c.imageUrl && !c.imageUrl.includes('wp-content') ? (
                                                    <img
                                                        src={imgSrc}
                                                        alt={c.title}
                                                        className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-300"
                                                    />
                                                ) : (
                                                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950">
                                                        <Sparkles className="text-amber-300" size={28} />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="px-1 space-y-1.5">
                                                <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-red-700 leading-snug underline decoration-transparent group-hover:decoration-red-600 transition">
                                                    {c.title}
                                                </h3>
                                                {excerpt && (
                                                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                                        {excerpt}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="px-1 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <div>
                                                {c.price ? (
                                                    <span className="text-xl font-black text-red-600">৳{c.price}</span>
                                                ) : (
                                                    <span className="text-xs font-black text-emerald-700">বিস্তারিত দেখুন</span>
                                                )}
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 group-hover:bg-red-600 px-3.5 py-2 text-xs font-black text-white transition">
                                                ভর্তি ও বিস্তারিত <ArrowUpRight size={13} />
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Online Digital Course Packs & Subscriptions */}
                <section className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <span className="inline-block rounded-full bg-indigo-100 text-indigo-800 px-3 py-0.5 text-[10px] font-black uppercase">
                                ২৪/৭ অনলাইন পোর্টাল
                            </span>
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900 mt-1">
                                ২. সেলফ-পেসড ডিজিটাল কোর্স ও সাবস্ক্রিপশন প্যাক
                            </h2>
                        </div>
                        <Link
                            href="/dashboard/payment"
                            className="text-xs font-black text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                            সব প্যাকেজ ও পেমেন্ট <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {digitalPacks.map((pack) => (
                            <div
                                key={pack.id}
                                className="rounded-3xl border border-slate-200 hover:border-indigo-300 bg-white p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-4"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className={`rounded-full bg-gradient-to-r ${pack.gradient} px-2.5 py-0.5 text-[10px] font-black text-white`}>
                                            {pack.billingLabel}
                                        </span>
                                        <div className="flex items-baseline gap-1.5">
                                            <span className="text-xl font-black text-red-600">৳{pack.price}</span>
                                            {pack.originalPrice && (
                                                <span className="line-through text-xs text-slate-400">৳{pack.originalPrice}</span>
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                                        {pack.titleBn}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed">{pack.descriptionBn}</p>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                                    <Link
                                        href={pack.id === 'ipa_phonetics' ? '/courses/ipa-phonetics-master#buy' : `/dashboard/payment?plan=${pack.id}`}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white py-2.5 text-xs font-black transition"
                                    >
                                        আনলক করুন <ArrowRight size={13} />
                                    </Link>
                                    <Link
                                        href={pack.id === 'ipa_phonetics' ? '/courses/ipa-phonetics-master' : pack.href}
                                        className="rounded-xl border border-slate-200 bg-[#FAF9F6] hover:bg-slate-100 px-3 py-2.5 text-xs font-black text-slate-700 transition"
                                    >
                                        প্রিভিউ
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
