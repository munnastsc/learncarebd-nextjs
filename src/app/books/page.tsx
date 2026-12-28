import { prisma } from '../../lib/prisma';
import Link from 'next/link';
import { ArrowRight, BookOpen, PlayCircle } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const dynamic = 'force-dynamic';

export default async function BooksGallery() {
    let books: Awaited<ReturnType<typeof prisma.book.findMany>> = [];
    try {
        books = await prisma.book.findMany({
            orderBy: { createdAt: 'desc' }
        });
    } catch {
        books = [];
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1 pt-12 pb-20">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">Our <span className="text-brand">Books</span></h1>
                    <p className="text-slate-600 max-w-2xl mx-auto text-lg mb-8">Browse our collection of highly effective books for spoken English, IELTS, and vocabulary building.</p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link href="/3000-words" className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-6 py-3 rounded-full font-bold transition">
                            <PlayCircle size={20} /> Access 3000 Words Audio Support App
                        </Link>
                        <a href="/downloads/LearnCare-Oxford-3000.apk" download="LearnCare-Oxford-3000.apk" className="inline-flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-700 px-6 py-3 rounded-full font-bold transition shadow-sm">
                            📱 Android App ডাউনলোড (.apk)
                        </a>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Flagship Phonics 4-Books Hardcopy + Separate Digital Pack */}
                    <div className="bg-white rounded-2xl shadow-lg border-2 border-rose-200 overflow-hidden hover:shadow-xl transition group flex flex-col">
                        <Link href="/books/phonics-4-books" className="bg-gradient-to-br from-rose-50 to-amber-50 aspect-[4/3] flex items-center justify-center p-6 relative">
                            <span className="absolute top-3 left-3 z-10 bg-rose-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full">🎁 হার্ডকপি + ফ্রি ডিজিটাল</span>
                            <img src="/phonics-assets/illustrations/cover_l1.png" alt="Phonics 4-Book Combo" className="h-full object-contain drop-shadow-2xl group-hover:scale-105 transition duration-500 rounded-lg" />
                        </Link>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="flex items-center gap-2 mb-2 text-rose-600 text-sm font-bold">
                                <BookOpen size={16} /> <span>4-Book Printed Combo &amp; Digital Pack</span>
                            </div>
                            <Link href="/books/phonics-4-books" className="text-xl font-bold text-slate-900 hover:text-rose-700 mb-2">
                                Phonics 4-Book Series (Hardcopy ও Digital)
                            </Link>
                            <p className="text-slate-500 text-sm mb-4 flex-1">৪টি রঙিন বই (২৭০ পৃষ্ঠা) + ১,৩৫০+ অডিও। হার্ডকপি নিলে ডিজিটাল ফ্রি অথবা শুধু ডিজিটাল প্যাক আলাদাভাবে কিনুন!</p>
                            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 mt-auto">
                                <Link
                                    href="/books/phonics-4-books#checkout"
                                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3 py-2.5 text-center transition"
                                >
                                    <span className="block text-[10px] font-bold text-amber-300">হার্ডকপি + ফ্রি ডিজিটাল</span>
                                    <span className="text-sm font-black">৳ ১,৭০০ অর্ডার</span>
                                </Link>
                                <Link
                                    href="/books/phonics-4-books?mode=digital#checkout"
                                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 py-2.5 text-center transition"
                                >
                                    <span className="block text-[10px] font-bold text-red-100">শুধু Digital Pack</span>
                                    <span className="text-sm font-black">৳ ১৯৯ আনলক</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Flagship How to Read English Hardcopy + Separate Digital Pack */}
                    <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-200 overflow-hidden hover:shadow-xl transition group flex flex-col">
                        <Link href="/books/how-to-read-english" className="bg-gradient-to-br from-amber-50 via-stone-100 to-indigo-50 aspect-[4/3] flex items-center justify-center p-5 relative">
                            <span className="absolute top-3 left-3 z-10 bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full">🎁 হার্ডকপি + ফ্রি ডিজিটাল</span>
                            <img src="/images/how-to-read-cover.jpg" alt="How to Read English Book" className="h-full object-contain drop-shadow-2xl group-hover:scale-105 transition duration-500 rounded-lg" />
                        </Link>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="flex items-center gap-2 mb-2 text-indigo-700 text-sm font-bold">
                                <BookOpen size={16} /> <span>125 Pages · 24 Chapters</span>
                            </div>
                            <Link href="/books/how-to-read-english" className="text-xl font-bold text-slate-900 hover:text-indigo-700 mb-2">
                                How to Read English (Reading &amp; Pronunciation)
                            </Link>
                            <p className="text-slate-500 text-sm mb-4 flex-1">ইংরেজি রিডিং ও নেটিভ উচ্চারণের ২৪ অধ্যায়। হার্ডকপি + ফ্রি ডিজিটাল অথবা শুধু ডিজিটাল প্যাক আলাদাভাবে নিন!</p>
                            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 mt-auto">
                                <Link
                                    href="/books/how-to-read-english#checkout"
                                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3 py-2.5 text-center transition"
                                >
                                    <span className="block text-[10px] font-bold text-amber-300">হার্ডকপি + ফ্রি ডিজিটাল</span>
                                    <span className="text-sm font-black">৳ ৪৫০ অর্ডার</span>
                                </Link>
                                <Link
                                    href="/books/how-to-read-english?mode=digital#checkout"
                                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 py-2.5 text-center transition"
                                >
                                    <span className="block text-[10px] font-bold text-red-100">শুধু Digital Pack</span>
                                    <span className="text-sm font-black">৳ ১৪৯ আনলক</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Flagship IPA 44 Sounds & Phonetics 78-Page Book + Free Online Course */}
                    <Link href="/books/ipa-phonetics-master" className="bg-white rounded-2xl shadow-lg border-2 border-red-200 overflow-hidden hover:shadow-xl transition group flex flex-col block">
                        <div className="bg-gradient-to-br from-red-50 via-white to-teal-50 aspect-[4/3] flex items-center justify-center p-5 relative">
                            <span className="absolute top-3 left-3 z-10 bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full">🎁 ফ্রি 3D IPA Course</span>
                            <img src="/ipa-master/assets/mouth_3d/anatomy_master.png" alt="IPA 44 Sounds & British Phonetics Book" className="h-full object-contain drop-shadow-xl group-hover:scale-105 transition duration-500 rounded-lg" />
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="flex items-center gap-2 mb-3 text-red-700 text-sm font-bold">
                                <BookOpen size={16} /> <span>78 Pages · 8 Modules · 44 IPA</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">IPA 44 Sounds &amp; British Phonetics Master Book</h3>
                            <p className="text-slate-500 text-sm mb-6 flex-1">৪৪টি ব্রিটিশ IPA ধ্বনি, ৩-ধাপের 3D মুখ-জিহ্বা চিত্র ও ৮৮০ শব্দ — প্রিন্ট বই নিলেই অনলাইন 3D IPA স্টুডিও ফ্রি!</p>
                            <div className="flex items-center justify-between mt-auto">
                                <div className="text-accent font-black text-2xl">৳ ৫৫০</div>
                                <span className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition flex items-center gap-2">
                                    অর্ডার ও ডেমো <ArrowRight size={16} />
                                </span>
                            </div>
                        </div>
                    </Link>

                    {/* The original hardcoded 3000 words book - keeping it visible in the gallery */}
                    <Link href="/books/3000-words" className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition group flex flex-col block">
                        <div className="bg-slate-100 aspect-[4/3] flex items-center justify-center p-8">
                            <img src="/book-cover.png" alt="3000 Words" className="h-full object-contain drop-shadow-2xl group-hover:scale-105 transition duration-500" />
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="flex items-center gap-2 mb-3 text-brand text-sm font-bold">
                                <BookOpen size={16} /> <span>Best Seller</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">শিখতেই হবে ৩০০০ শব্দ</h3>
                            <p className="text-slate-500 text-sm mb-6 flex-1">ইংরেজিতে কথা বলার জন্য প্রয়োজনীয় ৩০০০ শব্দের চমৎকার কালেকশন।</p>
                            <div className="flex items-center justify-between mt-auto">
                                <div className="text-accent font-black text-2xl">৳ ৪০০</div>
                                <span className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-lg text-sm font-bold transition flex items-center gap-2">
                                    View Details <ArrowRight size={16} />
                                </span>
                            </div>
                        </div>
                    </Link>

                    {/* Dynamic books from DB */}
                    {books.map(book => (
                        <Link key={book.id} href={`/books/${book.slug}`} className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition group flex flex-col block">
                            <div className="bg-slate-100 aspect-[4/3] flex items-center justify-center p-8 relative">
                                {!book.isAvailable && (
                                    <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
                                )}
                                <img src={book.imageUrl || 'https://placehold.co/400x600/e2e8f0/475569?text=Book'} alt={book.title} className="h-full object-contain drop-shadow-2xl group-hover:scale-105 transition duration-500" />
                            </div>
                            <div className="p-6 flex flex-col flex-1">
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{book.title}</h3>
                                <p className="text-slate-500 text-sm mb-6 flex-1 line-clamp-2">{book.description}</p>
                                <div className="flex items-center justify-between mt-auto">
                                    <div className="flex items-center gap-2">
                                        <span className="text-accent font-black text-2xl">৳ {book.price}</span>
                                        {book.originalPrice && (
                                            <span className="text-slate-400 line-through text-sm">৳ {book.originalPrice}</span>
                                        )}
                                    </div>
                                    <span className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-lg text-sm font-bold transition flex items-center gap-2">
                                        View Details <ArrowRight size={16} />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
            </main>
            <Footer />
        </div>
    );
}
