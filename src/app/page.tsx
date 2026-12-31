import { getHomepageSettings } from "../lib/homepageSettings";
import { resolveCourseImage } from "../lib/homepageTypes";
import { getDynamicPageContent } from "../lib/dynamicPages";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Crown,
  GraduationCap,
  Library,
  MessageSquare,
  Mic,
  Phone,
  Sparkles,
  SpellCheck,
  Zap,
} from "lucide-react";

export const revalidate = 60;

interface PillarLinkItem {
  label: string;
  sub: string;
  href: string;
}

interface PillarCardConfig {
  id: string;
  step: string;
  title: string;
  tagline: string;
  href: string;
  ctaText: string;
  topBar: string;
  border: string;
  iconBg: string;
  badge: string;
  itemHover: string;
  ctaBtn: string;
  icon: "book" | "mic" | "grammar" | "ielts";
  links: PillarLinkItem[];
}

const FOUR_PILLARS: PillarCardConfig[] = [
  {
    id: "starter",
    step: "STEP 1 · শূন্য থেকে",
    title: "Starter ৩-প্যাকেজ হাব",
    tagline: "Phonics ৪ বই, ৪৪ IPA Phonetics ও How to Read English",
    href: "/starter",
    ctaText: "Starter ৩-প্যাকেজ দেখুন",
    topBar: "bg-red-600",
    border: "border-red-200/90 hover:border-red-400",
    iconBg: "bg-gradient-to-br from-red-600 to-rose-600",
    badge: "bg-red-50 text-red-700 border-red-200",
    itemHover: "hover:bg-red-50/80 hover:border-red-300",
    ctaBtn: "bg-red-600 hover:bg-red-700 text-white",
    icon: "book",
    links: [
      { label: "Phonics ৪-বই ডিজিটাল প্যাক", sub: "২৭০ পৃষ্ঠা · ১,৩৫০+ Audio · ৳১৯৯", href: "/dashboard/spoken-english/phonics-books" },
      { label: "Phonetics: ৪৪ ব্রিটিশ IPA মাস্টার", sub: "3D মুখ চিত্র, ৮৮০ শব্দ ও ৫ গেম · ৳১৯৯", href: "/dashboard/ipa-phonetics" },
      { label: "How to Read English (২৪ অধ্যায়)", sub: "Reading কৌশল, UK/US ও ২০০ বাক্য · ৳১৪৯", href: "/dashboard/books/how-to-read-english" },
      { label: "Starter ৩-ইন-১ কম্বো (১৪৮৳ ছাড়)", sub: "তিনটি প্যাকেজ একসাথে মাত্র ৳৩৯৯ Lifetime", href: "/starter" },
    ],
  },
  {
    id: "spoken",
    step: "STEP 2 · কথা বলা",
    title: "Spoken English Hub",
    tagline: "১০০ ইউনিট, ৯/১২ Tense ও ৪৮+ কথা বলার ল্যাব",
    href: "/dashboard/spoken-english",
    ctaText: "স্পোকেন হাবে যান",
    topBar: "bg-emerald-600",
    border: "border-emerald-200/90 hover:border-emerald-400",
    iconBg: "bg-gradient-to-br from-emerald-600 to-teal-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    itemHover: "hover:bg-emerald-50/80 hover:border-emerald-300",
    ctaBtn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    icon: "mic",
    links: [
      { label: "১০০ Unit + ৫০০ সহজ বাক্য", sub: "A1 থেকে C1 পথ", href: "/dashboard/spoken-english" },
      { label: "১ শব্দে ৯/১২ Tense SVO", sub: "দ্রুত Tense মনে রাখা", href: "/dashboard/spoken-english?tab=tense" },
      { label: "Causative ও Spoken Passive", sub: "৮ সেশন + ৫০ টেস্ট", href: "/dashboard/spoken-english/causative-verbs" },
      { label: "৫০ Roleplay ও Headway Audio", sub: "বাস্তব কথোপকথন", href: "/dashboard/spoken-english/conversations" },
    ],
  },
  {
    id: "grammar",
    step: "STEP 3 · সম্পূর্ণ গ্রামার",
    title: "Grammar Mastery Hub",
    tagline: "৮৫ লেকচার, ১৪৫ ইউনিট বই, ১,১০০+ কুইজ ও PDF",
    href: "/dashboard/grammar",
    ctaText: "সব Grammar দেখুন",
    topBar: "bg-slate-900",
    border: "border-indigo-200/90 hover:border-indigo-400",
    iconBg: "bg-gradient-to-br from-slate-900 to-indigo-800",
    badge: "bg-indigo-50 text-indigo-800 border-indigo-200",
    itemHover: "hover:bg-indigo-50/80 hover:border-indigo-300",
    ctaBtn: "bg-slate-900 hover:bg-indigo-800 text-white",
    icon: "grammar",
    links: [
      { label: "৮৫ লেকচার + ১৪৫ ইউনিট বই", sub: "১০ সম্পূর্ণ কোর্স", href: "/dashboard/grammar/editions" },
      { label: "Preposition ১০০ শিট + ৩D POS", sub: "ছবি দেখে শেখা", href: "/dashboard/spoken-english/preposition-sheets" },
      { label: "১,০০০ Quiz + ১০০ নং Live Exam", sub: "দুর্বলতা রিপোর্টসহ", href: "/dashboard/grammar-practice" },
      { label: "৭টি PDF ও AI Grammar Checker", sub: "ভুলের বাংলা ব্যাখ্যা", href: "/dashboard/grammar?tab=ai" },
    ],
  },
  {
    id: "ielts",
    step: "STEP 4 · Band 7.5+",
    title: "IELTS AI Workspace",
    tagline: "Cambridge 9–20, ১০ ফুল মক টেস্ট ও AI স্কোরিং",
    href: "/dashboard",
    ctaText: "IELTS ওয়ার্কস্পেস খুলুন",
    topBar: "bg-rose-600",
    border: "border-violet-200/90 hover:border-violet-400",
    iconBg: "bg-gradient-to-br from-violet-700 to-indigo-700",
    badge: "bg-violet-50 text-violet-800 border-violet-200",
    itemHover: "hover:bg-violet-50/80 hover:border-violet-300",
    ctaBtn: "bg-violet-700 hover:bg-violet-800 text-white",
    icon: "ielts",
    links: [
      { label: "Cambridge 9–20 (Listening & Reading)", sub: "৪৮ অফিশিয়াল টেস্ট", href: "/dashboard" },
      { label: "১০টি Full Mock Tests", sub: "রিয়েল এক্সাম টাইমার", href: "/dashboard/mock" },
      { label: "AI Writing & Speaking Evaluator", sub: "তাৎক্ষণিক Band Score", href: "/dashboard/writing" },
      { label: "IELTS Grammar ও Paraphrase", sub: "Band 7+ বাক্য গঠন", href: "/dashboard?tab=grammar" },
    ],
  },
];

