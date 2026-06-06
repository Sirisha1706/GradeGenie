"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Loader2, ShieldCheck, Zap, BookOpen, Shield, Sparkles, Check } from "lucide-react";
import { API_BASE_URL } from "@/config";

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    const user = localStorage.getItem("user");
    if (user) {
      router.push("/dashboard");
    }

    // Check mode from URL
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get("mode");
      if (modeParam === "register" || modeParam === "signup") {
        setIsLogin(false);
      }
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const body = isLogin ? { email, password } : { email, password, name };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      if (isLogin) {
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/dashboard");
      } else {
        // After successful registration, auto-login
        const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const loginData = await loginResponse.json();
        if (loginResponse.ok) {
          localStorage.setItem("user", JSON.stringify(loginData.user));
          router.push("/dashboard");
        } else {
          setIsLogin(true);
          setError("Account created! Please sign in.");
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#f8fafc] text-slate-900 font-sans transition-colors duration-500">
      {/* Left Panel: Branding & Marketing */}
      <div className={`w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-100/50 transition-colors duration-500 ${isLogin ? "bg-[#ecfdf5]" : "bg-[#f8fafc]"}`}>
        {/* Logo (only shown on the left in Login Mode) */}
        {isLogin ? (
          <div className="flex items-center gap-2 mb-8 md:mb-0 animate-slideup">
            <div className="bg-[#0f9f7d] text-white rounded-lg p-1.5 flex items-center justify-center shadow-xs">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">GradeGenie</span>
          </div>
        ) : (
          <div className="hidden md:block h-8"></div> // Spacer to keep layout balanced
        )}

        {/* Content */}
        <div className="max-w-xl my-auto py-8 md:py-0">
          {isLogin ? (
            /* Login Welcome Content */
            <div className="space-y-6 animate-slideup">
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Welcome back to GradeGenie
              </h1>
              <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed">
                The AI-powered grading assistant that saves teachers 5+ hours every week.
              </p>

              {/* Login Feature List */}
              <div className="space-y-4 pt-2">
                {[
                  "Grade assignments in minutes, not hours",
                  "Provide detailed feedback automatically",
                  "Used by 10,000+ educators in 500+ schools"
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-slate-700 font-semibold text-sm md:text-base">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white border border-emerald-200 text-[#0f9f7d] flex items-center justify-center shadow-xs">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              {/* Login Testimonial Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100/50 mt-10 flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#ecfdf5] border border-emerald-100 flex items-center justify-center flex-shrink-0 shadow-xs">
                  <svg className="w-6 h-6 text-[#0f9f7d]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                    &ldquo;GradeGenie has transformed my teaching workflow. I can focus on what matters most &ndash; teaching!&rdquo;
                  </p>
                  <p className="text-slate-500 text-xs md:text-sm mt-2 font-medium">
                    &mdash; Sarah Johnson, High School English Teacher
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Register Welcome Content */
            <div className="space-y-6 animate-slideup">
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Unlock Effortless Teaching with Your AI Assistant
              </h1>
              <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed">
                Join a community of educators who are transforming their classrooms with the power of AI.
              </p>

              {/* Register Feature List */}
              <div className="space-y-5 pt-2">
                {[
                  {
                    title: "Reclaim Your Time",
                    desc: "Automate tedious tasks and focus on what you love: connecting with students.",
                    icon: <Zap className="w-5 h-5 text-[#0f9f7d]" />
                  },
                  {
                    title: "Elevate Student Success",
                    desc: "Provide personalized feedback that fosters growth and understanding.",
                    icon: <BookOpen className="w-5 h-5 text-[#0f9f7d]" />
                  },
                  {
                    title: "Maintain Academic Integrity",
                    desc: "Confidently uphold standards with advanced AI and plagiarism detection.",
                    icon: <Shield className="w-5 h-5 text-[#0f9f7d]" />
                  }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-start text-sm md:text-base">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100/50 text-[#0f9f7d] flex items-center justify-center shadow-xs">
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm md:text-base">{item.title}</h3>
                      <p className="text-slate-500 text-xs md:text-sm mt-1 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Register Testimonial Quote */}
              <div className="pt-6 border-t border-slate-100 max-w-lg">
                <p className="text-slate-700 italic font-semibold text-sm md:text-base leading-relaxed">
                  &ldquo;GradeGenie has given me back my evenings and weekends! I'm more present for my students and my family.&rdquo;
                </p>
                <p className="text-slate-500 text-xs md:text-sm mt-2 font-semibold">
                  &mdash; Sarah Johnson, High School English Teacher
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-slate-500 text-xs mt-8 md:mt-0 font-medium">
          &copy; 2026 GradeGenie. All rights reserved.
        </div>
      </div>

      {/* Right Panel: Form Card */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-white md:bg-[#f8fafc] transition-colors duration-500">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-md md:border border-slate-100/80 animate-slideup">
          {/* Logo inside card (only in Register Mode) */}
          {!isLogin && (
            <div className="flex justify-center items-center gap-2 mb-5 animate-slideup">
              <div className="bg-[#0f9f7d] text-white rounded-lg p-1.5 flex items-center justify-center shadow-xs">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">GradeGenie</span>
            </div>
          )}

          {/* Form Header */}
          <div className="text-center mb-6">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              {isLogin ? "Log in to your account" : "Start Your Effortless Teaching Journey"}
            </h2>
            <p className="text-slate-500 text-xs md:text-sm mt-1.5 font-semibold">
              {isLogin ? "Enter your credentials to access your dashboard" : "Get 30 AI grading credits to experience the GradeGenie difference"}
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl mb-6 font-semibold animate-pulse">
              {error}
            </div>
          )}

          {/* Social Sign In / Up */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => alert("Social login is not configured in this demo.")}
              className="flex items-center justify-center py-2.5 px-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer bg-white"
            >
              <svg className="w-4 h-4 mr-2 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Google
            </button>
            <button
              type="button"
              onClick={() => alert("Social login is not configured in this demo.")}
              className="flex items-center justify-center py-2.5 px-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer bg-white"
            >
              <svg className="w-4 h-4 mr-2 flex-shrink-0" viewBox="0 0 23 23">
                <path fill="#F25022" d="M1 1h10v10H1z" />
                <path fill="#7FBA00" d="M12 1h10v10H12z" />
                <path fill="#00A4EF" d="M1 12h10v10H1z" />
                <path fill="#FFB900" d="M12 12h10v10H12z" />
              </svg>
              Microsoft
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative px-3 bg-white text-xs font-semibold text-slate-400 uppercase tracking-wider">
              or continue with
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="John Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                {isLogin ? "Email" : "Work or .edu email"}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder={isLogin ? "m@example.com" : "john@edu.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">Password</label>
                {isLogin && (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Please use: 'securepassword' as the password.");
                    }}
                    className="text-xs font-semibold text-[#0f9f7d] hover:underline"
                  >
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                />
              </div>
              {!isLogin && (
                <p className="text-[11px] text-slate-400 mt-1 font-semibold">
                  Password must be at least 8 characters
                </p>
              )}
            </div>

            {/* Trial Feature Box (only in Register Mode) */}
            {!isLogin && (
              <div className="bg-emerald-50/50 border border-emerald-100/50 p-4 rounded-xl space-y-2.5 text-xs md:text-sm text-slate-700 mt-4 animate-slideup">
                <div className="flex items-center gap-1.5 font-bold text-[#0f9f7d]">
                  <Sparkles className="w-4 h-4 flex-shrink-0" />
                  <span>Your 3-day trial empowers you with:</span>
                </div>
                <div className="space-y-1.5 font-semibold pl-1">
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0f9f7d] mt-0.5 flex-shrink-0" strokeWidth={3} />
                    <span><strong>30 grading credits</strong> to streamline your assessment workflow</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0f9f7d] mt-0.5 flex-shrink-0" strokeWidth={3} />
                    <span>Complete access to all teaching enhancement tools</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0f9f7d] mt-0.5 flex-shrink-0" strokeWidth={3} />
                    <span>Flexible cancellation &mdash; you maintain control</span>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0f9f7d] hover:bg-[#0c8568] text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md hover:shadow-[#0f9f7d]/20 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>{isLogin ? "Log in" : "Start Your Free, Effortless Teaching Journey"}</span>
              )}
            </button>

            {!isLogin && (
              <p className="text-[11px] text-slate-400 text-center mt-3 font-semibold leading-relaxed">
                By continuing, you agree to our{" "}
                <a href="#" onClick={(e) => e.preventDefault()} className="underline hover:text-slate-600">Terms of Service</a> and{" "}
                <a href="#" onClick={(e) => e.preventDefault()} className="underline hover:text-slate-600">Privacy Policy</a>
              </p>
            )}
          </form>

          {/* Toggle Login/Signup */}
          <div className="mt-6 text-center text-sm font-semibold text-slate-500">
            {isLogin ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setError(null);
                  }}
                  className="text-[#0f9f7d] hover:underline cursor-pointer font-bold"
                >
                  Sign up for free
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError(null);
                  }}
                  className="text-[#0f9f7d] hover:underline cursor-pointer font-bold"
                >
                  Log in
                </button>
              </>
            )}
          </div>

          {/* Secure Login Indicator */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mt-6 pt-4 border-t border-slate-100">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
            <span>Secure login</span>
          </div>
        </div>
      </div>
    </div>
  );
}
