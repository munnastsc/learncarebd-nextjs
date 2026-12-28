import { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Return & Refund Policy — LearnCare Academy',
    description:
        'Official Return, Replacement, Cancellation, and Refund Policy for Digital Courses, Subscriptions, and Printed Books at LearnCare Academy.',
};

export default function ReturnRefundPolicyPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
            <Navbar />
            <main className="flex-1">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-16 font-sans space-y-6">
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-3">
                        <span className="inline-block text-[11px] font-black text-red-700 uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-200">
                            Return &amp; Refund Policy
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-black text-slate-950 leading-tight">
                            Return &amp; Refund Policy (ফেরত ও মূল্য প্রত্যাবর্তন নীতিমালা)
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                            Effective Date: October 2026 | Last Updated: December 2026 | LearnCare Academy (
                            <a href="https://learncarebd.com" className="text-red-600 underline">
                                https://learncarebd.com
                            </a>
                            )
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed pt-1">
                            At LearnCare Academy, we strive to provide high-quality digital English courses, mobile learning tools, and printed educational books. Please review our transparent return, replacement, and refund rules below.
                        </p>
                    </div>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            1. Digital Courses, Apps &amp; Subscriptions (অনলাইন কোর্স ও ডিজিটাল প্যাক)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                            <li>
                                <b>Free Preview Before Purchase:</b> Most courses and digital packs include free trial units or sample pages/audio so learners can test the content prior to payment.
                            </li>
                            <li>
                                <b>Technical Failure or Non-Delivery Refund:</b> If a verified payment is deducted and you are unable to access the purchased course or digital product due to a technical issue on our platform that our support team cannot resolve within <b>24–48 hours</b>, you are eligible for a <b>100% full refund</b>.
                            </li>
                            <li>
                                <b>Duplicate Payment Refund:</b> If you are accidentally charged twice for the same order or Transaction ID, the extra amount will be refunded in full once verified.
                            </li>
                            <li>
                                <b>Non-Refundable After Full Consumption:</b> Because digital courses, PDFs, downloadable software, and voucher activation codes provide immediate irreversible access, refunds cannot be granted once a digital pack or voucher code has been redeemed and used without technical defects.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            2. Printed Books &amp; Courier Orders (প্রিন্টেড বই ও কুরিয়ার ডেলিভারি)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                            <li>
                                <b>Damaged, Misprinted, or Wrong Book Replacement:</b> If you receive a physically damaged, torn, misprinted, or incorrect book, please notify us within <b>3 days (72 hours)</b> of delivery with clear photos/video via WhatsApp or email. We will replace the book at <b>zero additional delivery cost</b> or issue a full refund.
                            </li>
                            <li>
                                <b>Order Cancellation Before Dispatch:</b> Printed book orders can be cancelled for a full refund before courier dispatch by contacting support with your order phone number/email.
                            </li>
                            <li>
                                <b>Return Condition:</b> Returned physical books must remain unused, unmarked, and in original packaging condition.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            3. Live Batch Courses (লাইভ ব্যাচ ও মেন্টরশিপ)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                            <li>
                                Requests to cancel a live batch enrollment at least <b>48 hours before batch commencement</b> qualify for a refund (minus any applicable payment gateway processing fee) or free transfer to the next upcoming batch.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-emerald-950 border-b border-emerald-200 pb-2">
                            4. Refund Processing Timeline (রিফান্ড প্রসেসিং সময়সীমা)
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm text-emerald-950 leading-relaxed">
                            <li>
                                Approved refunds are processed back through the <b>original payment channel</b> (bKash, Nagad, Rocket, Card, or Bank Transfer).
                            </li>
                            <li>
                                <b>Mobile Financial Services (bKash / Nagad / Rocket):</b> Typically completed within <b>3 to 5 working days</b> after approval.
                            </li>
                            <li>
                                <b>Card / Bank / SSL Payment Gateway:</b> Completed within <b>7 to 10 working days</b> depending on the issuing bank&apos;s settlement cycle.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-3xl border border-red-200 bg-white p-6 sm:p-8 shadow-2xs space-y-3">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-200 pb-2">
                            5. How to Request a Return or Refund (আবেদন করার নিয়ম)
                        </h2>
                        <p className="text-sm text-slate-700 leading-relaxed">
                            Please share your <b>Full Name, Registered Email, Phone Number, Transaction ID (TrxID)</b>, and reason/photo proof using either channel below:
                        </p>
                        <div className="bg-[#FAF9F6] border border-slate-200 p-4 rounded-2xl text-sm text-slate-700 space-y-1.5">
                            <p>
                                📧 <b>Email:</b>{' '}
                                <a href="mailto:learncareofficial@gmail.com" className="text-red-600 font-bold underline">
                                    learncareofficial@gmail.com
                                </a>
                            </p>
                            <p>
                                📞 <b>Phone / WhatsApp Helpline:</b> +8801714740430
                            </p>
                            <p>
                                🌐 <b>Website:</b>{' '}
                                <a href="https://learncarebd.com" className="text-red-600 font-bold underline">
                                    https://learncarebd.com
                                </a>
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 pt-1 text-xs font-black">
                            <Link
                                href="/privacy"
                                className="px-4 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition"
                            >
                                Privacy Policy &amp; Data Security →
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
