"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { 
  Plus, 
  Trash2, 
  FileText, 
  Users, 
  CheckCircle, 
  Award, 
  ChevronRight, 
  Calendar,
  Loader2,
  Sparkles,
  BookOpen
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
  submissionsCount?: number;
  gradedCount?: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New Assignment Form State
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rubric, setRubric] = useState<RubricItem[]>([
    { criteriaName: "Content & Relevance", maxPoints: 40, description: "Depth of content and direct response to prompt." },
    { criteriaName: "Organization & Structure", maxPoints: 30, description: "Flow, introduction, conclusions, and paragraph transitions." },
    { criteriaName: "Grammar & Style", maxPoints: 30, description: "Syntax, vocabulary, spelling, and spelling errors." }
  ]);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(userJson);
    setUser(parsedUser);
    fetchDashboardData(parsedUser.id);
  }, [router]);

  const fetchDashboardData = async (userId: string) => {
    try {
      setLoading(true);
      // Fetch assignments
      const res = await fetch(`http://localhost:5001/api/assignments?creatorId=${userId}`);
      if (!res.ok) throw new Error("Failed to load assignments");
      const assignmentsData = await res.json() as Assignment[];

      // For each assignment, fetch its submissions to count stats
      const enrichedAssignments = await Promise.all(
        assignmentsData.map(async (asg) => {
          try {
            const subRes = await fetch(`http://localhost:5001/api/submissions/assignment/${asg._id}`);
            if (subRes.ok) {
              const subs = await subRes.json() as any[];
              return {
                ...asg,
                submissionsCount: subs.length,
                gradedCount: subs.filter(s => s.status === "graded" || s.status === "rejected").length
              };
            }
          } catch (_) {}
          return { ...asg, submissionsCount: 0, gradedCount: 0 };
        })
      );

      setAssignments(enrichedAssignments);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCriteria = () => {
    setRubric([...rubric, { criteriaName: "", maxPoints: 10, description: "" }]);
  };

  const handleRemoveCriteria = (index: number) => {
    setRubric(rubric.filter((_, i) => i !== index));
  };

  const handleRubricChange = (index: number, field: keyof RubricItem, value: any) => {
    const updated = [...rubric];
    updated[index] = {
      ...updated[index],
      [field]: field === "maxPoints" ? Number(value) : value
    };
    setRubric(updated);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || rubric.length === 0) return;
    
    // Validate points sum
    const totalPoints = rubric.reduce((sum, item) => sum + item.maxPoints, 0);
    if (totalPoints === 0) {
      alert("Rubric total points must be greater than 0");
      return;
    }

    setFormLoading(true);
    try {
      const res = await fetch("http://localhost:5001/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: user.id,
          title,
          description,
          rubric
        }),
      });

      if (res.ok) {
        setShowForm(false);
        setTitle("");
        setDescription("");
        setRubric([
          { criteriaName: "Content & Relevance", maxPoints: 40, description: "Depth of content and direct response to prompt." },
          { criteriaName: "Organization & Structure", maxPoints: 30, description: "Flow, introduction, conclusions, and paragraph transitions." },
          { criteriaName: "Grammar & Style", maxPoints: 30, description: "Syntax, vocabulary, spelling, and spelling errors." }
        ]);
        fetchDashboardData(user.id);
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to create assignment");
      }
    } catch (err) {
      alert("Error occurred while creating assignment");
    } finally {
      setFormLoading(false);
    }
  };

  // Stats calculation
  const totalAssignments = assignments.length;
  const totalSubmissions = assignments.reduce((sum, asg) => sum + (asg.submissionsCount || 0), 0);
  const totalGraded = assignments.reduce((sum, asg) => sum + (asg.gradedCount || 0), 0);
  const gradingProgress = totalSubmissions > 0 ? Math.round((totalGraded / totalSubmissions) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slideup">
        {/* Top welcome banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              Welcome back, <span className="text-[#0f9f7d]">{user?.name}</span>
            </h1>
            <p className="text-slate-500 font-semibold mt-1">Manage assignments and review AI grading reports.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-4 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-sm shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md hover:shadow-[#0f9f7d]/20"
          >
            <Plus className="h-4 w-4" />
            <span>New Assignment</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5 shadow-xs">
            <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Assignments</span>
              <span className="block text-2xl font-black text-slate-800 mt-0.5">{totalAssignments}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5 shadow-xs">
            <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Total Submissions</span>
              <span className="block text-2xl font-black text-slate-800 mt-0.5">{totalSubmissions}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5 shadow-xs">
            <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d]">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Graded Rate</span>
              <span className="block text-2xl font-black text-slate-800 mt-0.5">
                {gradingProgress}% <span className="text-xs text-slate-500">({totalGraded}/{totalSubmissions})</span>
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5 shadow-xs">
            <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">AI Graded Flow</span>
              <span className="block text-2xl font-black text-[#0f9f7d] mt-0.5 flex items-center gap-1">
                Active <Sparkles className="h-4 w-4 text-[#0f9f7d]" />
              </span>
            </div>
          </div>
        </div>

        {/* Modal-style overlay for adding assignment */}
        {showForm && (
          <div className="mb-8 bg-white border border-slate-100 rounded-2xl p-6 animate-slideup shadow-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#0f9f7d] to-[#0ea5e9]"></div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Create New Assignment</h2>
            <form onSubmit={handleCreateAssignment} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Assignment Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Final History Essay: Industrial Revolution"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Instructions & Topic Details
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Enter details about the topic, key requirements, and questions. AI will use this to verify relevance and contextual accuracy."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium resize-none"
                    />
                  </div>
                </div>

                {/* Rubric Designer */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-semibold text-slate-700">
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

                  <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                    {rubric.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 relative">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Criteria Name (e.g. Clarity)"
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
                          {rubric.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCriteria(idx)}
                              className="text-red-500 hover:bg-red-50 hover:text-red-700 p-1.5 rounded-lg cursor-pointer transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Description of criteria expectations..."
                          value={item.description}
                          onChange={(e) => handleRubricChange(idx, "description", e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-900 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md active:scale-[0.99]"
                >
                  {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Assignment"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Assignments List */}
        <h2 className="text-xl font-extrabold text-slate-950 mb-4 flex items-center gap-2">
          <span>Your Assignments</span>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {assignments.length} Total
          </span>
        </h2>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#0f9f7d]" />
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center shadow-xs">
            <FileText className="h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Assignments Yet</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-sm font-medium">
              Create your first assignment and rubric to begin uploading and auto-grading student files.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-5 px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl cursor-pointer transition-all shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((asg) => (
              <div 
                key={asg._id}
                className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:border-emerald-100/50 transition-all duration-300 group flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#0f9f7d] transition-colors line-clamp-1">
                      {asg.title}
                    </h3>
                  </div>
                  <p className="text-slate-500 font-semibold text-sm mt-2 line-clamp-2 leading-relaxed">
                    {asg.description}
                  </p>
                  
                  {/* Rubric badges */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {asg.rubric.map((r, idx) => (
                      <span key={idx} className="text-[10px] font-bold bg-slate-50 border border-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                        {r.criteriaName} ({r.maxPoints}pt)
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1 font-semibold">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>{new Date(asg.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 font-bold">
                    <span className="text-slate-600">
                      {asg.gradedCount || 0}/{asg.submissionsCount || 0} Graded
                    </span>
                    <Link
                      href={`/assignments/${asg._id}`}
                      className="p-1.5 bg-slate-50 group-hover:bg-[#0f9f7d] text-slate-500 group-hover:text-white rounded-lg transition-all"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
