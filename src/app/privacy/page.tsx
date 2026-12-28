import { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Privacy Policy & Data Security — LearnCare Academy',
    description:
        'Official Privacy Policy and Data Security standards of LearnCare Academy (learncarebd.com), covering encryption, payment security, voice AI data, and user rights.',
};

export default function PrivacyPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
            <Navbar />
            <main className="flex-1">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-16 font-sans space-y-6">
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-3">
                        <span className="inline-block text-[11px] font-black text-red-700 uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-200">
                            Privacy Policy &amp; Data Security
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-black text-slate-950 leading-tight">
                            Privacy Policy &amp; Data Security (গোপনীয়তা ও ডেটা নিরাপত্তা নীতিমালা)
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                            Effective Date: October 2026 | Last Updated: December 2026 | LearnCare Academy (
                            <a href="https://learncarebd.com" className="text-red-600 underline">
                                https://learncarebd.com
                            </a>
                            )
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed pt-1">
                            LearnCare Academy is committed to protecting the privacy, personal information, and payment security of all learners, parents, and customers using our website and mobile learning apps. This policy explains what data we collect, how we secure it, and your rights.
                        </p>
                    </div>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            1. Information We Collect (আমরা কী কী তথ্য সংগ্রহ করি)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                            <li>
                                <b>Account &amp; Profile Details:</b> Name, email address, phone/WhatsApp number, and hashed/protected account credentials used for student login and course access.
                            </li>
                            <li>
                                <b>Payment &amp; Order Information:</b> Transaction IDs (TrxID), selected course/subscription plan, and courier delivery address/phone number for printed books. We <b>never</b> store mobile wallet PINs, OTPs, or raw debit/credit card numbers on our servers.
                            </li>
                            <li>
                                <b>Voice &amp; Microphone Audio (Optional):</b> Audio recorded during Speaking Practice or Pronunciation tests is processed solely upon explicit user microphone permission for real-time AI feedback and phonetic evaluation.
                            </li>
                            <li>
                                <b>Learning Analytics:</b> Lesson progress, quiz scores, bookmarks, and exam results stored to personalize your dashboard.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            2. Data Security &amp; Encryption Standards (ডেটা নিরাপত্তা ব্যবস্থা)
                        </h2>
                        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl text-sm text-emerald-950 leading-relaxed space-y-2">
                            <p className="font-black">🔒 End-to-End Transport &amp; Access Security:</p>
                            <ul className="list-disc pl-5 space-y-1.5">
                                <li>
                                    <b>HTTPS / TLS Encryption:</b> All traffic between your browser/app and LearnCare Academy servers is encrypted in transit using industry-standard SSL/TLS certificates.
                                </li>
                                <li>
                                    <b>Payment Gateway &amp; Wallet Safety:</b> Financial transactions via bKash Merchant, Nagad, Rocket, or authorized payment gateways are verified through official gateway channels/webhooks without storing sensitive financial credentials on our platform.
                                </li>
                                <li>
                                    <b>Session &amp; Storage Protection:</b> Authentication sessions use secure HTTP-only cookies, strict server-side validation, and role-based administrative controls.
                                </li>
                                <li>
                                    <b>Voice &amp; AI Privacy:</b> Practice audio is never sold, shared with advertisers, or used outside educational feedback.
                                </li>
                            </ul>
                        </div>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            3. How We Use Information (তথ্যের ব্যবহার)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                            <li>To activate courses, digital books, and print book courier deliveries accurately.</li>
                            <li>To provide automated IELTS Writing/Speaking scoring, pronunciation feedback, and progress tracking.</li>
                            <li>To send order confirmation, invoice, or support updates via email or WhatsApp.</li>
                            <li>To prevent fraud, duplicate transactions, and unauthorized account sharing.</li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            4. Third-Party Sharing &amp; User Rights (তথ্য শেয়ারিং ও আপনার অধিকার)
                        </h2>
                        <p className="text-sm text-slate-700 leading-relaxed">
                            LearnCare Academy never sells or rents student personal data to third-party marketers. Data is shared strictly as needed with trusted infrastructure/payment/courier partners solely to deliver purchased courses or books.
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed">
                            You may request access, correction, or complete deletion of your account and associated personal data at any time by contacting our support team below.
                        </p>
                    </section>

                    <section className="rounded-3xl border border-red-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            5. Contact &amp; Related Policies (যোগাযোগ ও নীতিমালা)
                        </h2>
                        <div className="bg-[#FAF9F6] border border-slate-200 p-4 rounded-2xl text-sm text-slate-700 space-y-1.5">
                            <p>
                                🏢 <b>Organization:</b> LearnCare Academy
                            </p>
                            <p>
                                📧 <b>Email:</b> learncareofficial@gmail.com
                            </p>
                            <p>
                                📞 <b>Phone / WhatsApp Support:</b> +8801714740430
                            </p>
                            <p>
                                🌐 <b>Website:</b>{' '}
                                <a href="https://learncarebd.com" className="text-red-600 underline font-semibold">
                                    https://learncarebd.com
                                </a>
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 pt-1 text-xs font-black">
                            <Link
                                href="/return-refund-policy"
                                className="px-4 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition"
                            >
                                Return &amp; Refund Policy →
                            </Link>
                            <Link
                                href="/terms"
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition"
                            >
                                Terms &amp; Conditions →
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
