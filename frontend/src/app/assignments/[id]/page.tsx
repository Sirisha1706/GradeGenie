"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { 
  ArrowLeft,
  Upload,
  FileText,
  Play,
  PlayCircle,
  Eye,
  Download,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Trash2,
  FileCheck,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";

interface RubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

interface Assignment {
  _id: string;
  title: string;
  description: string;
  rubric: RubricItem[];
  createdAt: string;
}

interface Submission {
  _id: string;
  studentName: string;
  originalFile: string;
  status: "pending" | "grading" | "graded" | "rejected";
  isRelevant: boolean;
  gradingResult?: {
    totalScore: number;
    maxScore: number;
    overallComments: string;
  };
  createdAt: string;
}

export default function AssignmentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const assignmentId = params.id as string;
  
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [gradingAll, setGradingAll] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      router.push("/login");
      return;
    }
    fetchAssignmentAndSubmissions();
  }, [assignmentId, router]);

  const fetchAssignmentAndSubmissions = async () => {
    try {
      setLoading(true);
      // Fetch assignment
      const asgRes = await fetch(`http://localhost:5001/api/assignments/${assignmentId}`);
      if (!asgRes.ok) throw new Error("Assignment not found");
      const asgData = await asgRes.json();
      setAssignment(asgData);

      // Fetch submissions
      const subRes = await fetch(`http://localhost:5001/api/submissions/assignment/${assignmentId}`);
      if (subRes.ok) {
        const subData = await subRes.json();
        setSubmissions(subData);
      }
    } catch (e) {
      console.error(e);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("assignmentId", assignmentId);
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }

    try {
      const res = await fetch("http://localhost:5001/api/submissions/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        // Reload submissions list
        const subRes = await fetch(`http://localhost:5001/api/submissions/assignment/${assignmentId}`);
        if (subRes.ok) {
          const subData = await subRes.json();
          setSubmissions(subData);
        }
      } else {
        alert("Failed to upload files");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred during file upload");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleGradeSingle = async (subId: string) => {
    // Optimistic status update
    setSubmissions(prev => prev.map(s => s._id === subId ? { ...s, status: "grading" } : s));

    try {
      const res = await fetch(`http://localhost:5001/api/submissions/${subId}/grade`, {
        method: "POST"
      });
      if (res.ok) {
        const updatedSub = await res.json();
        setSubmissions(prev => prev.map(s => s._id === subId ? updatedSub : s));
      } else {
        alert("Failed to grade submission");
        fetchAssignmentAndSubmissions(); // Re-sync state
      }
    } catch (err) {
      console.error(err);
      alert("Error calling grading API");
      fetchAssignmentAndSubmissions();
    }
  };

  const handleGradeAll = async () => {
    const pendingSubmissions = submissions.filter(s => s.status === "pending");
    if (pendingSubmissions.length === 0) return;

    setGradingAll(true);
    // Grade sequentially so we don't spam the API/concurrency limit too heavily
    for (const sub of pendingSubmissions) {
      try {
        setSubmissions(prev => prev.map(s => s._id === sub._id ? { ...s, status: "grading" } : s));
        const res = await fetch(`http://localhost:5001/api/submissions/${sub._id}/grade`, {
          method: "POST"
        });
        if (res.ok) {
          const updatedSub = await res.json();
          setSubmissions(prev => prev.map(s => s._id === sub._id ? updatedSub : s));
        } else {
          setSubmissions(prev => prev.map(s => s._id === sub._id ? { ...s, status: "pending" } : s));
        }
      } catch (err) {
        console.error("Failed to grade sub:", sub._id, err);
        setSubmissions(prev => prev.map(s => s._id === sub._id ? { ...s, status: "pending" } : s));
      }
    }
    setGradingAll(false);
  };

  if (loading || !assignment) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0f9f7d]" />
        </div>
      </div>
    );
  }

  const pendingCount = submissions.filter(s => s.status === "pending").length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slideup">
        {/* Navigation & Actions Header */}
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-4 cursor-pointer">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">{assignment.title}</h1>
              <p className="text-slate-500 font-semibold mt-2 text-sm max-w-3xl leading-relaxed">{assignment.description}</p>
            </div>
            
            {/* Rubric View */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shrink-0 min-w-[280px] shadow-xs">
              <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">Grading Criteria</h3>
              <div className="space-y-1.5">
                {assignment.rubric.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="text-slate-700 font-semibold">{item.criteriaName}</span>
                    <span className="text-[#0f9f7d] font-bold">{item.maxPoints} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dropzone & Bulk Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* File Upload Component */}
          <div className="lg:col-span-1">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-[#0f9f7d] bg-white hover:bg-[#0f9f7d]/5 rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center group h-64 shadow-xs"
            >
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept=".txt,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="p-4 bg-emerald-50 rounded-2xl text-[#0f9f7d] group-hover:scale-105 transition-transform mb-3">
                {uploading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Upload className="h-6 w-6" />
                )}
              </div>
              <h3 className="font-bold text-slate-800">Bulk Upload Documents</h3>
              <p className="text-slate-500 font-medium text-xs mt-1 max-w-xs leading-relaxed">
                Drag and drop student essays or instructions here. Supports PDF and plain TXT files.
              </p>
              <span className="mt-3 text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-md font-bold group-hover:bg-slate-200 transition-colors">
                Browse Files
              </span>
            </div>
          </div>

          {/* Submissions Overview & Grading Queue */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between h-64 shadow-xs">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Grading Queue Summary</h3>
              <p className="text-slate-500 font-semibold text-sm mt-1">Review uploads, trigger AI grader, and export feedback in bulk.</p>
              
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center">
                  <span className="block text-xl font-black text-slate-800">{submissions.length}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Uploads</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center">
                  <span className="block text-xl font-black text-warning">{pendingCount}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Grader</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center">
                  <span className="block text-xl font-black text-[#0f9f7d]">
                    {submissions.filter(s => s.status === "graded").length}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Graded</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-50 pt-4">
              <button
                onClick={handleGradeAll}
                disabled={pendingCount === 0 || gradingAll}
                className="flex items-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm shadow-[#0f9f7d]/10"
              >
                {gradingAll ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Grading All...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Run Bulk AI Grader ({pendingCount})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Submissions Detail List Table */}
        <h2 className="text-lg font-extrabold text-slate-950 mb-4">Student Submissions</h2>
        
        {submissions.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl py-12 text-center flex flex-col items-center shadow-xs">
            <FileCheck className="h-10 w-10 text-slate-300 mb-2" />
            <h4 className="font-bold text-slate-700">No Student Work Uploaded</h4>
            <p className="text-slate-500 text-xs mt-1 font-semibold">Upload PDF/TXT papers to populate this list and run grading.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-3.5 px-6">Student Name</th>
                    <th className="py-3.5 px-6">Uploaded Document</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-center">Score</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((sub) => (
                    <tr key={sub._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900">{sub.studentName}</td>
                      <td className="py-4 px-6 text-slate-500 font-mono text-xs">{sub.originalFile.replace(/^\d+-\d+-/, "")}</td>
                      <td className="py-4 px-6">
                        {sub.status === "pending" && (
                          <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                            <Clock className="h-3 w-3" /> Pending
                          </span>
                        )}
                        {sub.status === "grading" && (
                          <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-[#0f9f7d] px-2.5 py-0.5 rounded-full font-bold">
                            <Loader2 className="h-3 w-3 animate-spin" /> Grading
                          </span>
                        )}
                        {sub.status === "graded" && (
                          <span className="inline-flex items-center gap-1 text-xs bg-emerald-100/50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                            <CheckCircle className="h-3 w-3" /> Graded
                          </span>
                        )}
                        {sub.status === "rejected" && (
                          <span className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 px-2.5 py-0.5 rounded-full font-bold">
                            <XCircle className="h-3 w-3" /> Off-Topic (Rejected)
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center font-bold">
                        {sub.status === "graded" && sub.gradingResult ? (
                          <span className="text-slate-800 font-black">
                            {sub.gradingResult.totalScore}<span className="text-slate-400 font-medium">/{sub.gradingResult.maxScore}</span>
                          </span>
                        ) : sub.status === "rejected" ? (
                          <span className="text-red-500 font-black">0</span>
                        ) : (
                          <span className="text-slate-300 font-medium">—</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {/* Download original document */}
                        <a
                          href={`http://localhost:5001/api/submissions/${sub._id}/download`}
                          className="inline-flex items-center justify-center p-2 border border-slate-200 hover:border-slate-400 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer transition-colors bg-white"
                          title="Download Original File"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>

                        {/* Run Grading */}
                        {(sub.status === "pending") && (
                          <button
                            onClick={() => handleGradeSingle(sub._id)}
                            className="inline-flex items-center justify-center p-2 bg-emerald-50 hover:bg-[#0f9f7d]/20 rounded-lg text-[#0f9f7d] cursor-pointer transition-colors"
                            title="Run AI Grader"
                          >
                            <Play className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {/* View Grade Report */}
                        {(sub.status === "graded" || sub.status === "rejected") && (
                          <Link
                            href={`/submissions/${sub._id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-[#0f9f7d]/10 border border-slate-100 hover:border-emerald-100/30 rounded-xl text-xs font-bold text-[#0f9f7d] transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Report</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
