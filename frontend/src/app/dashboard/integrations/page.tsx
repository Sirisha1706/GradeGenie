"use client";

import { useState } from "react";
import { 
  Check, 
  RefreshCw, 
  Trash2, 
  Loader2, 
  HelpCircle,
  Sparkles
} from "lucide-react";

interface ConnectedSystem {
  id: string;
  name: string;
  type: string;
  courses: number;
  students: number;
  lastSync: string;
  autoSync: boolean;
}

export default function IntegrationsPage() {
  // Connected Systems State
  const [connectedSystems, setConnectedSystems] = useState<ConnectedSystem[]>([
    {
      id: "canvas",
      name: "My Canvas Instance",
      type: "Canvas LMS",
      courses: 5,
      students: 127,
      lastSync: "15 Jun, 20:00",
      autoSync: true
    }
  ]);

  // Loading States
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  // Auto Sync toggle
  const handleToggleAutoSync = (id: string) => {
    setConnectedSystems(prev => prev.map(sys => 
      sys.id === id ? { ...sys, autoSync: !sys.autoSync } : sys
    ));
  };

  // Sync Now handler
  const handleSyncNow = (id: string) => {
    setSyncingId(id);
    setTimeout(() => {
      setConnectedSystems(prev => prev.map(sys => {
        if (sys.id === id) {
          const now = new Date();
          const formatNum = (n: number) => String(n).padStart(2, '0');
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const dateStr = `${now.getDate()} ${months[now.getMonth()]}, ${formatNum(now.getHours())}:${formatNum(now.getMinutes())}`;
          return { ...sys, lastSync: dateStr };
        }
        return sys;
      }));
      setSyncingId(null);
    }, 1500);
  };

  // Disconnect handler
  const handleDisconnect = (id: string) => {
    if (confirm("Are you sure you want to disconnect this integration? You will lose automatic syncing of grades and assignments.")) {
      setConnectedSystems(prev => prev.filter(sys => sys.id !== id));
    }
  };

  // Connect platform handler
  const handleConnectPlatform = (platformId: string) => {
    if (connectedSystems.some(sys => sys.id === platformId)) {
      alert("This system is already connected!");
      return;
    }

    setConnectingId(platformId);
    setTimeout(() => {
      let newSystem: ConnectedSystem;
      
      if (platformId === "canvas") {
        newSystem = {
          id: "canvas",
          name: "My Canvas Instance",
          type: "Canvas LMS",
          courses: 5,
          students: 127,
          lastSync: "Just Connected",
          autoSync: true
        };
      } else if (platformId === "google-classroom") {
        newSystem = {
          id: "google-classroom",
          name: "My Google Classroom",
          type: "Google Classroom",
          courses: 4,
          students: 92,
          lastSync: "Just Connected",
          autoSync: true
        };
      } else {
        newSystem = {
          id: "moodle",
          name: "My Moodle Account",
          type: "Moodle LMS",
          courses: 3,
          students: 65,
          lastSync: "Just Connected",
          autoSync: false
        };
      }

      setConnectedSystems(prev => [...prev, newSystem]);
      setConnectingId(null);
    }, 1200);
  };

  return (
    <div className="space-y-10 animate-slideup">
      {/* Title & Description Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">LMS Integrations</h1>
        <p className="text-slate-500 font-semibold mt-1">Connect GradeGenie with your Learning Management System to sync courses, assignments, and grades.</p>
      </div>

      {/* SECTION 1: Connected Systems */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Connected Systems</h2>
        
        {connectedSystems.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 border-dashed rounded-3xl p-10 text-center max-w-xl">
            <p className="text-slate-500 font-semibold text-sm">No connected Learning Management Systems.</p>
            <p className="text-xs text-slate-400 mt-1">Set up a connection below to automatically manage student roster profiles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectedSystems.map((system) => (
              <div 
                key={system.id} 
                className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs relative flex flex-col justify-between hover:shadow-md transition-all duration-300"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">{system.name}</h3>
                      <span className="text-xs text-slate-400 font-bold mt-1 block">{system.type}</span>
                    </div>
                    
                    <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-[#0f9f7d] border border-emerald-100 px-2.5 py-0.5 rounded-full font-extrabold shadow-xs">
                      <Check className="h-3 w-3" /> Connected
                    </span>
                  </div>

                  {/* Info details grid */}
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 mt-6 pt-5 border-t border-slate-100">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Courses</span>
                      <span className="block text-sm font-extrabold text-slate-800 mt-0.5">{system.courses}</span>
                    </div>
                    
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students</span>
                      <span className="block text-sm font-extrabold text-slate-800 mt-0.5">{system.students}</span>
                    </div>

                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Last Sync</span>
                      <span className="block text-xs font-bold text-slate-700 mt-0.5">{system.lastSync}</span>
                    </div>

                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Auto Sync</span>
                      <div className="mt-1 flex items-center">
                        <button 
                          onClick={() => handleToggleAutoSync(system.id)}
                          className={`w-10 h-5.5 rounded-full transition-colors relative outline-none cursor-pointer ${
                            system.autoSync ? "bg-[#0f9f7d]" : "bg-slate-200"
                          }`}
                          title="Toggle Auto Sync"
                        >
                          <span className={`block w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all shadow-xs ${
                            system.autoSync ? "left-5.5" : "left-0.5"
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="grid grid-cols-2 gap-3 mt-8 pt-4 border-t border-slate-100 shrink-0">
                  <button
                    onClick={() => handleSyncNow(system.id)}
                    disabled={syncingId === system.id}
                    className="flex items-center justify-center gap-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-55 bg-white text-slate-700 font-bold px-3 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    {syncingId === system.id ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f9f7d]" />
                        <span>Syncing...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                        <span>Sync Now</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDisconnect(system.id)}
                    className="flex items-center justify-center gap-1.5 border border-slate-200 hover:border-red-200 hover:bg-red-50/20 bg-white text-slate-700 hover:text-red-500 font-bold px-3 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Available Integrations */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Available Integrations</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Canvas */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-emerald-100 hover:shadow-md transition-all duration-300">
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-extrabold text-slate-900 text-base">Canvas</h3>
                
                {/* Canvas Logo SVG */}
                <div className="h-10 w-10 shrink-0">
                  <svg className="w-10 h-10 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="4" r="2.5" fill="#E02424" />
                    <circle cx="6.5" cy="7.5" r="2" fill="#E02424" opacity="0.9" />
                    <circle cx="17.5" cy="7.5" r="2" fill="#E02424" opacity="0.9" />
                    <circle cx="5" cy="14" r="1.8" fill="#E02424" opacity="0.75" />
                    <circle cx="19" cy="14" r="1.8" fill="#E02424" opacity="0.75" />
                    <circle cx="9" cy="19.5" r="1.5" fill="#E02424" opacity="0.6" />
                    <circle cx="15" cy="19.5" r="1.5" fill="#E02424" opacity="0.6" />
                  </svg>
                </div>
              </div>
              
              <p className="text-slate-500 font-semibold text-xs leading-relaxed mt-4">
                Connect to Canvas to sync courses, assignments, and grades.
              </p>
            </div>

            <button
              onClick={() => handleConnectPlatform("canvas")}
              disabled={connectingId === "canvas" || connectedSystems.some(s => s.id === "canvas")}
              className="w-full mt-6 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed flex items-center justify-center gap-1.5 active:scale-[0.99]"
            >
              {connectingId === "canvas" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : connectedSystems.some(s => s.id === "canvas") ? (
                "Instance Connected"
              ) : (
                "Set Up Connection >"
              )}
            </button>
          </div>

          {/* Card 2: Google Classroom */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-emerald-100 hover:shadow-md transition-all duration-300">
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-extrabold text-slate-900 text-base">Google Classroom</h3>
                
                {/* Google Classroom Logo SVG */}
                <div className="h-10 w-10 shrink-0">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none">
                    <rect x="2" y="3" width="20" height="14" rx="2" fill="#10B981" stroke="#F59E0B" strokeWidth="1.5" />
                    <rect x="3" y="17" width="18" height="3" fill="#D97706" />
                    <circle cx="12" cy="8.5" r="1.8" fill="white" />
                    <path d="M8.5 13C8.5 11.8 10 11 12 11C14 11 15.5 11.8 15.5 13" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              
              <p className="text-slate-500 font-semibold text-xs leading-relaxed mt-4">
                Connect to Google Classroom to sync courses, assignments, and student data.
              </p>
            </div>

            <button
              onClick={() => handleConnectPlatform("google-classroom")}
              disabled={connectingId === "google-classroom" || connectedSystems.some(s => s.id === "google-classroom")}
              className="w-full mt-6 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed flex items-center justify-center gap-1.5 active:scale-[0.99]"
            >
              {connectingId === "google-classroom" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : connectedSystems.some(s => s.id === "google-classroom") ? (
                "Instance Connected"
              ) : (
                "Set Up Connection >"
              )}
            </button>
          </div>

          {/* Card 3: Moodle */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-emerald-100 hover:shadow-md transition-all duration-300">
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-extrabold text-slate-900 text-base">Moodle</h3>
                
                {/* Moodle Logo SVG */}
                <div className="h-10 w-10 shrink-0">
                  <svg className="w-10 h-10 text-amber-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 8-4v6.5c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5V7.5L12 2z" />
                    <path d="M4.5 10.5v5c0 1.9 1.6 3.5 3.5 3.5h8c1.9 0 3.5-1.6 3.5-3.5v-5l-7.5 3.75-7.5-3.75z" fill="#D97706" />
                  </svg>
                </div>
              </div>
              
              <p className="text-slate-500 font-semibold text-xs leading-relaxed mt-4">
                Connect to Moodle to sync courses, assignments, and grades.
              </p>
            </div>

            <button
              onClick={() => handleConnectPlatform("moodle")}
              disabled={connectingId === "moodle" || connectedSystems.some(s => s.id === "moodle")}
              className="w-full mt-6 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed flex items-center justify-center gap-1.5 active:scale-[0.99]"
            >
              {connectingId === "moodle" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : connectedSystems.some(s => s.id === "moodle") ? (
                "Instance Connected"
              ) : (
                "Set Up Connection >"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 3: Why Connect Your LMS? */}
      <div className="space-y-6 pt-4">
        <h2 className="text-xl font-bold text-slate-900">Why Connect Your LMS?</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col space-y-4 hover:shadow-md transition-all duration-300">
            <div className="h-8 w-8 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100 text-[#0f9f7d] shrink-0">
              <Check className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-850">Seamless Grade Syncing</h4>
              <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed">
                Push grades and feedback from GradeGenie directly to your LMS gradebook.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col space-y-4 hover:shadow-md transition-all duration-300">
            <div className="h-8 w-8 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100 text-[#0f9f7d] shrink-0">
              <Check className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-850">Import Existing Courses</h4>
              <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed">
                Automatically import your courses, students, and assignments from your LMS.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col space-y-4 hover:shadow-md transition-all duration-300">
            <div className="h-8 w-8 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100 text-[#0f9f7d] shrink-0">
              <Check className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-850">Streamlined Workflow</h4>
              <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed">
                Students submit through your LMS, you grade with GradeGenie, and feedback appears in your LMS.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
