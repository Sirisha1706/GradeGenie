"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, MessageSquare, User, ChevronDown } from "lucide-react";

interface HeaderProps {
  onTabChange?: (tab: string) => void;
}

export default function Header({ onTabChange }: HeaderProps) {
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        setUserName(user.name);
        setUserEmail(user.email || "educator@gradegenie.com");
      } catch (e) {
        // Ignore parsing errors
      }
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const handleFeedbackClick = () => {
    if (onTabChange) {
      onTabChange("feedback");
    } else {
      router.push("/dashboard/feedback");
    }
  };

  // Get initials for avatar
  const getInitials = (name: string | null) => {
    if (!name) return "GG";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <header className="border-b border-slate-100 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left Side: Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <div className="bg-[#0f9f7d] text-white rounded-lg p-1.5 flex items-center justify-center shadow-xs">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-[#0c8568] transition-colors">
            GradeGenie
          </span>
        </Link>

        {/* Right Side: Actions & Profile */}
        {userName && (
          <div className="flex items-center gap-4">
            {/* Feedback Button */}
            <button
              onClick={handleFeedbackClick}
              className="flex items-center gap-2 border border-slate-200 hover:border-slate-350 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-slate-500" />
              <span>Feedback</span>
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
              >
                {/* Avatar Circle */}
                <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-sm border border-slate-200/50">
                  {getInitials(userName)}
                </div>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-lg py-2 z-50 animate-slideup">
                  <div className="px-4 py-3 border-b border-slate-50">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Signed In As</p>
                    <p className="text-sm font-bold text-slate-950 truncate mt-0.5">{userName}</p>
                    <p className="text-xs text-slate-500 font-medium truncate">{userEmail}</p>
                  </div>
                  
                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50/50 font-bold transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
