"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Loader2, 
  FileText, 
  ClipboardCheck, 
  ShieldCheck, 
  MessageSquare, 
  Share2, 
  TrendingUp, 
  ArrowRight,
  Sparkles
} from "lucide-react";

export default function Home() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      router.push("/dashboard");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0f9f7d] mx-auto mb-4" />
          <p className="text-slate-500 text-sm font-semibold">Initializing Grader Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-800 font-sans antialiased">
      {/* Navbar */}
      <nav className="w-full bg-white border-b border-slate-100 px-6 md:px-16 py-4 flex items-center justify-between sticky top-0 z-50">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="bg-[#0f9f7d] text-white rounded-lg p-1.5 flex items-center justify-center shadow-xs">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">GradeGenie</span>
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center">
          <Link 
            href="/login" 
            className="text-sm font-bold text-slate-600 hover:text-slate-900 mr-6 transition-colors"
          >
            Log in
          </Link>
          <Link 
            href="/login?mode=register" 
            className="bg-[#0f9f7d] hover:bg-[#0c8568] text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md hover:shadow-[#0f9f7d]/20 active:scale-[0.98]"
          >
            Sign up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 pt-16 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Hero Content */}
        <div className="flex flex-col justify-center animate-slideup">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#0f9f7d] tracking-tight leading-tight">
            Meet Your New AI<br />Teaching Partner.
          </h1>
          <p className="text-slate-500 font-medium text-base md:text-lg mt-6 leading-relaxed max-w-xl">
            GradeGenie is your AI copilot, designed to empower you to design engaging courses, deliver personalized feedback, and improve student outcomes&mdash;all while reclaiming your time.
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link 
              href="/login?mode=register"
              className="bg-[#0f9f7d] hover:bg-[#0c8568] text-white font-bold text-base px-6 py-3.5 rounded-xl transition-all shadow-md shadow-[#0f9f7d]/10 hover:shadow-lg hover:shadow-[#0f9f7d]/25 active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <span>Start Your Free, Effortless Teaching Journey</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <button
              onClick={() => alert("Please sign up or log in to see GradeGenie in action.")}
              className="border border-slate-200 hover:border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-bold text-base px-6 py-3.5 rounded-xl transition-all active:scale-[0.99]"
            >
              See GradeGenie in Action
            </button>
          </div>

          {/* Highlights */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
            <div className="border-l-2 border-[#0f9f7d] pl-4">
              <p className="text-slate-600 font-semibold text-xs md:text-sm leading-snug">
                Unlock all features with 30 free credits&mdash;cancel anytime.
              </p>
            </div>
            <div className="border-l-2 border-[#0f9f7d] pl-4">
              <p className="text-slate-600 font-semibold text-xs md:text-sm leading-snug">
                Reclaim 15+ hours each week.
              </p>
            </div>
            <div className="border-l-2 border-[#0f9f7d] pl-4">
              <p className="text-slate-600 font-semibold text-xs md:text-sm leading-snug">
                Elevate student success and rediscover your passion for education.
              </p>
            </div>
          </div>
        </div>

        {/* Right Hero Visual (Browser Mockup) */}
        <div className="w-full max-w-xl mx-auto lg:ml-auto animate-slideup">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden">
            {/* Browser Header Bar */}
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center">
              {/* Fake buttons */}
              <div className="flex gap-1.5 mr-4">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              </div>
              {/* Fake tab/address */}
              <div className="flex-1 text-center text-xs font-semibold text-slate-400 select-none mr-12">
                GradeGenie Dashboard
              </div>
            </div>

            {/* Browser Content */}
            <div className="p-6 space-y-6 bg-white">
              {/* Automate Card */}
              <div className="border border-slate-100/80 rounded-xl p-5 bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm md:text-base">
                    Automate grading with AI
                  </h3>
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-xs text-slate-500 font-semibold mt-1">
                  Grade in bulk using AI that mirrors your unique teaching style.
                </p>

                {/* Progress bar timeline indicator */}
                <div className="flex items-center justify-between w-full mt-5 px-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0f9f7d] shadow-xs"></div>
                  <div className="flex-1 h-0.5 bg-[#0f9f7d] mx-1"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0f9f7d] shadow-xs"></div>
                  <div className="flex-1 h-0.5 bg-slate-100 mx-1"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                  <div className="flex-1 h-0.5 bg-slate-100 mx-1"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                </div>
              </div>

              {/* Stats Cards Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-xs">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Time Saved
                  </span>
                  <span className="block text-xl md:text-2xl font-black text-[#0f9f7d] mt-1.5 leading-none">
                    15+ hrs
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-500 mt-1">
                    per week
                  </span>
                </div>

                <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-xs">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Feedback Quality
                  </span>
                  <span className="block text-xl md:text-2xl font-black text-[#0f9f7d] mt-1.5 leading-none">
                    Personalized
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-500 mt-1">
                    higher-quality
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflows / Features Section */}
      <section className="bg-white py-20 border-t border-slate-100/50">
        <div className="max-w-7xl mx-auto px-6 md:px-16 text-center">
          {/* Key Features Pill */}
          <div className="inline-block bg-emerald-50 border border-emerald-100 text-[#0f9f7d] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Key Features
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0f9f7d] tracking-tight">
            AI-Powered Academic Workflows
          </h2>
          <p className="text-slate-500 font-semibold text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed">
            GradeGenie streamlines the entire academic process from curriculum design to student feedback, making your teaching experience more rewarding.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 text-left">
            {[
              {
                title: "AI Syllabus Generator",
                desc: "Craft tailored grading criteria in seconds, so you can devote energy to mentoring students and fostering their growth.",
                icon: <FileText className="w-6 h-6 text-[#0f9f7d]" />
              },
              {
                title: "Assignment Generator",
                desc: "Design effective assignments with clear instructions, requirements, and expectations.",
                icon: <ClipboardCheck className="w-6 h-6 text-[#0f9f7d]" />
              },
              {
                title: "AI Grading Assistant",
                desc: "GradeGenie's AI detection identifies atypical patterns, giving you insights to uphold your institution's standards and integrity.",
                icon: <ShieldCheck className="w-6 h-6 text-[#0f9f7d]" />
              },
              {
                title: "Student Feedback Portal",
                desc: "Deliver targeted, actionable feedback with AI-powered insights&mdash;helping students grow while saving you time.",
                icon: <MessageSquare className="w-6 h-6 text-[#0f9f7d]" />
              },
              {
                title: "LMS Integration",
                desc: "Seamlessly connect with Moodle, Canvas, and Google Classroom for grades and assignments.",
                icon: <Share2 className="w-6 h-6 text-[#0f9f7d]" />
              },
              {
                title: "Analytics Dashboard",
                desc: "Track student progress, identify learning gaps, and measure teaching effectiveness.",
                icon: <TrendingUp className="w-6 h-6 text-[#0f9f7d]" />
              }
            ].map((feature, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-emerald-100 hover:shadow-md transition-all duration-300 flex flex-col items-center md:items-start text-center md:text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-500 font-semibold text-xs md:text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
