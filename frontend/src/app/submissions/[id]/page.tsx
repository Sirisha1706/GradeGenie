"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { 
  ArrowLeft, 
  Sparkles, 
  AlertTriangle, 
  Check, 
  Info, 
  Save, 
  X,
  FileText,
  Printer,
  Edit2,
  Trash2,
  CheckCircle,
  Loader2,
  ThumbsUp,
  MessageSquare
} from "lucide-react";

interface InlineComment {
  _id?: string;
  line: number;
  text: string;
  type: "error" | "warning" | "praise" | "suggestion";
}

interface CriteriaScore {
  _id?: string;
  criteriaName: string;
  score: number;
  comment: string;
}

interface Submission {
  _id: string;
  assignmentId: string;
  studentName: string;
  content: string;
  status: string;
  isRelevant: boolean;
  gradingResult?: {
    totalScore: number;
    maxScore: number;
    overallComments: string;
    criteriaScores: CriteriaScore[];
    inlineComments: InlineComment[];
  };
}

export default function SubmissionReportPage() {
  const router = useRouter();
  const params = useParams();
  const submissionId = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [assignment, setAssignment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Override Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editedScores, setEditedScores] = useState<Record<string, number>>({});
  const [editedComments, setEditedComments] = useState<Record<string, string>>({});
  const [editedOverall, setEditedOverall] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      router.push("/login");
      return;
    }
    fetchData();
  }, [submissionId, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch submission
      const subRes = await fetch(`http://localhost:5001/api/submissions/${submissionId}`);
      if (!subRes.ok) throw new Error("Submission not found");
      const subData = (await subRes.json()) as Submission;
      setSubmission(subData);

      // Fetch assignment for rubrics definitions
      const asgRes = await fetch(`http://localhost:5001/api/assignments/${subData.assignmentId}`);
      if (asgRes.ok) {
        const asgData = await asgRes.json();
        setAssignment(asgData);
      }

      // Initialize edit fields
      if (subData.gradingResult) {
        const scores: Record<string, number> = {};
        const comments: Record<string, string> = {};
        subData.gradingResult.criteriaScores.forEach((item) => {
          scores[item.criteriaName] = item.score;
          comments[item.criteriaName] = item.comment;
        });
        setEditedScores(scores);
        setEditedComments(comments);
        setEditedOverall(subData.gradingResult.overallComments);
      }
    } catch (e) {
      console.error(e);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOverrides = async () => {
    if (!submission || !submission.gradingResult) return;

    setSaveLoading(true);
    try {
      // Recompute total score
      const totalScore = Object.values(editedScores).reduce((sum, s) => sum + s, 0);
      
      const criteriaScores = submission.gradingResult.criteriaScores.map((item) => ({
        criteriaName: item.criteriaName,
        score: editedScores[item.criteriaName] ?? item.score,
        comment: editedComments[item.criteriaName] ?? item.comment
      }));

      const updatedGradingResult = {
        ...submission.gradingResult,
        totalScore,
        overallComments: editedOverall,
        criteriaScores
      };

      // In this setup, we can save overrides by extending our submissions routes or writing a direct save handler
      // Wait, we can implement an overrides save route or patch it in Express. We will write a PUT /api/submissions/:id/override endpoint!
      const res = await fetch(`http://localhost:5001/api/submissions/${submissionId}/override`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gradingResult: updatedGradingResult })
      });

      if (res.ok) {
        const updatedSub = await res.json();
        setSubmission(updatedSub);
        setIsEditing(false);
      } else {
        alert("Failed to save changes");
      }
    } catch (err) {
      alert("Error occurred while saving overrides");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading || !submission) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // Split content into lines for line-by-line display
  const submissionLines = submission.content.split("\n");
  const grading = submission.gradingResult;

  // Group inline comments by line number
  const inlineCommentsMap: Record<number, InlineComment[]> = {};
  if (grading && grading.inlineComments) {
    grading.inlineComments.forEach((comment) => {
      if (!inlineCommentsMap[comment.line]) {
        inlineCommentsMap[comment.line] = [];
      }
      inlineCommentsMap[comment.line].push(comment);
    });
  }

  const getCommentStyle = (type: string) => {
    switch (type) {
      case "error":
        return {
          bg: "bg-red-50 border-l-2 border-red-500",
          text: "text-red-600 font-bold",
          icon: <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
        };
      case "warning":
        return {
          bg: "bg-amber-50 border-l-2 border-amber-500",
          text: "text-amber-600 font-bold",
          icon: <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
        };
      case "praise":
        return {
          bg: "bg-emerald-50 border-l-2 border-[#0f9f7d]",
          text: "text-emerald-700 font-bold",
          icon: <ThumbsUp className="h-4.5 w-4.5 text-[#0f9f7d] shrink-0 mt-0.5" />
        };
      case "suggestion":
      default:
        return {
          bg: "bg-sky-50 border-l-2 border-sky-500",
          text: "text-sky-700 font-bold",
          icon: <MessageSquare className="h-4.5 w-4.5 text-sky-500 shrink-0 mt-0.5" />
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-4">
            <Link 
              href={`/assignments/${submission.assignmentId}`}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer transition-colors bg-white shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Grading Report: {submission.studentName}</h1>
              <span className="text-xs text-slate-500 font-semibold">Assignment: {assignment?.title}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-600 transition-colors cursor-pointer bg-white"
            >
              <Printer className="h-4 w-4" /> Print Report
            </button>
            
            {grading && (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  isEditing 
                    ? "bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200" 
                    : "bg-[#0f9f7d] hover:bg-[#0c8568] text-white shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md active:scale-[0.98]"
                }`}
              >
                <Edit2 className="h-4 w-4" /> {isEditing ? "Cancel Edit" : "Override Grade"}
              </button>
            )}
          </div>
        </div>

        {/* Relevance Rejection Block */}
        {!submission.isRelevant && (
          <div className="bg-red-50 border border-red-150 p-5 rounded-2xl flex gap-4 items-start mb-6 animate-slideup">
            <AlertTriangle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-red-700">Submission Auto-Rejected</h3>
              <p className="text-slate-600 text-sm mt-1 font-semibold">
                The AI Relevance Filter determined this document is unrelated to the assignment topic/instructions.
              </p>
              <p className="text-xs text-red-700 font-mono mt-3 p-4 bg-white rounded-xl border border-red-100/80 shadow-xs">
                <strong>AI Reason:</strong> {grading?.overallComments}
              </p>
            </div>
          </div>
        )}

        {/* Split Screen Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* LEFT PANEL: Student Submission with Inline Comments */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl flex flex-col h-[calc(100vh-210px)] overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="font-bold text-sm text-slate-850 flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#0f9f7d]" /> Student Submission
              </span>
              <span className="text-xs text-slate-500 font-semibold">{submissionLines.length} Lines</span>
            </div>

            <div className="flex-1 p-6 overflow-y-auto font-mono text-sm leading-relaxed bg-slate-50/50">
              {submissionLines.map((lineText, index) => {
                const lineNum = index + 1;
                const comments = inlineCommentsMap[lineNum];
                const hasComments = comments && comments.length > 0;
                
                // Determine highlight style based on first comment type
                let highlightClass = "";
                if (hasComments) {
                  const type = comments[0].type;
                  if (type === "error") highlightClass = "bg-red-50/70 border-l-2 border-red-500 pl-2 -ml-2";
                  else if (type === "warning") highlightClass = "bg-amber-50 border-l-2 border-amber-500 pl-2 -ml-2";
                  else if (type === "praise") highlightClass = "bg-emerald-50 border-l-2 border-emerald-500 pl-2 -ml-2";
                  else highlightClass = "bg-sky-50 border-l-2 border-sky-500 pl-2 -ml-2";
                }

                return (
                  <div key={index} className="mb-1">
                    {/* Raw Text Line */}
                    <div className={`flex items-start gap-4 py-0.5 group ${highlightClass}`}>
                      <span className="text-slate-400 text-xs w-6 select-none text-right mt-1 font-sans font-semibold">{lineNum}</span>
                      <span className="flex-1 text-slate-800 break-words whitespace-pre-wrap font-medium">{lineText || " "}</span>
                    </div>

                    {/* Inline Comments Drawer */}
                    {hasComments && comments.map((c, cIdx) => {
                      const style = getCommentStyle(c.type);
                      return (
                        <div 
                          key={cIdx} 
                          className={`mt-1.5 mb-2 ml-10 p-3.5 rounded-xl border border-slate-100 flex items-start gap-2.5 ${style.bg} animate-slideup font-sans shadow-xs`}
                        >
                          {style.icon}
                          <div className="flex-1 text-xs">
                            <div className="flex items-center gap-1.5 font-bold mb-0.5 uppercase tracking-wider text-[10px]">
                              <span className={style.text}>{c.type} Feedback</span>
                              <span className="text-slate-400">• AI Agent</span>
                            </div>
                            <p className="text-slate-700 font-semibold leading-relaxed">{c.text}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT PANEL: Score & Overall Rubric Feedback */}
          <div className="lg:col-span-5 flex flex-col h-[calc(100vh-210px)] overflow-y-auto pr-1">
            {grading ? (
              <div className="space-y-6">
                {/* Overall Score Badge */}
                <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-100 rounded-2xl p-6 relative overflow-hidden shadow-xs">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Sparkles className="h-32 w-32 text-[#0f9f7d]" />
                  </div>
                  
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Final Grade Score</span>
                  
                  <div className="flex items-baseline gap-2 mt-2">
                    {isEditing ? (
                      <span className="text-5xl font-black text-slate-900">
                        {Object.values(editedScores).reduce((sum, s) => sum + s, 0)}
                      </span>
                    ) : (
                      <span className="text-5xl font-black text-slate-900">{grading.totalScore}</span>
                    )}
                    <span className="text-slate-500 font-bold text-xl">/ {grading.maxScore} pts</span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-[#0f9f7d] px-2.5 py-1 rounded-full font-bold shadow-xs">
                      <Check className="h-3.5 w-3.5" /> AI Graded Verified
                    </span>
                  </div>
                </div>

                {/* Overall Comments */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                  <h3 className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#0f9f7d]" /> Overall Teacher Comments
                  </h3>
                  {isEditing ? (
                    <textarea
                      rows={5}
                      value={editedOverall}
                      onChange={(e) => setEditedOverall(e.target.value)}
                      className="w-full p-3 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all resize-none font-semibold"
                    />
                  ) : (
                    <p className="text-slate-700 font-semibold text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 border border-slate-100 rounded-xl">
                      {grading.overallComments}
                    </p>
                  )}
                </div>

                {/* Rubric Criteria Checklist */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                  <h3 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-3">Rubric Breakdown</h3>
                  
                  <div className="space-y-4">
                    {grading.criteriaScores.map((c, idx) => {
                      // Lookup max score for this criteria from assignment object
                      const matchingRubric = assignment?.rubric?.find(
                        (r: any) => r.criteriaName.toLowerCase() === c.criteriaName.toLowerCase()
                      );
                      const maxPts = matchingRubric ? matchingRubric.maxPoints : 10;

                      return (
                        <div key={idx} className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="font-bold text-sm text-slate-900 block">{c.criteriaName}</span>
                              <span className="text-[10px] text-slate-400 font-semibold italic block">{matchingRubric?.description}</span>
                            </div>
                            
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={0}
                                  max={maxPts}
                                  value={editedScores[c.criteriaName] ?? 0}
                                  onChange={(e) => {
                                    const val = Math.min(maxPts, Math.max(0, Number(e.target.value)));
                                    setEditedScores(prev => ({ ...prev, [c.criteriaName]: val }));
                                  }}
                                  className="w-16 px-2 py-1 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-right text-xs font-bold text-slate-800 outline-none"
                                />
                                <span className="text-xs text-slate-500 font-semibold">/ {maxPts}</span>
                              </div>
                            ) : (
                              <span className="text-sm font-extrabold text-[#0f9f7d] shrink-0">
                                {c.score} <span className="text-slate-500 font-semibold text-xs">/ {maxPts}</span>
                              </span>
                            )}
                          </div>

                          {isEditing ? (
                            <input
                              type="text"
                              value={editedComments[c.criteriaName] ?? ""}
                              onChange={(e) => setEditedComments(prev => ({ ...prev, [c.criteriaName]: e.target.value }))}
                              className="w-full mt-2 px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-800 outline-none font-semibold"
                              placeholder="Criteria comment overrides..."
                            />
                          ) : (
                            <p className="text-xs text-slate-650 font-semibold leading-relaxed mt-1.5 italic pl-2 border-l border-slate-200">
                              {c.comment}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Save Overrides Bar */}
                {isEditing && (
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between animate-slideup sticky bottom-0 shadow-md">
                    <span className="text-xs text-slate-500 font-bold">Save manual changes to student grade database.</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveOverrides}
                        disabled={saveLoading}
                        className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm shadow-[#0f9f7d]/10 active:scale-[0.99] disabled:opacity-50"
                      >
                        {saveLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center flex flex-col items-center justify-center h-48 shadow-xs">
                <Info className="h-10 w-10 text-slate-300 mb-2" />
                <h4 className="font-bold text-slate-700">Grade Report Empty</h4>
                <p className="text-slate-500 text-xs mt-1 font-semibold">This student submission has not been graded yet.</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
