"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft,
  Upload,
  FileText,
  Play,
  Eye,
  Download,
  Loader2,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Share2,
  Edit,
  Check,
  X,
  Plus,
  Camera,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface RubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

interface Assignment {
  _id: string;
  courseId?: string;
  title: string;
  description: string;
  rubric: RubricItem[];
  dueDate?: string;
  status?: "active" | "draft" | "archived";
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
  const [courses, setCourses] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [gradingAll, setGradingAll] = useState(false);
  
  // UI Panels State
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "photos">("upload");
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  
  // Edit Form State
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCourseId, setEditCourseId] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "draft" | "archived">("active");
  const [editRubric, setEditRubric] = useState<RubricItem[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(user);
    fetchCourses(parsedUser.id);
    fetchAssignmentAndSubmissions();
  }, [assignmentId, router]);

  useEffect(() => {
    let activeStream: MediaStream | null = null;

    if (showSubmitModal && activeTab === "photos") {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(stream => {
          activeStream = stream;
          setCameraStream(stream);
          setCameraError(null);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Webcam error:", err);
          setCameraError("Could not access camera. Please upload an image file instead.");
        });
    }

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
      setCameraStream(null);
    };
  }, [showSubmitModal, activeTab]);

  const fetchCourses = async (userId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses?creatorId=${userId}`);
      if (res.ok) {
        setCourses(await res.json());
      }
    } catch (_) {}
  };

  const fetchAssignmentAndSubmissions = async () => {
    try {
      setLoading(true);
      // Fetch assignment
      const asgRes = await fetch(`${API_BASE_URL}/api/assignments/${assignmentId}`);
      if (!asgRes.ok) throw new Error("Assignment not found");
      const asgData = await asgRes.json() as Assignment;
      setAssignment(asgData);

      // Pre-populate edit form fields
      setEditTitle(asgData.title);
      setEditDesc(asgData.description);
      setEditCourseId(asgData.courseId || "");
      setEditDueDate(asgData.dueDate ? asgData.dueDate.split("T")[0] : "");
      setEditStatus(asgData.status || "active");
      setEditRubric(asgData.rubric || []);

      // Fetch submissions
      const subRes = await fetch(`${API_BASE_URL}/api/submissions/assignment/${assignmentId}`);
      if (subRes.ok) {
        const subData = await subRes.json();
        setSubmissions(subData);
      }
    } catch (e) {
      console.error(e);
      router.push("/dashboard/assignments");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const addFilesToStaging = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const filesArray = Array.from(files);
    const validFiles = filesArray.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        alert(`File ${file.name} exceeds the 10MB limit.`);
        return false;
      }
      return true;
    });
    setStagedFiles(prev => [...prev, ...validFiles]);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        const photoNum = stagedFiles.filter(f => f.name.startsWith("Photo_")).length + 1;
        const photoFile = new File([blob], `Photo_Submission_${photoNum}.png`, { type: "image/png" });
        setStagedFiles(prev => [...prev, photoFile]);
        showToast("Photo captured!");
      }
    }, "image/png");
  };

  const handleStagedUpload = async () => {
    if (stagedFiles.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("assignmentId", assignmentId);
    for (let i = 0; i < stagedFiles.length; i++) {
      formData.append("files", stagedFiles[i]);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/submissions/upload`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        showToast("Submissions uploaded successfully!");
        setShowSubmitModal(false);
        setStagedFiles([]);
        // Reload submissions list
        const subRes = await fetch(`${API_BASE_URL}/api/submissions/assignment/${assignmentId}`);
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
    }
  };

  const handleGradeSingle = async (subId: string) => {
    setSubmissions(prev => prev.map(s => s._id === subId ? { ...s, status: "grading" } : s));

    try {
      const res = await fetch(`${API_BASE_URL}/api/submissions/${subId}/grade`, {
        method: "POST"
      });
      if (res.ok) {
        const updatedSub = await res.json();
        setSubmissions(prev => prev.map(s => s._id === subId ? updatedSub : s));
        showToast("Grading complete!");
      } else {
        alert("Failed to grade submission");
        fetchAssignmentAndSubmissions(); 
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
    for (const sub of pendingSubmissions) {
      try {
        setSubmissions(prev => prev.map(s => s._id === sub._id ? { ...s, status: "grading" } : s));
        const res = await fetch(`${API_BASE_URL}/api/submissions/${sub._id}/grade`, {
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
    showToast("Bulk grading run completed!");
  };

  const handleEditAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle || !editDesc || editRubric.length === 0) return;

    setSaveLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/assignments/${assignmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          description: editDesc,
          courseId: editCourseId || undefined,
          dueDate: editDueDate || undefined,
          status: editStatus,
          rubric: editRubric
        })
      });

      if (res.ok) {
        showToast("Assignment updated successfully!");
        setShowEditModal(false);
        await fetchAssignmentAndSubmissions();
      } else {
        alert("Failed to update assignment");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred while saving assignment changes");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddCriteria = () => {
    setEditRubric([...editRubric, { criteriaName: "", maxPoints: 10, description: "" }]);
  };

  const handleRemoveCriteria = (index: number) => {
    setEditRubric(editRubric.filter((_, i) => i !== index));
  };

  const handleRubricChange = (index: number, field: keyof RubricItem, value: any) => {
    const updated = [...editRubric];
    updated[index] = {
      ...updated[index],
      [field]: field === "maxPoints" ? Number(value) : value
    };
    setEditRubric(updated);
  };

  const handleCopyShareLink = (subId: string) => {
    const link = `${window.location.origin}/dashboard/submissions/${subId}`;
    navigator.clipboard.writeText(link)
      .then(() => showToast("Report URL copied to clipboard!"))
      .catch(() => alert("Failed to copy link"));
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (_) {
      return dateStr;
    }
  };

  if (loading || !assignment) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0f9f7d]" />
      </div>
    );
  }

  const pendingCount = submissions.filter(s => s.status === "pending").length;
  const totalPoints = assignment.rubric.reduce((sum, item) => sum + item.maxPoints, 0);

  return (
    <>
      <div className="space-y-8 animate-slideup">
      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 border border-slate-800 text-white font-semibold text-xs px-4.5 py-3 rounded-2xl shadow-xl z-50 animate-slideup flex items-center gap-2">
          <Check className="h-4.5 w-4.5 text-[#0f9f7d]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation back and Title Row */}
      <div className="flex flex-col gap-4">
        <Link 
          href="/dashboard/assignments" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-450 hover:text-slate-800 transition-all w-fit cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Assignments
        </Link>
        
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-955 tracking-tight">
              {assignment.title}
            </h1>
            <span className="text-sm font-bold text-slate-400 block mt-1">
              Due: {assignment.dueDate ? formatDate(assignment.dueDate) : "No Due Date"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="flex items-center justify-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-5 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-sm shadow-sm active:scale-[0.98]"
            >
              <span>Submit Assignment</span>
            </button>

            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center justify-center gap-2 bg-white border border-slate-250 hover:bg-slate-50 px-5 py-2.5 rounded-xl text-slate-700 font-bold transition-all cursor-pointer text-sm shadow-xs active:scale-[0.98]"
            >
              <Edit className="h-4 w-4 text-slate-450" />
              <span>Edit Assignment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Assignment Details Box */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs relative">
        <h2 className="text-lg font-bold text-slate-955 mb-3">Assignment Details</h2>
        <div className="space-y-4">
          <p className="text-slate-655 font-semibold text-sm leading-relaxed whitespace-pre-wrap">
            {assignment.description}
          </p>
          <div className="text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-50">
            Total Points: <span className="text-[#0f9f7d]">{totalPoints}</span>
          </div>
        </div>
      </div>

      {/* Submissions Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-955">Submissions</h2>
            <span className="text-xs font-bold text-slate-400 mt-0.5 block">
              {submissions.length} submissions received
            </span>
          </div>

          {/* Bulk Grading trigger */}
          {pendingCount > 0 && (
            <button
              onClick={handleGradeAll}
              disabled={gradingAll}
              className="flex items-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed"
            >
              {gradingAll ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Grading...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Run Bulk AI Grader ({pendingCount})</span>
                </>
              )}
            </button>
          )}
        </div>

        {submissions.length === 0 ? (
          <div className="bg-white border border-slate-150 rounded-3xl py-14 text-center flex flex-col items-center shadow-xs">
            <FileText className="h-12 w-12 text-slate-300 mb-3" />
            <h4 className="font-bold text-slate-750 text-sm">No submissions received</h4>
            <p className="text-slate-400 font-semibold text-xs mt-1">Submit files to populate the grading list.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => {
              const isGraded = sub.status === "graded";
              const isPending = sub.status === "pending";
              const isGrading = sub.status === "grading";
              const isRejected = sub.status === "rejected";

              let pillClass = "bg-slate-100 text-slate-655";
              let pillText = "Pending";

              if (isGraded && sub.gradingResult) {
                pillClass = "bg-[#0f9f7d] text-white";
                pillText = `${sub.gradingResult.totalScore}/${sub.gradingResult.maxScore}`;
              } else if (isGrading) {
                pillClass = "bg-emerald-50 text-[#0f9f7d] animate-pulse border border-emerald-100";
                pillText = "Grading";
              } else if (isRejected) {
                pillClass = "bg-red-50 text-red-650 border border-red-100";
                pillText = "Off-Topic";
              }

              return (
                <div 
                  key={sub._id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
                >
                  {/* Student info */}
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200 text-slate-600">
                      <span className="font-extrabold text-sm">
                        {sub.studentName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight">
                        {sub.studentName}
                      </h4>
                      <span className="text-[11px] font-bold text-slate-400 mt-1 block">
                        Submitted: {formatDate(sub.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Status/Score + Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3.5">
                    {/* Score Badge */}
                    <span className={`px-3 py-1 rounded-full text-xs font-black min-w-[70px] text-center tracking-wide ${pillClass}`}>
                      {pillText}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Copy Share Link */}
                      <button
                        onClick={() => handleCopyShareLink(sub._id)}
                        className="h-8.5 w-8.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-55 rounded-xl flex items-center justify-center text-slate-455 hover:text-slate-750 transition-colors cursor-pointer"
                        title="Copy Share Link"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>

                      {/* Download file */}
                      <a
                        href={`${API_BASE_URL}/api/submissions/${sub._id}/download`}
                        className="h-8.5 w-8.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-55 rounded-xl flex items-center justify-center text-slate-455 hover:text-slate-750 transition-colors cursor-pointer"
                        title="Download File"
                      >
                        <Download className="h-4 w-4" />
                      </a>

                      {/* View grading report / Single Grade trigger */}
                      {isPending ? (
                        <button
                          onClick={() => handleGradeSingle(sub._id)}
                          className="h-8.5 w-8.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-55 rounded-xl flex items-center justify-center text-slate-455 hover:text-slate-750 transition-colors cursor-pointer"
                          title="Run Grader"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                      ) : (
                        <Link
                          href={`/dashboard/submissions/${sub._id}`}
                          className="h-8.5 w-8.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-55 rounded-xl flex items-center justify-center text-slate-455 hover:text-slate-750 transition-colors cursor-pointer"
                          title="View Grading Report"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      </div>

      {/* EDIT ASSIGNMENT MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadein p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl relative animate-slideup max-h-[90vh] flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between shrink-0">
              <h2 className="text-xl font-bold text-slate-900">Edit Assignment</h2>
              <button 
                onClick={() => setShowEditModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-50 cursor-pointer transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditAssignment} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">
                        Assign to Course
                      </label>
                      <select
                        value={editCourseId}
                        onChange={(e) => setEditCourseId(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-slate-250 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all font-medium"
                      >
                        <option value="">No Course / General</option>
                        {courses.map(c => (
                          <option key={c._id} value={c._id}>{c.title}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">
                        Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as any)}
                        className="w-full px-4 py-2.5 bg-white border border-slate-250 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all font-medium"
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">
                        Assignment Title
                      </label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all font-medium"
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">
                        Due Date
                      </label>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      Instructions & Topic Details
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all font-medium resize-none"
                    />
                  </div>
                </div>

                {/* Rubric Designer */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-bold text-slate-700">
                      Grading Rubric Criteria
                    </label>
                    <button
                      type="button"
                      onClick={handleAddCriteria}
                      className="text-xs font-bold text-[#0f9f7d] hover:text-[#0c8568] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Criteria
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                    {editRubric.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2 relative">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Criteria Name"
                            value={item.criteriaName}
                            onChange={(e) => handleRubricChange(idx, "criteriaName", e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-900 outline-none"
                          />
                          <input
                            type="number"
                            required
                            min={1}
                            placeholder="Max Points"
                            value={item.maxPoints || ""}
                            onChange={(e) => handleRubricChange(idx, "maxPoints", e.target.value)}
                            className="w-24 px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-900 outline-none"
                          />
                          {editRubric.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCriteria(idx)}
                              className="text-red-500 hover:bg-red-55 hover:text-red-700 p-1.5 rounded-lg cursor-pointer transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Description of criteria..."
                          value={item.description}
                          onChange={(e) => handleRubricChange(idx, "description", e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-900 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-55 text-sm font-semibold rounded-xl text-slate-650 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                >
                  {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUBMIT ASSIGNMENT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadein">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh] animate-slideup">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 pt-6 pb-4 border-b border-slate-50 flex items-start justify-between shrink-0">
              <div className="flex flex-col gap-1 pr-6">
                <h3 className="text-lg font-bold text-slate-900">Submit Assignment</h3>
                <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                  Upload your completed assignment. You can upload files or take photos.
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowSubmitModal(false);
                  setStagedFiles([]);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-55 cursor-pointer transition-all shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-2 shrink-0">
              <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 w-full max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab("upload")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black text-center transition-all cursor-pointer ${
                    activeTab === "upload"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-450 hover:text-slate-800"
                  }`}
                >
                  Upload Files
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("photos")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black text-center transition-all cursor-pointer ${
                    activeTab === "photos"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-450 hover:text-slate-800"
                  }`}
                >
                  Take Photos
                </button>
              </div>
            </div>

            <div className="px-6 py-4 flex-1 overflow-y-auto space-y-4">
              {/* Upload Tab */}
              {activeTab === "upload" && (
                <div 
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.add("border-[#0f9f7d]", "bg-[#0f9f7d]/5");
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove("border-[#0f9f7d]", "bg-[#0f9f7d]/5");
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove("border-[#0f9f7d]", "bg-[#0f9f7d]/5");
                    addFilesToStaging(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-[#0f9f7d] bg-slate-50/10 hover:bg-[#0f9f7d]/5 rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center h-48 group shadow-xs"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    accept=".txt,.pdf,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
                    onChange={(e) => addFilesToStaging(e.target.files)}
                    className="hidden"
                  />
                  <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d] mb-3 group-hover:scale-105 transition-transform">
                    <Upload className="h-5.5 w-5.5" />
                  </div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Click to upload or drag and drop</h4>
                  <p className="text-slate-400 font-semibold text-[10px] mt-1 max-w-xs leading-relaxed uppercase tracking-wider">
                    PDF, DOCX, PPT, Images (Max 10MB)
                  </p>
                </div>
              )}

              {/* Photos Tab */}
              {activeTab === "photos" && (
                <div className="space-y-4">
                  {cameraError ? (
                    <div className="border border-slate-200 bg-slate-50/50 rounded-2xl p-6 text-center flex flex-col items-center justify-center min-h-[220px]">
                      <Camera className="h-10 w-10 text-slate-450 mb-2" />
                      <h4 className="font-extrabold text-slate-700 text-sm">Camera Stream Unreachable</h4>
                      <p className="text-xs text-slate-450 font-semibold mt-1 max-w-xs leading-normal">
                        {cameraError}
                      </p>
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="mt-4 px-4 py-2 bg-white border border-slate-250 text-slate-700 hover:bg-slate-55 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer animate-pulse"
                      >
                        Select Photo File
                      </button>
                      <input
                        type="file"
                        ref={cameraInputRef}
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => addFilesToStaging(e.target.files)}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center min-h-[220px]">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="h-14 w-14 bg-white hover:bg-slate-100 rounded-full border-4 border-slate-200/60 shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                          title="Capture Photo"
                        >
                          <div className="h-7 w-7 bg-red-650 rounded-full" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Staged list */}
              {stagedFiles.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-50">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Staged files ({stagedFiles.length})
                  </div>
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {stagedFiles.map((file, idx) => {
                      const isImg = file.type.startsWith("image/");
                      return (
                        <div key={idx} className="flex items-center justify-between bg-slate-50 border border-slate-150/50 rounded-xl p-2.5 shadow-2xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-2 bg-white border border-slate-150 rounded-lg text-slate-500">
                              {isImg ? <Camera className="h-4 w-4 text-[#0f9f7d]" /> : <FileText className="h-4 w-4" />}
                            </div>
                            <div className="truncate text-xs font-bold text-slate-750 max-w-[220px]">
                              {file.name}
                            </div>
                            <span className="text-[10px] text-slate-400 font-bold shrink-0">
                              ({(file.size / 1024).toFixed(1)} KB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStagedFiles(prev => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-55 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0 rounded-b-3xl">
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  setStagedFiles([]);
                }}
                className="px-4 py-2 border border-slate-250 hover:bg-slate-100 text-xs font-bold rounded-xl text-slate-650 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={stagedFiles.length === 0 || uploading}
                onClick={handleStagedUpload}
                className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-xs disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <span>Upload</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
