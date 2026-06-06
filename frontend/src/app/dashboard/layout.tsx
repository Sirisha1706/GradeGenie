"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { 
  BookOpen, 
  FileText, 
  Users, 
  Link as LinkIcon, 
  MessageSquare,
  ChevronLeft
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [authorized, setAuthorized] = useState<boolean>(false);

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.push("/login");
      return;
    }
    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return null;
  }

  const navItems = [
    { id: "courses", label: "Courses", icon: <BookOpen className="h-5 w-5" />, path: "/dashboard/courses" },
    { id: "assignments", label: "Assignments", icon: <FileText className="h-5 w-5" />, path: "/dashboard/assignments" },
    { id: "classroom", label: "Classroom", icon: <Users className="h-5 w-5" />, path: "/dashboard/classroom" },
    { id: "integrations", label: "Integrations", icon: <LinkIcon className="h-5 w-5" />, path: "/dashboard/integrations" },
    { id: "feedback", label: "Feedback", icon: <MessageSquare className="h-5 w-5" />, path: "/dashboard/feedback" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {/* collapsible Left Sidebar */}
        <aside 
          className={`bg-[#f8fafc] border-r border-slate-200 flex flex-col relative transition-all duration-300 ${
            sidebarCollapsed ? "w-20" : "w-64"
          }`}
        >
          {/* Collapse/Expand Toggle Button */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute -right-3 top-6 h-6.5 w-6.5 rounded-full bg-white border border-slate-250 shadow-sm flex items-center justify-center hover:bg-slate-50 z-10 cursor-pointer"
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <ChevronLeft 
              className={`h-4.5 w-4.5 text-slate-500 transition-transform duration-300 ${
                sidebarCollapsed ? "rotate-180" : ""
              }`} 
            />
          </button>

          {/* Sidebar Nav Links */}
          <nav className="flex-1 py-6 px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.path);
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    isActive 
                      ? "bg-[#0f9f7d]/8 border-l-3 border-[#0f9f7d] text-[#0f9f7d]" 
                      : "text-slate-655 hover:bg-slate-150/50 hover:text-slate-900 border-l-3 border-transparent"
                  } ${sidebarCollapsed ? "justify-center" : ""}`}
                >
                  <div className={`shrink-0 ${isActive ? "text-[#0f9f7d]" : "text-slate-450"}`}>
                    {item.icon}
                  </div>
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto py-6 px-4">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
