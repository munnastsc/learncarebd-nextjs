import LevelTestForm from '../../components/LevelTestForm';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function LevelTestPage() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1 pt-12 pb-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-3.5 py-1 text-xs font-black uppercase tracking-wider mb-3">
                            Free Diagnostic Assessment
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 mb-3">
                            English Level <span className="text-brand">Assessment</span>
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                            Grammar, Phonics, Reading, Listening ও Translation-এর ওপর ভিত্তি করে আপনার বর্তমান ইংরেজি দক্ষতা যাচাই করুন এবং আপনার জন্য সঠিক শেখার ধাপ জেনে নিন।
                        </p>
                    </div>

                    <LevelTestForm />
                </div>
            </main>
            <Footer />
        </div>
    );
}
