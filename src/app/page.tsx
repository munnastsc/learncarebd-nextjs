import { prisma } from "../lib/prisma";
import { getHomepageSettings } from "../lib/homepageSettings";
import { getDynamicPageContent } from "../lib/dynamicPages";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  Zap, Phone, MessageSquare, Crown, Mic, GraduationCap, CheckCircle2,
  ArrowRight, Sparkles, BookOpen, Compass, Award, Headphones, FilePenLine,
  Layers, Repeat, Radio, Library, SpellCheck, TrendingUp, ClipboardList
} from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const settings = await getHomepageSettings();
  const faqData = await getDynamicPageContent("FAQ_SETTINGS");
  const faqs = faqData?.faqs || [];
  let menuLinks: Awaited<ReturnType<typeof prisma.menuLink.findMany>> = [];
  try {
    menuLinks = await prisma.menuLink.findMany({ orderBy: { order: "asc" } });
  } catch {
    menuLinks = [];
  }

  const noticeText =
    settings.noticeText ||
    "📢 নোটিশ: LearnCare Academy-র ফ্রি Level Test দিন, ৪৮টি Interactive Lab ব্যবহার করুন এবং ৩০-দিনের স্টাডি রোডম্যাপ দেখে শেখা শুরু করুন!";

  const spokenTools = [
    {
      title: "Step-by-Step Spoken Lessons",
      badge: "Flagship",
      badgeColor: "bg-indigo-100 text-indigo-800",
      desc: "am/is/are থেকে শুরু করে Tense, Modals ও ৬-ধাপের বাক্য রূপান্তর Practice।",
      href: "/dashboard/spoken-english/lessons",
      icon: "📘",
    },
    {
      title: "Causative Verbs Master Lab",
      badge: "8 Sessions",
      badgeColor: "bg-cyan-100 text-cyan-800",
      desc: "Make, Have, Get, Let, Help দিয়ে নিজে না করে অন্যকে দিয়ে কাজ করানোর সম্পূর্ণ Practice।",
      href: "/dashboard/spoken-english/causative-verbs",
      icon: "⚡",
    },
    {
      title: "Spoken Passive Sentences",
      badge: "New Lab",
      badgeColor: "bg-teal-100 text-teal-800",
      desc: "দৈনন্দিন কথায় ৮টি Tense-এর Passive ও Native Get-Passive শেখার প্র্যাকটিক্যাল Workbook।",
      href: "/dashboard/spoken-english/passive-voice",
      icon: "🔄",
    },
    {
      title: "Sentence Formulas & Patterns",
      badge: "Patterns",
      badgeColor: "bg-amber-100 text-amber-800",
      desc: "মুখস্থ ছাড়াই সহজ Formula ব্যবহার করে দ্রুত শত শত ইংরেজি বাক্য তৈরি করুন।",
      href: "/dashboard/spoken-english/patterns",
      icon: "💡",
    },
    {
      title: "50 Real-Life Situations",
      badge: "Roleplay",
      badgeColor: "bg-emerald-100 text-emerald-800",
      desc: "অফিস, এয়ারপোর্ট, ডাক্তার, হোটেল ও ইন্টারভিউয়ের Roleplay Dialogue ও Audio।",
      href: "/dashboard/spoken-english/conversations",
      icon: "💬",
    },
    {
      title: "Common Mistakes & Fixes",
      badge: "Must Learn",
      badgeColor: "bg-rose-100 text-rose-800",
      desc: "বাঙালিদের ২৫+ বহুল প্রচলিত ইংরেজি ভুলের সহজ সমাধান ও সঠিক ব্যবহার।",
      href: "/dashboard/spoken-english/common-mistakes",
      icon: "⚠️",
    },
    {
      title: "1-Minute Solo Speech Jam",
      badge: "Speaking",
      badgeColor: "bg-teal-100 text-teal-800",
      desc: "Partner ছাড়াই ১৫ সেকেন্ড ভেবে ৬০ সেকেন্ড অনর্গল বলার Practice Simulator।",
      href: "/dashboard/spoken-english/solo-speech",
      icon: "🎙️",
    },
    {
      title: "Headway Dictation & Phonetics",
      badge: "Audio",
      badgeColor: "bg-sky-100 text-sky-800",
      desc: "New Headway ব্রিটিশ Audio Dictation, Shadowing ও Tongue Twister উচ্চারণ চর্চা।",
      href: "/dashboard/spoken-english/headway",
      icon: "🎧",
    },
    {
      title: "Oxford 3000™ Audio App",
      badge: "3000 Words",
      badgeColor: "bg-purple-100 text-purple-800",
      desc: "ব্রিটিশ IPA উচ্চারণ, বাংলা অর্থ এবং মাইক্রোফোন Speech-Checker সহ ৩০০০ শব্দ।",
      href: "/3000-words",
      icon: "📖",
    },
  ];

  const ieltsTools = [
    {
      title: "Cambridge Books 9–20",
      badge: "12 Books",
      badgeColor: "bg-blue-100 text-blue-800",
      desc: "অফিশিয়াল Listening Audio ও Reading প্যাসেজসহ ৪৮টি Set Practice।",
      href: "/dashboard",
      icon: "📚",
    },
    {
      title: "Full Mock Tests 1–10",
      badge: "Exam Mode",
      badgeColor: "bg-amber-100 text-amber-800",
      desc: "রিয়েল পরীক্ষার টাইমার ও এনভায়রনমেন্টে পূর্ণাঙ্গ IELTS মক Test।",
      href: "/dashboard/mock",
      icon: "🧪",
    },
    {
      title: "AI Writing Evaluator",
      badge: "Task 1 & 2",
      badgeColor: "bg-violet-100 text-violet-800",
      desc: "আপনার লেখা রচনা ও গ্রাফ রিপোর্টের তাৎক্ষণিক Band Score ও ভুল সংশোধন।",
      href: "/dashboard/writing",
      icon: "✍️",
    },
    {
      title: "AI Speaking Simulator",
      badge: "Part 1–3",
      badgeColor: "bg-rose-100 text-rose-800",
      desc: "ভয়েস রেকর্ড করে এআই পরীক্ষকের কাছ থেকে Band Score ও ফিডব্যাক নিন।",
      href: "/dashboard/speaking",
      icon: "🎤",
    },
    {
      title: "Paraphrase & Synonyms Master",
      badge: "Band 7–9",
      badgeColor: "bg-indigo-100 text-indigo-800",
      desc: "IELTS Writing ও Reading-এর জন্য Smart প্যারাফ্রেজিং ও উন্নত Vocabulary।",
      href: "/dashboard/paraphrase",
      icon: "🔁",
    },
    {
      title: "Band Predictor & Analytics",
      badge: "Progress",
      badgeColor: "bg-emerald-100 text-emerald-800",
      desc: "আপনার পরীক্ষার ফলাফল অনুযায়ী আনুমানিক IELTS Band Score এবং দুর্বলতা দেখুন।",
      href: "/dashboard/band-predictor",
      icon: "📈",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      {/* Top Flash News & Contact Bar */}
      <div className="bg-slate-900 text-slate-200 text-[11px] px-3 sm:px-4 py-2 border-b border-slate-800 overflow-x-clip">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 overflow-hidden w-full min-w-0 md:w-auto flex-1">
            <span className="bg-rose-600/20 text-rose-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0 flex items-center gap-1 border border-rose-500/30">
              <Zap size={10} className="animate-pulse" />
              Flash News
            </span>
            <div className="overflow-hidden whitespace-nowrap min-w-0 flex-1">
              <p className="animate-marquee inline-block font-medium tracking-wide">
                {noticeText}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 flex-shrink-0 font-medium">
            <a
              href={`tel:${settings.contact?.hotlinePhone || "01714740430"}`}
              className="hover:text-white transition flex items-center gap-1"
            >
              <Phone size={11} className="text-slate-400" />
              Call: {settings.contact?.hotlinePhone || "01714740430"}
            </a>
            <span className="text-slate-700">|</span>
            <a
              href={`https://wa.me/88${settings.contact?.whatsappNumber || "01714740430"}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 transition flex items-center gap-1 text-emerald-400"
            >
              <MessageSquare size={11} />
              WhatsApp: {settings.contact?.hotlinePhone || "01714740430"}
            </a>
          </div>
        </div>
      </div>

      {/* Unified Site Navbar */}
      <Navbar />

      {/* Custom Dynamic Menu Links Strip (if admin added extra links) */}
      {menuLinks.length > 0 && (
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600">
            {menuLinks.map((link) => (
              <a key={link.id} href={link.url} className="hover:text-indigo-600 transition">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#FAFAFA] pt-8 sm:pt-14 pb-12 sm:pb-20 border-b border-slate-200">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-300/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-300/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 shadow-sm mb-5">
              <Crown size={14} className="text-amber-500" />
              <span>{settings.hero?.badge || "দেশের সেরা AI Spoken & IELTS লার্নিং প্ল্যাটফর্ম"}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight text-slate-900 leading-[1.22]">
              {settings.hero?.title || "সহজ পদ্ধতিতে স্পোকেন English ও"}{" "}
              <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                {settings.hero?.highlightText || "IELTS Band 7.5+ প্রস্তুতি"}
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
              {settings.hero?.subtitle ||
                "একেবারে শূন্য (A–Z ধ্বনি ও Reading) থেকে শুরু করে ব্রিটিশ উচ্চারণ (IPA), স্পোকেন English-এর ৪৮টি Interactive Lab এবং Cambridge 9–20 AI মূল্যায়নে নিজেকে প্রস্তুত করুন।"}
            </p>

            {/* Primary Student Quick CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard/account"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-lg shadow-emerald-600/20 transition hover:scale-[1.02]"
              >
                <Crown size={16} />
                <span>আমার অ্যাকাউন্ট / কেনা কোর্স</span>
              </Link>
              <Link
                href="/learn/foundations/sounds"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-lg shadow-indigo-600/20 transition hover:scale-[1.02]"
              >
                <BookOpen size={16} />
                <span>শূন্য থেকে শুরু (Starter)</span>
              </Link>
              <Link
                href="/level-test"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:opacity-95 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-lg shadow-rose-500/20 transition hover:scale-[1.02]"
              >
                <Sparkles size={16} />
                <span>ফ্রি Level Test দিন</span>
              </Link>
              <Link
                href="/dashboard/payment"
                className="inline-flex items-center gap-2 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 text-slate-800 px-5 py-3 text-xs sm:text-sm font-black shadow-xs transition"
              >
                <Compass size={16} className="text-teal-600" />
                <span>প্যাকেজ ও মূল্য দেখুন</span>
              </Link>
            </div>
          </div>

          {/* 4 Main Portals Grid (Starter + Spoken + Grammar + IELTS) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-7xl mx-auto">
            {/* Portal 1: Starter Foundations */}
            <Link
              href="/learn/foundations/sounds"
              className="group relative rounded-3xl border border-indigo-200/80 bg-white p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-indigo-400 transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-md">
                  <BookOpen size={24} />
                </div>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  Step 1 · Beginner
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                Reading & Phonics Starter
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5 leading-relaxed">
                ইংরেজি পড়তে বা উচ্চারণ করতে সমস্যা? একদম শূন্য থেকে শুরু করুন।
              </p>
              <ul className="space-y-2 mb-6 flex-1 text-xs sm:text-sm text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-indigo-500 shrink-0" /> A–Z ধ্বনি ও বানানের ধরন
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-indigo-500 shrink-0" /> CVC শব্দ জোড়া লাগানো ও পড়া
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-indigo-500 shrink-0" /> ৪৪টি ব্রিটিশ IPA ধ্বনি ও মুখের চিত্র
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-indigo-500 shrink-0" /> সহজ প্রথম ইংরেজি বাক্য পাঠ
                </li>
              </ul>
              <span className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-indigo-600 group-hover:bg-indigo-500 text-white py-3 text-xs font-black transition">
                শূন্য থেকে শুরু করুন <ArrowRight size={15} />
              </span>
            </Link>

            {/* Portal 2: Spoken English Hub */}
            <Link
              href="/dashboard/spoken-english"
              className="group relative rounded-3xl border border-emerald-200/80 bg-white p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-emerald-400 transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                  <Mic size={24} />
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  Step 2 · Spoken
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                Spoken English Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5 leading-relaxed">
                দৈনন্দিন কথা বলার Formula, ৪৮টি Practice Lab এবং AI ভয়েস Partner।
              </p>
              <ul className="space-y-2 mb-6 flex-1 text-xs sm:text-sm text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0" /> ৪৮টি ইন্টারঅ্যাক্টিভ Master Lab
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0" /> Causative ও Spoken Passive Lab
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0" /> ৫০টি Roleplay ও Headway Audio
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0" /> ১০০ নম্বরের Live Grammar Exam
                </li>
              </ul>
              <span className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-emerald-600 group-hover:bg-emerald-500 text-white py-3 text-xs font-black transition">
                স্পোকেন হাবে প্রবেশ করুন <ArrowRight size={15} />
              </span>
            </Link>

            {/* Portal 3: Grammar Mastery Hub */}
            <Link
              href="/dashboard/grammar"
              className="group relative rounded-3xl border border-blue-200/80 bg-white p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-blue-400 transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                  <SpellCheck size={24} />
                </div>
                <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  Complete · Grammar
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                Grammar Mastery Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5 leading-relaxed">
                ৮৫ লেকচার, ১৪৫ ইউনিট বই, Preposition ১০০ শিট, ১,১০০+ কুইজ ও PDF।
              </p>
              <ul className="space-y-2 mb-6 flex-1 text-xs sm:text-sm text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-500 shrink-0" /> ১০ কোর্সের ৮৫ লেকচার + ১৪৫ ইউনিট বই
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-500 shrink-0" /> Preposition ১০০ শিট, Tense ও ২২ Modals
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-500 shrink-0" /> ১,০০০ Quiz, ১০০ নং Exam ও ৭টি PDF
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-500 shrink-0" /> ৩D POS, Causative/Passive ও AI Checker
                </li>
              </ul>
              <span className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-blue-600 group-hover:bg-blue-500 text-white py-3 text-xs font-black transition">
                Grammar হাব খুলুন <ArrowRight size={15} />
              </span>
            </Link>

            {/* Portal 4: IELTS Hub */}
            <Link
              href="/dashboard"
              className="group relative rounded-3xl border border-violet-200/80 bg-white p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-violet-400 transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white shadow-md">
                  <GraduationCap size={24} />
                </div>
                <span className="bg-violet-100 text-violet-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  Step 3 · IELTS
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                IELTS Band 7.5+ Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5 leading-relaxed">
                Cambridge Books 9–20, ১০টি ফুল মক Test এবং AI Writing & Speaking স্কোরিং।
              </p>
              <ul className="space-y-2 mb-6 flex-1 text-xs sm:text-sm text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-violet-500 shrink-0" /> Cambridge 9–20 Listening & Reading
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-violet-500 shrink-0" /> AI Writing Task 1 & 2 মূল্যায়ন
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-violet-500 shrink-0" /> AI Speaking Part 1–3 Simulator
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-violet-500 shrink-0" /> Band Predictor ও Analytics
                </li>
              </ul>
              <span className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-slate-900 group-hover:bg-slate-800 text-white py-3 text-xs font-black transition">
                IELTS ওয়ার্কস্পেস খুলুন <ArrowRight size={15} />
              </span>
            </Link>
          </div>
          {/* Quick Books + Free Digital Packs Showcase */}
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
            <Link
              href="/books/phonics-4-books"
              className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-amber-50 p-5 flex items-center justify-between gap-4 hover:border-rose-400 transition shadow-xs"
            >
              <div>
                <span className="inline-block rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[10px] font-black mb-1.5">
                  🎁 প্রিন্টেড + ফ্রি Digital Pack
                </span>
                <h3 className="text-base font-black text-slate-900">Phonics ৪-বই কম্বো (Hardcopy)</h3>
                <p className="text-xs text-slate-600 mt-0.5">ছাপানো ৪টি বই কিনলেই ২৭০ পাতার অডিও ডিজিটাল প্যাক ফ্রি!</p>
              </div>
              <span className="shrink-0 rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs font-black text-rose-700">
                দেখুন →
              </span>
            </Link>

            <Link
              href="/3000-words"
              className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 p-5 flex items-center justify-between gap-4 hover:border-purple-400 transition shadow-xs"
            >
              <div>
                <span className="inline-block rounded-full bg-purple-600 text-white px-2.5 py-0.5 text-[10px] font-black mb-1.5">
                  📖 বই + Oxford Audio App
                </span>
                <h3 className="text-base font-black text-slate-900">Oxford 3000™ Word Pack</h3>
                <p className="text-xs text-slate-600 mt-0.5">৫০০ Verb, POS, Flashcard ও উচ্চারণ টেস্টসহ সম্পূর্ণ প্যাক।</p>
              </div>
              <span className="shrink-0 rounded-xl bg-white border border-purple-200 px-3 py-2 text-xs font-black text-purple-700">
                খুলুন →
              </span>
            </Link>

            <Link
              href="/books/how-to-read-english"
              className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-slate-50 p-5 flex items-center justify-between gap-4 hover:border-indigo-400 transition shadow-xs"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src="/images/how-to-read-cover.jpg"
                  alt="How to Read English Cover"
                  className="h-20 w-auto rounded-lg border border-indigo-200 shadow-sm shrink-0 object-cover"
                />
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-indigo-700 text-white px-2.5 py-0.5 text-[10px] font-black mb-1.5">
                    📘 ৳৪৫০ বই + ফ্রি Audio Pack
                  </span>
                  <h3 className="text-base font-black text-slate-900">How to Read English (২৪ অধ্যায়)</h3>
                  <p className="text-xs text-slate-600 mt-0.5">রিডিং, ৪৪ IPA ও নেটিভ উচ্চারণের সম্পূর্ণ বই + UK/US Audio।</p>
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-white border border-indigo-200 px-3 py-2 text-xs font-black text-indigo-700">
                দেখুন →
              </span>
            </Link>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4 sm:col-span-2 lg:col-span-3">
              <div>
                <span className="inline-block rounded-full bg-slate-800 text-amber-300 px-2.5 py-0.5 text-[10px] font-black mb-1.5">
                  🎙️ শীঘ্রই আসছে (Coming Soon)
                </span>
                <h3 className="text-base font-black text-slate-900">American Pronunciation Course</h3>
                <p className="text-xs text-slate-600 mt-0.5">নেটিভ আমেরিকান অ্যাক্সেন্ট, ফ্ল্যাপ-টি ও ইন্টোনেশন মাস্টারি।</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLAGSHIP SHOWCASE: 50 ACADEMY MASTER LABS */}
      <section id="academy-labs" className="py-12 sm:py-20 bg-white border-b border-slate-200 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-3">
              🏛️ LearnCare Academy Interactive Portal
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              ৪৮টি ফুল ইন্টারঅ্যাক্টিভ স্পোকেন Master Lab
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
              কোনো কঠিন নিয়ম ছাড়াই — ১-Click বাক্য মেকার, Audio ড্রিল ও তাৎক্ষণিক পরীক্ষার মাধ্যমে স্পোকেন ও Grammar আয়ত্ত করুন।
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl w-full">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-2xl font-black text-emerald-600">৪৮টি</p>
                <p className="text-xs text-slate-500 font-bold mt-0.5">মাস্টার Practice Sheet</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-2xl font-black text-indigo-600">৯০০+</p>
                <p className="text-xs text-slate-500 font-bold mt-0.5">বিকল্প Sentence রূপ</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-2xl font-black text-cyan-600">৫০০</p>
                <p className="text-xs text-slate-500 font-bold mt-0.5">Verbs কনজুগেশন ইঞ্জিন</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-2xl font-black text-amber-600">১০০%</p>
                <p className="text-xs text-slate-500 font-bold mt-0.5">ইন্টারঅ্যাক্টিভ ও সহজ</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-cyan-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-cyan-100 text-cyan-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">⚡ 8 Practice Modes</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">Causative Verbs Master Lab</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Make, Have, Get, Let, Help এর ৬০টি সহজ স্পোকেন বাক্য, ৩-Click মেকার, ২০টি Quiz, ফিল-ইন-চিপস ও Dialogue।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/causative-verbs" className="mt-5 inline-flex items-center justify-between text-xs font-black text-cyan-700 hover:underline">
                <span>Lab শুরু করুন</span> <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-teal-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-teal-100 text-teal-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">🔄 8 Tenses Passive</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">Master Spoken Passive Sentences</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  কথ্য ভাষায় ৮টি Tense-এর Passive, Modal Passive এবং Native-দের Get-Passive শেখার Practice Workbook।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/passive-voice" className="mt-5 inline-flex items-center justify-between text-xs font-black text-teal-700 hover:underline">
                <span>Lab শুরু করুন</span> <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-purple-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-purple-100 text-purple-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">💎 900 Variations</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">300 Daily Sentences & 3 Variations</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  ৩০০টি নিত্যদিনের বাক্যের Smart, Casual ও Formal রূপ, Audio Listening এবং ১০০ নম্বরের Mega Test।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/academy-labs/view?file=Master_300_Daily_Spoken_Sentences_Mega_Lab.html" className="mt-5 inline-flex items-center justify-between text-xs font-black text-purple-700 hover:underline">
                <span>Mega Lab খুলুন</span> <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-emerald-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">💬 300+ Dialogues</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">১০০ ও ২০০ রিয়েল-লাইফ Conversation</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  অফিস, বিমানবন্দর, হোটেল, ডাক্তার ও দৈনন্দিন জীবনের পূর্ণাঙ্গ Audio Dialogue ও Practice Sheet।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/academy-labs?category=conversations" className="mt-5 inline-flex items-center justify-between text-xs font-black text-emerald-700 hover:underline">
                <span>Conversation Lab দেখুন</span> <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-indigo-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">⏳ 13 Tense Sheets</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">১২টি Tense ও ৫০০ Verbs বিল্ডার</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  প্রতিটি Tense-এর পৃথক Master Sheet এবং ৫০০টি ইংরেজি Verb দিয়ে নিজে বাক্য তৈরির Interactive ইঞ্জিন।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/academy-labs?category=tenses" className="mt-5 inline-flex items-center justify-between text-xs font-black text-indigo-700 hover:underline">
                <span>Tense Sheet-সমূহ দেখুন</span> <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl bg-[#f8fafc] border border-slate-200 hover:border-rose-400 p-6 transition flex flex-col justify-between">
              <div>
                <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase">🛡️ 23 Modal Sheets</span>
                <h3 className="text-lg font-black text-slate-900 mt-3">২২টি Modal Verbs Encyclopedia</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Should have, Would rather, Had better, Be supposed to সহ সকল Modal-এর সহজ বাংলা অনুশীলন।
                </p>
              </div>
              <Link href="/dashboard/spoken-english/academy-labs?category=modals" className="mt-5 inline-flex items-center justify-between text-xs font-black text-rose-700 hover:underline">
                <span>Modal Lab-সমূহ দেখুন</span> <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/dashboard/spoken-english/academy-labs"
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm px-8 py-4 transition shadow-lg"
            >
              <span>সকল ৪৮টি Academy Lab ও PDF Sheet দেখুন</span>
              <span className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">All 48</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ORGANIZED COMPLETE TOOLS DIRECTORY (NO DUPLICATES) */}
      <section className="py-12 sm:py-20 bg-[#f8fafc] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Spoken Tools */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase">
                  Spoken Ecosystem
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  স্পোকেন English ও Fluency টুলস
                </h2>
              </div>
              <Link href="/dashboard/spoken-english" className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1">
                সম্পূর্ণ স্পোকেন হাব <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {spokenTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{tool.icon}</span>
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${tool.badgeColor}`}>
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-emerald-700 transition">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{tool.desc}</p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-emerald-700 flex items-center gap-1">
                    Practice করুন <ArrowRight size={13} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* IELTS Tools */}
          <div id="ielts-portal">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full uppercase">
                  IELTS AI Suite
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  IELTS প্রস্তুতি ও এআই ইভ্যালুয়েটর
                </h2>
              </div>
              <Link href="/dashboard" className="text-xs font-black text-indigo-700 hover:underline flex items-center gap-1">
                সম্পূর্ণ IELTS হাব <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ieltsTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{tool.icon}</span>
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${tool.badgeColor}`}>
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-700 transition">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{tool.desc}</p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-indigo-700 flex items-center gap-1">
                    শুরু করুন <ArrowRight size={13} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PREMIUM COURSES SECTION */}
      <section id="premium-courses" className="py-12 sm:py-20 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="bg-amber-100 text-amber-800 border border-amber-200 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 mb-3">
              <Crown size={14} />
              {settings.coursesSection?.badge || "PREMIUM COURSES"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {settings.coursesSection?.title || "আমাদের জনপ্রিয় Course-সমূহ"}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
              {settings.coursesSection?.subtitle || "আপনার লক্ষ্য অনুযায়ী সঠিক মেন্টরশিপ বা বুটক্যাম্প Course নির্বাচন করুন"}
            </p>
          </div>

          <div className="mb-8 rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-emerald-950 text-white p-5 sm:p-7 shadow-lg border border-indigo-900/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 text-[10px] sm:text-xs font-black text-white uppercase tracking-wider mb-2">
                🔥 নতুন Batch: ২১ জানুয়ারি ২০২৭ · ৫০% ছাড়
              </span>
              <h3 className="text-lg sm:text-2xl font-black leading-snug">
                English Reading &amp; Pronunciation Full Course (Phonics · Phonetics · 44 IPA · Book Reading)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                নিয়মিত ফি <span className="line-through text-slate-400">৳৩,০০০</span> · ৫০% ছাড়ে মাত্র{' '}
                <strong className="text-emerald-300 text-base">৳১,৫০০ টাকা</strong> — সরাসরি Online Payment ও Admission ফর্ম চালু হয়েছে।
              </p>
            </div>
            <Link
              href="/courses/reading-pronunciation"
              className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-5 py-3 text-xs sm:text-sm shadow-md transition"
            >
              ভর্তি ও বিস্তারিত দেখুন <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {(settings.coursesSection?.items || []).map((course, idx) => (
              <div
                key={course.id || idx}
                className="bg-white border border-slate-200 hover:border-emerald-300 rounded-[28px] overflow-hidden shadow-md hover:shadow-xl transition flex flex-col"
              >
                <div className="aspect-video w-full relative overflow-hidden bg-slate-100">
                  {idx === 0 && (
                    <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-xl uppercase z-10 shadow">
                      Best Value
                    </div>
                  )}
                  <img
                    src={
                      course.id === 'oxford3000-mastery' && (!course.image || course.image.includes('wp-content'))
                        ? '/images/oxford-vocabulary.png?v=2'
                        : course.image === '/images/ielts.png'
                          ? '/images/ielts.png?v=2'
                          : course.image === '/images/bootcamp.png'
                            ? '/images/bootcamp.png?v=2'
                            : course.image || '/images/bootcamp.png?v=2'
                    }
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 sm:p-7 flex flex-col flex-1">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded border border-emerald-200 w-fit mb-2">
                    Premium
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mb-2 leading-snug">{course.title}</h3>
                  <p className="text-sm text-slate-600 mb-6 flex-1 leading-relaxed">{course.subtitle}</p>
                  <div className="flex items-end justify-between mb-5">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Course Fee</p>
                      <div className="flex items-center gap-2">
                        {course.originalPrice && (
                          <span className="line-through text-sm text-slate-400">৳{course.originalPrice}</span>
                        )}
                        <span className="text-3xl font-black text-emerald-600">৳{course.price}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={course.url || "/courses"}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl text-sm font-black transition"
                  >
                    Explore Course <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Quick links to all courses & books */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-bold text-slate-800 transition"
            >
              সকল Course দেখুন <ArrowRight size={15} />
            </Link>
            <Link
              href="/books"
              className="inline-flex items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-6 py-3 text-sm font-bold text-indigo-800 transition"
            >
              <Library size={16} /> আমাদের বই সম্ভার দেখুন
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      {faqs.length > 0 && (
        <section className="py-12 sm:py-20 bg-[#f8fafc]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3 tracking-tight">Frequently Asked Questions</h2>
              <p className="text-slate-500 text-sm">আমাদের প্ল্যাটফর্ম ও Course সম্পর্কে সাধারণ কিছু প্রশ্নের উত্তর।</p>
            </div>
            <div className="space-y-4">
              {faqs.map((faq: any, i: number) => (
                <div key={i} className="p-4 sm:p-6 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                  <h4 className="text-base font-black text-slate-900 mb-2">{faq.q}</h4>
                  <p className="text-slate-600 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
