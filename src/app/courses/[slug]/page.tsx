'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
    CheckCircle2,
    Phone,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import {
    CourseItem,
    DEFAULT_HOMEPAGE_SETTINGS,
    resolveCourseImage,
} from '../../../lib/homepageTypes';
import Navbar from '../../../components/Navbar';

type PaymentMethod = 'eps' | 'later';

function CourseEnrollmentForm({
    courseTitle,
    courseSlug,
    feeNumber,
    regularFeeNumber,
}: {
    courseTitle: string;
    courseSlug: string;
    feeNumber: number;
    regularFeeNumber: number;
}) {
    const [studentName, setStudentName] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [email, setEmail] = useState('');
    const [profession, setProfession] = useState('Student (শিক্ষার্থী)');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('eps');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [admissionCode, setAdmissionCode] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!studentName.trim() || !whatsapp.trim() || !email.trim()) {
            setError('নাম, WhatsApp নম্বর ও ইমেইল পূরণ করুন।');
            return;
        }

        setSubmitting(true);
        try {
            if (paymentMethod === 'eps') {
                const res = await fetch('/api/payment/eps/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        kind: 'course_admission',
                        plan: courseSlug || 'course_admission',
                        amount: feeNumber,
                        customerName: studentName.trim(),
                        customerEmail: email.trim(),
                        customerPhone: whatsapp.trim(),
                        profession,
                        productName: courseTitle,
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data.redirectUrl) {
                    setError(data.error || 'EPS পেমেন্ট গেটওয়ে চালু করা যায়নি।');
                    return;
                }
                window.location.href = data.redirectUrl;
                return;
            }

            const res = await fetch('/api/course-admissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentName: studentName.trim(),
                    whatsapp: whatsapp.trim(),
                    email: email.trim(),
                    profession,
                    courseTitle,
                    courseSlug,
                    regularFee: regularFeeNumber,
                    fee: feeNumber,
                    paymentMethod: 'later',
                    txId: 'Pending Payment',
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'ভর্তি অনুরোধ জমা দেওয়া যায়নি।');
            } else {
                setAdmissionCode(data.admission?.admissionCode || 'CONFIRMED');
            }
        } catch {
            setError('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    if (admissionCode) {
        return (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                <CheckCircle2 size={46} className="text-emerald-600 mx-auto" />
                <h3 className="text-lg font-black text-slate-900">ভর্তি অনুরোধ সফল হয়েছে!</h3>
                <p className="text-xs text-slate-700">
                    Admission Code: <strong>{admissionCode}</strong> — আপনার অ্যাকাউন্ট তৈরি ও লগইন হয়েছে।
                </p>
                <Link
                    href="/dashboard/account"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-black"
                >
                    আমার অ্যাকাউন্ট দেখুন →
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                    📝 সরাসরি অনলাইন ভর্তি ও সিট বুকিং ফর্ম
                </h3>
                <span className="rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-[10px] font-black">
                    অ্যাকাউন্ট অটো তৈরি হবে
                </span>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700">
                    {error}
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">শিক্ষার্থীর নাম *</label>
                    <input
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="পুরো নাম লিখুন"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp নম্বর *</label>
                    <input
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল *</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@gmail.com"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">পেশা *</label>
                    <select
                        value={profession}
                        onChange={(e) => setProfession(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                    >
                        <option>Student (শিক্ষার্থী)</option>
                        <option>Job Holder (চাকরিজীবী)</option>
                        <option>IELTS / Study Abroad Candidate</option>
                        <option>Business (ব্যবসায়ী)</option>
                        <option>Teacher / Freelancer</option>
                    </select>
                </div>
            </div>

            <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">পেমেন্ট মাধ্যম নির্বাচন করুন:</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => setPaymentMethod('eps')}
                        className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                            paymentMethod === 'eps'
                                ? 'border-emerald-600 bg-emerald-50'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-300'
                        }`}
                    >
                        <div>
                            <p className="text-xs font-black text-emerald-800">⚡ Pay Online (EPS)</p>
                            <p className="text-[10px] font-bold text-slate-600">Card · bKash · Nagad · Bank</p>
                        </div>
                        <img
                            src="/images/eps/checkout-pay-with-eps.png"
                            alt="Pay with EPS"
                            className="h-6 w-auto rounded object-contain shrink-0"
                        />
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaymentMethod('later')}
                        className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                            paymentMethod === 'later'
                                ? 'border-red-600 bg-red-600 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-red-300'
                        }`}
                    >
                        <p className="text-xs font-black">পরে পেমেন্ট (সিট বুক)</p>
                        <p className={`text-[10px] font-semibold ${paymentMethod === 'later' ? 'text-red-100' : 'text-slate-500'}`}>
                            আগে আবেদন, পরে পেমেন্ট
                        </p>
                    </button>
                </div>
            </div>

            <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-red-600 hover:bg-red-700 text-white py-3 text-sm font-black transition cursor-pointer disabled:opacity-60"
            >
                {submitting
                    ? 'জমা হচ্ছে...'
                    : paymentMethod === 'eps'
                      ? `⚡ EPS দিয়ে ৳${feeNumber.toLocaleString()} অনলাইন পেমেন্ট করুন →`
                      : '✅ সিট বুক ও ভর্তি আবেদন জমা দিন →'}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>যেকোনো প্রশ্নে WhatsApp: 01714740430</span>
            </div>
        </form>
    );
}

export default function CourseDetailsPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [courseData, setCourseData] = useState<CourseItem | null>(null);
    const [dynamicPost, setDynamicPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCourse = async () => {
            try {
                const settingsRes = await fetch('/api/homepage-settings');
                if (settingsRes.ok) {
                    const settings = await settingsRes.json();
                    const items: CourseItem[] = settings?.coursesSection?.items || DEFAULT_HOMEPAGE_SETTINGS.coursesSection.items;
                    const found = items.find(
                        (c) =>
                            c.id === slug ||
                            c.url === `/courses/${slug}` ||
                            c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') === slug
                    );
                    if (found) {
                        setCourseData(found);
                        setLoading(false);
                        return;
                    }
                }

                const postsRes = await fetch('/api/custom-posts');
                if (postsRes.ok) {
                    const posts = await postsRes.json();
                    const found = posts.find(
                        (p: any) =>
                            p.id === slug ||
                            p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') === slug
                    );
                    if (found) {
                        setDynamicPost(found);
                    }
                }
            } catch (e) {
                console.error('Failed to load course details:', e);
            } finally {
                setLoading(false);
            }
        };

        loadCourse();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
                <span className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-red-600 animate-spin" />
            </div>
        );
    }

    if (courseData && courseData.htmlContent && courseData.htmlContent.trim() !== '') {
        return (
            <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col justify-between">
                <Navbar />
                <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
                    <div
                        className="custom-html-wrapper"
                        dangerouslySetInnerHTML={{ __html: courseData.htmlContent }}
                    />
                </main>
                <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
                    © 2026 LearnCare Academy. All rights reserved.
                </footer>
            </div>
        );
    }

    if (slug === 'one-on-one-english-mentorship') {
        const priceNum = Number(String(courseData?.price || '50000').replace(/[^0-9]/g, '')) || 50000;
        return (
            <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
                <Navbar />
                <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm grid lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-red-700">
                                <Sparkles size={11} /> Limited Slots · ১-অন-১ মেন্টরশিপ
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-black text-slate-950 leading-tight">
                                One-on-One English &amp; IELTS Band 8.0+ Mentorship
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                সম্পূর্ণ ব্যক্তিগত কেয়ার ও ডেডিকেটেড ১-অন-১ লাইভ সেশনের মাধ্যমে Speaking, Reading, Writing ও ক্যারিয়ার ইংলিশের জড়তা দূর করার স্পেশাল প্রোগ্রাম।
                            </p>
                            <div className="grid sm:grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> সপ্তাহে ৪ দিন সরাসরি Zoom/Meet</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> প্রতিদিন Speaking &amp; Writing রিভিউ</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> কাস্টমাইজড স্টাডি রোডম্যাপ</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> সব ডিজিটাল পোর্টাল ফ্রি অ্যাক্সেস</div>
                            </div>
                            <div className="pt-2 flex flex-wrap items-center gap-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">Course Fee</p>
                                    <p className="text-3xl font-black text-red-600">৳{courseData?.price || '50,000'} BDT</p>
                                </div>
                                <a
                                    href="https://wa.me/8801714740430?text=I%20want%20to%20enroll%20in%20One-on-One%20English%20Mentorship"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-xs font-black text-white transition"
                                >
                                    <Phone size={14} /> WhatsApp-এ কথা বলুন
                                </a>
                            </div>
                        </div>
                        <div className="lg:col-span-5">
                            <img
                                src={resolveCourseImage('mentorship', courseData?.image)}
                                alt="One-on-One Mentorship"
                                className="w-full rounded-2xl border border-slate-200 shadow-md object-cover"
                            />
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm">
                        <CourseEnrollmentForm
                            courseTitle="One-on-One English Mentorship"
                            courseSlug="one-on-one-english-mentorship"
                            feeNumber={priceNum}
                            regularFeeNumber={priceNum}
                        />
                    </div>
                </div>
            </div>
        );
    }

    if (slug === 'mastering-spoken-english-pronunciation-challenge-90-day-bootcamp') {
        const priceNum = Number(String(courseData?.price || '10000').replace(/[^0-9]/g, '')) || 10000;
        const regNum = Number(String(courseData?.originalPrice || '15000').replace(/[^0-9]/g, '')) || 15000;
        return (
            <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
                <Navbar />
                <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm grid lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-red-700">
                                <Sparkles size={11} /> ৯০ দিনের ইন্টেনসিভ চ্যালেঞ্জ
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-black text-slate-950 leading-tight">
                                Mastering Spoken English &amp; British Pronunciation (90-Day Bootcamp)
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                ৯০ দিনের নিয়মিত গাইডেড চ্যালেঞ্জে সঠিক ব্রিটিশ উচ্চারণ (৪৪ IPA), ৯/১২ Tense SVO, স্মার্ট স্পোকেন ও ভয় ছাড়া কথা বলার বুটক্যাম্প।
                            </p>
                            <div className="grid sm:grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> ৪৪টি British IPA ও Connected Speech</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> ৯০ দিনের ডেইলি Speaking টাস্ক</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> লাইভ ফিডব্যাক ও মক ইন্টারভিউ</div>
                                <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> Spoken Academy + Grammar পোর্টাল ফ্রি</div>
                            </div>
                            <div className="pt-2 flex flex-wrap items-center gap-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">Course Fee</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-red-600">৳{courseData?.price || '10,000'} BDT</span>
                                        {courseData?.originalPrice && (
                                            <span className="text-sm line-through text-slate-400">৳{courseData.originalPrice}</span>
                                        )}
                                    </div>
                                </div>
                                <a
                                    href="https://wa.me/8801714740430?text=I%20want%20to%20enroll%20in%2090-Day%20Bootcamp"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-xs font-black text-white transition"
                                >
                                    <Phone size={14} /> WhatsApp-এ ভর্তি
                                </a>
                            </div>
                        </div>
                        <div className="lg:col-span-5">
                            <img
                                src={resolveCourseImage('bootcamp', courseData?.image)}
                                alt="90-Day Bootcamp"
                                className="w-full rounded-2xl border border-slate-200 shadow-md object-cover"
                            />
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm">
                        <CourseEnrollmentForm
                            courseTitle="Premium Spoken English & Pronunciation Challenge (90-Day Bootcamp)"
                            courseSlug="mastering-spoken-english-pronunciation-challenge-90-day-bootcamp"
                            feeNumber={priceNum}
                            regularFeeNumber={regNum}
                        />
                    </div>
                </div>
            </div>
        );
    }

    const course = courseData || dynamicPost;
    if (course) {
        const feeNum = Number(String(course.price || '1500').replace(/[^0-9]/g, '')) || 1500;
        return (
            <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
                <Navbar />
                <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                        {(course.image || course.imageUrl) && (
                            <img
                                src={resolveCourseImage(course.id, course.image || course.imageUrl)}
                                alt={course.title}
                                className="w-full h-52 object-cover rounded-2xl border border-slate-100"
                            />
                        )}
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-950">{course.title}</h1>
                        <p className="text-sm text-slate-600">{course.subtitle || (course.content || '').replace(/<[^>]+>/g, ' ').trim()}</p>
                        {course.price && (
                            <p className="text-2xl font-black text-red-600">৳{course.price} BDT</p>
                        )}
                        <CourseEnrollmentForm
                            courseTitle={course.title}
                            courseSlug={slug}
                            feeNumber={feeNum}
                            regularFeeNumber={feeNum}
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col justify-center items-center px-4">
            <h1 className="text-xl font-bold mb-2">Course not found</h1>
            <p className="text-xs text-slate-500 mb-6">এই Course-টি খুঁজে পাওয়া যায়নি।</p>
            <Link href="/courses" className="rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition">
                সকল কোর্স দেখুন
            </Link>
        </div>
    );
}