const QUICK_TOOLS_GROUPS = [
  {
    groupTitle: "শুরু, উচ্চারণ ও শব্দ ভান্ডার (ক্লিক করেই খুলুন)",
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    highlightHover: "hover:border-emerald-500 hover:bg-emerald-50/50",
    items: [
      { icon: "🔤", title: "Starter ৩-প্যাকেজ হাব", tag: "Phonics + IPA + Reading", href: "/starter" },
      { icon: "🇺🇸", title: "American Pronunciation", tag: "১১০ মডিউল + MP3/Video", href: "/dashboard/american-pronunciation" },
      { icon: "📖", title: "Oxford 3000™ Audio App", tag: "৩০০০ শব্দ + IPA", href: "/3000-words" },
      { icon: "⚡", title: "৫০০ Verbs + ৩D POS ল্যাব", tag: "শব্দ চেনার জাদু", href: "/dashboard/spoken-english/pos-mastery" },
      { icon: "💡", title: "বাক্য গঠনের ২৪ সূত্র", tag: "দ্রুত বাক্য মেকার", href: "/dashboard/spoken-english/patterns" },
      { icon: "🎙️", title: "১-মিনিট Solo Speech Jam", tag: "ভয় ছাড়া Speaking", href: "/dashboard/spoken-english/solo-speech" },
      { icon: "🎧", title: "Headway Dictation Audio", tag: "ব্রিটিশ শ্যাডোয়িং", href: "/dashboard/spoken-english/headway" },
      { icon: "🧪", title: "সকল ৪৮+ Academy Labs", tag: "Tense, Modal, Dialogue", href: "/dashboard/spoken-english/academy-labs" },
    ],
  },
  {
    groupTitle: "গ্রামার ও IELTS এক্সাম (ক্লিক করেই খুলুন)",
    accent: "text-red-700 bg-red-50 border-red-200",
    highlightHover: "hover:border-red-500 hover:bg-red-50/40",
    items: [
      { icon: "📘", title: "৮৫ লেকচার Grammar Portal", tag: "১০ সম্পূর্ণ কোর্স", href: "/dashboard/grammar/editions?edition=portal" },
      { icon: "📗", title: "Grammar in Use (১৪৫ ইউনিট)", tag: "সম্পূর্ণ ডিজিটাল বই", href: "/dashboard/grammar/editions?edition=giu" },
      { icon: "🖼️", title: "Preposition ১০০ শিট + PDF", tag: "রঙিন A4 ভিজ্যুয়াল", href: "/dashboard/spoken-english/preposition-sheets" },
      { icon: "🔄", title: "Spoken Passive & Causative", tag: "Make/Have/Get-Passive", href: "/dashboard/spoken-english/passive-voice" },
      { icon: "🏆", title: "১০০ নম্বরের Tenses/Modals Exam", tag: "৩০ মি. লাইভ পরীক্ষা", href: "/dashboard/spoken-english/online-test" },
      { icon: "🔁", title: "IELTS Paraphrase Master", tag: "Band 7–9 ভোকাবুলারি", href: "/dashboard/paraphrase" },
      { icon: "🎤", title: "AI Speaking Simulator", tag: "IELTS Part 1–3", href: "/dashboard/speaking" },
      { icon: "📈", title: "IELTS Band Predictor", tag: "স্কোর ও অ্যানালাইসিস", href: "/dashboard/band-predictor" },
    ],
  },
];

function PillarIcon({ kind }: { kind: PillarCardConfig["icon"] }) {
  if (kind === "book") return <BookOpen size={22} />;
  if (kind === "mic") return <Mic size={22} />;
  if (kind === "grammar") return <SpellCheck size={22} />;
  return <GraduationCap size={22} />;
}

export default async function HomePage() {
  const settings = await getHomepageSettings();
  const faqData = await getDynamicPageContent("FAQ_SETTINGS");
  const faqs = faqData?.faqs || [];

  const noticeText =
    settings.noticeText ||
    "📢 নোটিশ: ফ্রি Level Test দিয়ে নিজের লেভেল জানুন, নতুন How to Read English (৳৪৫০) বই + ফ্রি Audio প্যাক ও সম্পূর্ণ Grammar Hub ব্যবহার করুন!";

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 font-sans selection:bg-red-600 selection:text-white">
      {/* Top Flash News & Direct Contact Bar */}
      <div className="bg-slate-950 text-slate-200 text-[11px] px-3 sm:px-4 py-2 border-b border-red-900/40 overflow-x-clip">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 overflow-hidden w-full min-w-0 md:w-auto flex-1">
            <span className="bg-red-600 text-white font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0 flex items-center gap-1 shadow-2xs">
              <Zap size={10} className="animate-pulse" />
              Live Notice
            </span>
            <div className="overflow-hidden whitespace-nowrap min-w-0 flex-1">
              <p className="animate-marquee inline-block font-semibold tracking-wide">
                {noticeText}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 flex-shrink-0 font-bold">
            <a
              href={`tel:${settings.contact?.hotlinePhone || "01714740430"}`}
              className="hover:text-white transition flex items-center gap-1"
            >
              <Phone size={11} className="text-red-400" />
              {settings.contact?.hotlinePhone || "01714740430"}
            </a>
            <span className="text-slate-700">|</span>
            <a
              href={`https://wa.me/88${settings.contact?.whatsappNumber || "01714740430"}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-300 transition flex items-center gap-1 text-emerald-400"
            >
              <MessageSquare size={11} />
              WhatsApp: {settings.contact?.hotlinePhone || "01714740430"}
            </a>
          </div>
        </div>
      </div>

      {/* Unified Site Navbar */}
      <Navbar />

      {/* PRO HERO SECTION — DEEP NAVY + CRIMSON RED IDENTITY */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#1a0810] to-[#2d0a16] text-white pt-6 sm:pt-9 pb-10 sm:pb-12">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/25 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-rose-600/15 rounded-full blur-[130px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 relative z-10 space-y-5 sm:space-y-6">
          {/* Compact Pro Hero Headline + Action Row */}
          <div className="text-center max-w-4xl mx-auto space-y-3.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-600/20 px-3.5 py-1 text-[11px] font-black text-red-100 shadow-xs">
              <Crown size={13} className="text-amber-300" />
              <span>{settings.hero?.badge || "LearnCare Academy · Starter · Spoken · Grammar · IELTS"}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.22]">
              {settings.hero?.title || "শূন্য থেকে ইংরেজি পড়া, বলা ও"}{" "}
              <span className="whitespace-nowrap bg-gradient-to-r from-red-400 via-amber-300 to-rose-300 bg-clip-text text-transparent">
                {settings.hero?.highlightText || "IELTS Band 7.5+"}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
              অক্ষর ও Phonics থেকে শুরু করে Spoken, Grammar ও IELTS — নিজের ধাপ বেছে নিয়ে সরাসরি শেখা ও প্র্যাকটিস শুরু করুন।
            </p>

            {/* Primary 1-Row Quick CTAs (No duplicates, no orphan wrap) */}
            <div className="pt-1 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/starter"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black shadow-lg shadow-red-950/50 transition active:scale-95"
              >
                <BookOpen size={15} />
                <span>শূন্য থেকে (Starter)</span>
              </Link>
              <Link
                href="/dashboard/spoken-english"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-slate-950 hover:bg-red-50 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black shadow-lg transition active:scale-95"
              >
                <Mic size={15} className="text-red-600" />
                <span>Spoken ও Grammar</span>
              </Link>
              <Link
                href="/book-reading/rich-dad-poor-dad"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black transition active:scale-95"
              >
                <Library size={15} className="text-amber-300" />
                <span>ফ্রি বই পড়া</span>
              </Link>
              <Link
                href="/dashboard/payment"
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-red-400/50 bg-red-600/25 hover:bg-red-600/40 text-red-100 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black transition active:scale-95"
              >
                <Compass size={15} className="text-amber-300" />
                <span>প্যাকেজ ও মূল্য</span>
              </Link>
            </div>
          </div>

          {/* 4 Balanced Metrics Covering Every Track */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 max-w-5xl mx-auto">
            {[
              { val: "৩টি প্যাক", lbl: "Phonics, IPA ও How to Read", href: "/starter" },
              { val: "১০০ + ৪৮", lbl: "Spoken ইউনিট ও প্র্যাকটিস ল্যাব", href: "/dashboard/spoken-english" },
              { val: "৮৫ + ১৪৫", lbl: "Grammar লেকচার ও ১,১০০+ Quiz", href: "/dashboard/grammar" },
              { val: "১২ + ১০", lbl: "Cambridge IELTS ও Mock Tests", href: "/dashboard" },
            ].map((stat) => (
              <Link
                key={stat.lbl}
                href={stat.href}
                className="group rounded-2xl border border-red-400/20 bg-white/5 hover:bg-red-600/15 hover:border-red-400/60 px-3.5 py-2.5 flex items-center justify-between gap-2 backdrop-blur-xs transition"
              >
                <div className="min-w-0">
                  <p className="text-base sm:text-xl font-black text-amber-300 leading-none">{stat.val}</p>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-200 mt-1 truncate">{stat.lbl}</p>
                </div>
                <ArrowUpRight size={15} className="text-red-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4 MAIN INTERACTIVE PILLARS (EVERY HIGHLIGHTED BULLET IS DIRECTLY CLICKABLE) */}
      <section id="services" className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 -mt-6 relative z-20 pb-8 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {FOUR_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className={`relative rounded-3xl border-2 ${pillar.border} bg-white shadow-md hover:shadow-xl transition overflow-hidden flex flex-col`}
            >
              <div className={`h-1.5 w-full ${pillar.topBar}`} />

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  {/* Card Header (Clickable to Pillar Root) */}
                  <Link href={pillar.href} className="group block space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`h-11 w-11 rounded-2xl ${pillar.iconBg} text-white flex items-center justify-center shadow-sm`}>
                        <PillarIcon kind={pillar.icon} />
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase ${pillar.badge}`}>
                        {pillar.step}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-900 group-hover:text-red-600 transition leading-snug">
                        {pillar.title}
                      </h2>
                      <p className="text-xs font-bold text-slate-500 mt-0.5 leading-snug">
                        {pillar.tagline}
                      </p>
                    </div>
                  </Link>

                  {/* 4 Highlighted Individually Clickable Quick-Links */}
                  <div className="space-y-1.5">
                    {pillar.links.map((item) => (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        className={`group/item rounded-xl border border-slate-200 bg-[#FAF9F6] ${pillar.itemHover} px-3 py-2 flex items-center justify-between gap-2 transition`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-900 truncate underline decoration-transparent group-hover/item:decoration-current underline-offset-2">
                            {item.label}
                          </p>
                          <p className="text-[10px] font-bold text-slate-500 truncate">{item.sub}</p>
                        </div>
                        <span className="text-red-600 font-black text-xs shrink-0 group-hover/item:translate-x-0.5 transition">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  href={pillar.href}
                  className={`inline-flex items-center justify-center gap-2 w-full rounded-xl py-2.5 px-4 text-xs font-black transition shadow-2xs ${pillar.ctaBtn}`}
                >
                  <span>{pillar.ctaText}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ONE-GLANCE POPULAR PACKAGES & PRICES STRIP (CRIMSON ACCENT) */}
      <section className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl border-2 border-red-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                🔥 এক নজরে জনপ্রিয় প্যাকেজসমূহ
              </span>
              <h2 className="text-base sm:text-xl font-black text-slate-900 mt-1">
                আপনার প্রয়োজন অনুযায়ী সঠিক প্যাকটি বেছে নিন (অটো আনলক)
              </h2>
            </div>
            <Link
              href="/dashboard/payment"
              className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-black transition inline-flex items-center gap-1.5"
            >
              সব প্যাকেজ ও ৩-মাস সেভার →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                badge: 'Lifetime · ৳১৪৮ ছাড়',
                title: 'Starter ৩-ইন-১ কম্বো',
                desc: 'Phonics ৪ বই + ৪৪ IPA + How to Read',
                price: '৳৩৯৯',
                old: '৳৫৪৭',
                href: '/dashboard/payment?plan=starter_combo',
                highlight: true,
              },
              {
                badge: 'Lifetime · ৫ প্যাক',
                title: 'Reading + Accent + ৩০০০',
                desc: 'Starter + American 110 + Oxford 3000',
                price: '৳৫৯৯',
                old: '৳৯৯৫',
                href: '/dashboard/payment?plan=accent_reading_bundle',
                highlight: false,
              },
              {
                badge: 'মাসিক / ৩-মাস সেভার',
                title: 'Spoken + Grammar Pro',
                desc: '১০০ ইউনিট + ৮৫ লেকচার + ১৪৫ বই',
                price: '৳১৯৯/মাস',
                old: '৳৩৯৯',
                href: '/dashboard/payment?plan=spoken',
                highlight: false,
              },
              {
                badge: 'IELTS + Spoken + AI',
                title: 'IELTS AI Complete',
                desc: 'Cambridge 9–20 + Mock + AI Tutor',
                price: '৳৪৯৯/মাস',
                old: '৳৯৯৯',
                href: '/dashboard/payment?plan=ielts_spoken',
                highlight: false,
              },
            ].map((pkg) => (
              <Link
                key={pkg.title}
                href={pkg.href}
                className={`group rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition ${
                  pkg.highlight
                    ? 'border-red-500 bg-red-50/60 hover:bg-red-50'
                    : 'border-slate-200 bg-[#FAF9F6] hover:border-red-400 hover:bg-white'
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                      pkg.highlight ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {pkg.badge}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1.5 group-hover:text-red-700">
                    {pkg.title}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-600 mt-0.5">{pkg.desc}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-red-600">{pkg.price}</span>
                    <span className="text-[11px] text-slate-400 line-through">{pkg.old}</span>
                  </div>
                  <span className="text-xs font-black text-red-700 group-hover:translate-x-0.5 transition">
                    আনলক →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: INTERACTIVE BOOK READING PRACTICE (FREE) */}
      <section id="book-reading" className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-10 scroll-mt-20">
        <div className="rounded-3xl bg-gradient-to-r from-[#23102E] via-[#4A1259] to-[#7F1D1D] text-white p-5 sm:p-7 shadow-lg border border-amber-400/35 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 text-white px-3 py-0.5 text-[10px] sm:text-xs font-black uppercase">
                🆕 নতুন সেকশন · এখন সম্পূর্ণ ফ্রি
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-amber-300/40 text-amber-200 px-3 py-0.5 text-[10px] sm:text-xs font-bold">
                🎧 ১,৪০১+ স্টুডিও Audio · ৪,৬০৯টি বাক্য
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black leading-snug">
              📖 Interactive Book Reading Studio: Rich Dad Poor Dad (বই পড়ে ইংরেজি ও IELTS শেখা)
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
              যেকোনো ইংরেজি বাক্যে ক্লিক করলেই সাথে সাথে পাবেন <strong>সহজ বাংলা ভাব</strong>, <strong>রঙিন Chunking (অংশ ভেঙে পড়া)</strong>, Vocabulary, Tense বিশ্লেষণ এবং Slow/Normal আসল অডিও!
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/book-reading/rich-dad-poor-dad"
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-5 py-3 text-xs sm:text-sm shadow-md transition"
            >
              ▶ ফ্রি পড়া শুরু করুন <ArrowRight size={15} />
            </Link>
            <Link
              href="/book-reading"
              className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-black px-4 py-3 text-xs sm:text-sm transition"
            >
              সব ফিচার দেখুন
            </Link>
          </div>
        </div>
      </section>

      {/* BOOKS & FREE DIGITAL PACKS SHOWCASE */}
      <section id="books" className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-10 sm:pb-12 scroll-mt-20">
        <div className="rounded-3xl border border-red-200/80 bg-white p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                🎁 প্রিন্টেড বই + ফ্রি Audio Digital Pack
              </span>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 mt-1">
                আমাদের প্রকাশিত বইসমূহ (সারা বাংলাদেশে কুরিয়ার)
              </h2>
            </div>
            <Link
              href="/books"
              className="rounded-xl bg-slate-900 hover:bg-red-600 text-white px-4 py-2 text-xs font-black transition inline-flex items-center gap-1.5"
            >
              সব বই দেখুন <ArrowRight size={14} />
            </Link>
          </div>

      {/* 4th Pillar QUICK TOOLS & IPA Card inside BOOKS SHOWCASE */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Book 0: IPA 44 Sounds & British Phonetics Master */}
            <Link
              href="/courses/ipa-phonetics-master"
              className="group rounded-2xl border-2 border-red-300 hover:border-red-600 bg-gradient-to-br from-red-50/70 via-white to-teal-50/40 p-4 flex items-center gap-3.5 transition shadow-2xs hover:shadow-md"
            >
              <img
                src="/ipa-master/assets/mouth_3d/anatomy_master.png"
                alt="IPA 44 Sounds Master Book"
                className="h-24 w-20 rounded-lg border border-red-200 bg-white p-1 shadow-sm shrink-0 object-contain group-hover:scale-105 transition"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <span className="inline-block rounded-full bg-red-600 text-white px-2 py-0.5 text-[10px] font-black">
                  ৳১৯৯ কোর্স · ৳৫৫০ বই
                </span>
                <h3 className="text-sm font-black text-slate-900 group-hover:text-red-700 leading-snug">
                  IPA 44 Sounds &amp; Phonetics
                </h3>
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2">
                  ৪৪টি 3D মুখ চিত্র, ৮৮০ শব্দ ও ৭৮ পৃষ্ঠার সম্পূর্ণ মাস্টার কোর্স।
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-red-700 pt-0.5">
                  ফ্রি ডেমো ও ভর্তি →
                </span>
              </div>
            </Link>
            {/* Book 1: How to Read English */}
            <Link
              href="/books/how-to-read-english"
              className="group rounded-2xl border-2 border-red-200 hover:border-red-500 bg-gradient-to-br from-amber-50/70 via-white to-red-50/40 p-4 flex items-center gap-3.5 transition shadow-2xs hover:shadow-md"
            >
              <img
                src="/images/how-to-read-cover.jpg"
                alt="How to Read English Cover"
                className="h-24 w-auto rounded-lg border border-red-200 shadow-sm shrink-0 object-cover group-hover:scale-105 transition"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <span className="inline-block rounded-full bg-red-600 text-white px-2 py-0.5 text-[10px] font-black">
                  ৳৪৫০ · ২৪ অধ্যায় + Audio
                </span>
                <h3 className="text-sm font-black text-slate-900 group-hover:text-red-700 leading-snug">
                  How to Read English
                </h3>
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2">
                  রিডিং, ৪৪ IPA ও নেটিভ উচ্চারণের সম্পূর্ণ বই + ফ্রি Digital Pack।
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-red-700 pt-0.5">
                  বিস্তারিত ও অর্ডার →
                </span>
              </div>
            </Link>

            {/* Book 2: Phonics 4-Book Combo */}
            <Link
              href="/books/phonics-4-books"
              className="group rounded-2xl border border-rose-200 hover:border-rose-500 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/40 p-4 flex items-center gap-3.5 transition shadow-2xs hover:shadow-md"
            >
              <img
                src="/phonics-assets/illustrations/cover_l1.png"
                alt="Phonics 4-Books Cover"
                className="h-24 w-auto rounded-lg border border-rose-200 shadow-sm shrink-0 object-cover group-hover:scale-105 transition"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <span className="inline-block rounded-full bg-rose-600 text-white px-2 py-0.5 text-[10px] font-black">
                  ৳১,৭০০ · ৪ বই (২৭০ পাতা)
                </span>
                <h3 className="text-sm font-black text-slate-900 group-hover:text-rose-700 leading-snug">
                  Phonics ৪-বই রঙিন কম্বো
                </h3>
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2">
                  ছাপানো ৪টি বই কিনলেই ১,৩৫০+ অডিও ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-rose-700 pt-0.5">
                  অর্ডার ও ফ্রি প্রিভিউ →
                </span>
              </div>
            </Link>

            {/* Book 3: Oxford 3000+ */}
            <Link
              href="/books/3000-words"
              className="group rounded-2xl border border-indigo-200 hover:border-indigo-500 bg-gradient-to-br from-indigo-50/60 via-white to-slate-50 p-4 flex items-center gap-3.5 transition shadow-2xs hover:shadow-md"
            >
              <img
                src="/book-cover.png"
                alt="Oxford 3000 Words Book"
                className="h-24 w-auto rounded-lg border border-indigo-200 shadow-sm shrink-0 object-cover group-hover:scale-105 transition"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <span className="inline-block rounded-full bg-indigo-700 text-white px-2 py-0.5 text-[10px] font-black">
                  ৳৪০০ · + Oxford App
                </span>
                <h3 className="text-sm font-black text-slate-900 group-hover:text-indigo-700 leading-snug">
                  শিখতেই হবে ৩০০০+ শব্দ
                </h3>
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2">
                  ৫০০ Verb, POS, Flashcard ও ভয়েস চেকসহ পূর্ণাঙ্গ ভোকাবুলারি।
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-indigo-700 pt-0.5">
                  বই ও অ্যাপ দেখুন →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* CLEAN HIGHLIGHTS DIRECTORY (NO CLUTTER, EVERY ITEM CLICKABLE) */}
      <section className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-12">
        <div className="grid lg:grid-cols-2 gap-5">
          {QUICK_TOOLS_GROUPS.map((grp) => (
            <div
              key={grp.groupTitle}
              className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4"
            >
              <span className={`inline-block rounded-full border px-3 py-1 text-xs font-black ${grp.accent}`}>
                {grp.groupTitle}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {grp.items.map((item) => (
                  <Link
                    key={item.href + item.title}
                    href={item.href}
                    className={`group rounded-2xl border border-slate-200 bg-[#FAF9F6] ${grp.highlightHover} p-3 flex items-center justify-between gap-2.5 transition`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-black text-slate-900 truncate underline decoration-transparent group-hover:decoration-current">
                          {item.title}
                        </p>
                        <p className="text-[10px] font-bold text-slate-500 truncate">{item.tag}</p>
                      </div>
                    </div>
                    <ArrowUpRight size={15} className="text-red-600 shrink-0 group-hover:translate-x-0.5 transition" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ONE-GLANCE OUR SERVICES BANNER (ALL COURSES, BOOKS & APPS IN 1 PAGE) */}
      <section className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-[#220911] to-red-900 text-white p-5 sm:p-7 shadow-lg border border-red-800/50 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              🌟 Our Services · এক পাতায় সম্পূর্ণ LearnCare Academy
            </span>
            <h2 className="text-lg sm:text-2xl font-black leading-snug">
              আমাদের সব কোর্স, বই, ল্যাব ও AI অ্যাপ একসাথে দেখুন
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Phonics, IPA 44, How to Read, American Pronunciation, Spoken 100 Units, Grammar, Oxford 3000 Android App, প্রিন্টেড বই ও IELTS AI — সবকিছুর বিস্তারিত ও মূল্য এক পেজে!
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-amber-50 text-red-700 font-black px-5 py-3 text-xs sm:text-sm shadow-md transition"
            >
              Our Services দেখুন <ArrowRight size={15} />
            </Link>
            <Link
              href="/dashboard/payment"
              className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black px-4 py-3 text-xs sm:text-sm border border-red-400/40 transition"
            >
              সব প্যাকেজ ও মূল্য
            </Link>
          </div>
        </div>
      </section>

      {/* FLAGSHIP COURSES SECTION */}
      <section id="premium-courses" className="py-10 sm:py-16 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 px-3 py-1 text-[11px] font-black uppercase">
                <Crown size={13} />
                {settings.coursesSection?.badge || "FEATURED COURSES"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
                {settings.coursesSection?.title || "আমাদের লাইভ ও প্রিমিয়াম কোর্সসমূহ"}
              </h2>
            </div>
            <div className="flex gap-2">
              <Link
                href="/courses"
                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-black text-slate-800 transition"
              >
                সকল কোর্স →
              </Link>
              <Link
                href="/study-plan"
                className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-black transition"
              >
                ৩০-দিনের রোডম্যাপ →
              </Link>
            </div>
          </div>

          {/* 3 Featured Courses — Compact Crimson Highlight + Realistic Faceless Cover Photos */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/courses/kids-english"
              className="group rounded-2xl border-2 border-red-300 hover:border-red-600 bg-[#FAF9F6] overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src="/images/kids-english-cover.jpg"
                    alt="Kids English Course"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white shadow">
                    🎨 নতুন · ৫–১৩ বছর
                  </span>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <span className="inline-block rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-[9px] font-black uppercase">
                    Phonics + Reading + Spoken
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 group-hover:text-red-700 leading-snug border-l-4 border-red-600 pl-2.5 bg-gradient-to-r from-red-50 to-transparent py-0.5 rounded-r-md transition">
                    Kids English Course
                  </h3>
                </div>
              </div>
              <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg sm:text-xl font-black text-red-600">৳৫,০০০</span>
                  <span className="line-through text-[11px] font-bold text-slate-400">৳৮,০০০</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-red-600 group-hover:bg-red-700 text-white font-black px-3 py-1.5 text-[11px] shadow-xs transition">
                  ভর্তি ও বিস্তারিত <ArrowRight size={12} />
                </span>
              </div>
            </Link>

            <Link
              href="/courses/reading-pronunciation"
              className="group rounded-2xl border-2 border-red-300 hover:border-red-600 bg-[#FAF9F6] overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src="/images/reading-pronunciation-cover.jpg"
                    alt="English Reading & Pronunciation Full Course"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white shadow">
                    🔥 ২১ জানু. নতুন ব্যাচ · ৫০% ছাড়
                  </span>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <span className="inline-block rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-[9px] font-black uppercase">
                    Live Batch · Phonics + 44 IPA
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 group-hover:text-red-700 leading-snug border-l-4 border-red-600 pl-2.5 bg-gradient-to-r from-red-50 to-transparent py-0.5 rounded-r-md transition">
                    English Reading &amp; Pronunciation Full Course
                  </h3>
                </div>
              </div>
              <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg sm:text-xl font-black text-red-600">৳১,৫০০</span>
                  <span className="line-through text-[11px] font-bold text-slate-400">৳৩,০০০</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-red-600 group-hover:bg-red-700 text-white font-black px-3 py-1.5 text-[11px] shadow-xs transition">
                  ভর্তি ও বিস্তারিত <ArrowRight size={12} />
                </span>
              </div>
            </Link>

            <Link
              href="/courses/american-pronunciation-practice"
              className="group rounded-2xl border-2 border-red-300 hover:border-red-600 bg-[#FAF9F6] overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src="/images/american-pronunciation-cover.jpg"
                    alt="American Pronunciation Practice Mastery"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-slate-950 shadow">
                    🇺🇸 ১১০ মডিউল · ৩ মডিউল ফ্রি
                  </span>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <span className="inline-block rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-[9px] font-black uppercase">
                    Audio + Video + AI Voice Check
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 group-hover:text-red-700 leading-snug border-l-4 border-red-600 pl-2.5 bg-gradient-to-r from-red-50 to-transparent py-0.5 rounded-r-md transition">
                    American Pronunciation Practice Mastery
                  </h3>
                </div>
              </div>
              <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg sm:text-xl font-black text-red-600">৳২৯৯</span>
                  <span className="line-through text-[11px] font-bold text-slate-400">৳১,২০০</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-red-600 group-hover:bg-red-700 text-white font-black px-3 py-1.5 text-[11px] shadow-xs transition">
                  ফ্রি ডেমো ও ভর্তি <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(settings.coursesSection?.items || []).map((course, idx) => {
              const imgSrc = resolveCourseImage(course.id, course.image);

              return (
                <Link
                  key={course.id || idx}
                  href={course.url || "/courses"}
                  className="group bg-[#FAF9F6] border-2 border-slate-200 hover:border-red-500 rounded-2xl p-3 shadow-2xs hover:shadow-lg transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="relative h-32 sm:h-36 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80">
                      {idx === 0 && (
                        <div className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase z-10 shadow">
                          🔥 Best Value
                        </div>
                      )}
                      <img
                        src={imgSrc}
                        alt={course.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-300"
                      />
                    </div>

                    <div className="px-0.5">
                      <h3 className="text-sm sm:text-base font-black text-slate-950 group-hover:text-red-700 leading-snug border-l-4 border-red-600 pl-2.5 bg-gradient-to-r from-red-50/80 to-transparent py-1 rounded-r-lg transition">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  <div className="px-0.5 flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg sm:text-xl font-black text-red-600">৳{course.price}</span>
                      {course.originalPrice && (
                        <span className="line-through text-[11px] font-bold text-slate-400">৳{course.originalPrice}</span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 bg-slate-900 group-hover:bg-red-600 text-white px-3 py-1.5 rounded-xl text-[11px] font-black transition">
                      কোর্স দেখুন <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      {faqs.length > 0 && (
        <section className="py-10 sm:py-14 bg-[#FAF9F6]">
          <div className="max-w-4xl mx-auto px-3.5 sm:px-6">
            <div className="text-center mb-7">
              <h2 className="text-xl sm:text-3xl font-black text-slate-900">সাধারণ প্রশ্ন ও উত্তর (FAQ)</h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq: any, i: number) => (
                <div key={i} className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                  <h4 className="text-sm sm:text-base font-black text-slate-900 mb-1.5">{faq.q}</h4>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{faq.a}</p>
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
