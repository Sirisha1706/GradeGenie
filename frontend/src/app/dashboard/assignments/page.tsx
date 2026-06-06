"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  Trash2, 
  FileText, 
  Calendar,
  Loader2,
  SlidersHorizontal,
  X
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface RubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

interface Assignment {
  _id: string;
  creatorId: string;
  courseId?: string;
  title: string;
  description: string;
  rubric: RubricItem[];
  dueDate?: string;
  status?: "active" | "draft" | "archived";
  createdAt: string;
  submissionsCount?: number;
  gradedCount?: number;
}

interface Course {
  _id: string;
  title: string;
  department: string;
  description: string;
  studentsCount: number;
  assignmentsCount?: number;
  createdAt: string;
}

function AssignmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilter = searchParams.get("courseFilter") || "all";
  
  const [user, setUser] = useState<any>(null);
  
  // Data State
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Connection State
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>(initialFilter);
  const [searchQuery, setSearchQuery] = useState("");
  
  // New Assignment Form State
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentCourseId, setAssignmentCourseId] = useState("");
  const [assignmentDueDate, setAssignmentDueDate] = useState("");
  const [assignmentStatus, setAssignmentStatus] = useState<"active" | "draft" | "archived">("active");
  const [rubric, setRubric] = useState<RubricItem[]>([
    { criteriaName: "Content & Relevance", maxPoints: 40, description: "Depth of content and direct response to prompt." },
    { criteriaName: "Organization & Structure", maxPoints: 30, description: "Flow, introduction, conclusions, and paragraph transitions." },
    { criteriaName: "Grammar & Style", maxPoints: 30, description: "Syntax, vocabulary, spelling, and spelling errors." }
  ]);
  const [assignmentLoading, setAssignmentLoading] = useState(false);

  useEffect(() => {
    // Update selected filter if courseFilter param changes
    const filterParam = searchParams.get("courseFilter");
    if (filterParam) {
      setSelectedCourseFilter(filterParam);
    }
  }, [searchParams]);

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
      
      // 1. Fetch courses
      const coursesRes = await fetch(`${API_BASE_URL}/api/courses?creatorId=${userId}`);
      let coursesData: Course[] = [];
      if (coursesRes.ok) {
        coursesData = await coursesRes.json();
        setCourses(coursesData);
      }

      // 2. Fetch assignments
      const res = await fetch(`${API_BASE_URL}/api/assignments?creatorId=${userId}`);
      if (!res.ok) throw new Error("Failed to load assignments");
      const assignmentsData = await res.json() as Assignment[];

      // 3. Enrich assignments with submission statistics
      const enrichedAssignments = await Promise.all(
        assignmentsData.map(async (asg) => {
          try {
            const subRes = await fetch(`${API_BASE_URL}/api/submissions/assignment/${asg._id}`);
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
      console.error("Dashboard fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  // Create Assignment handler
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle || !assignmentDesc || rubric.length === 0) return;
    
    const totalPoints = rubric.reduce((sum, item) => sum + item.maxPoints, 0);
    if (totalPoints === 0) {
      alert("Rubric total points must be greater than 0");
      return;
    }

    setAssignmentLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: user.id,
          courseId: assignmentCourseId || undefined,
          title: assignmentTitle,
          description: assignmentDesc,
          rubric,
          dueDate: assignmentDueDate || undefined,
          status: assignmentStatus
        }),
      });

      if (res.ok) {
        setShowAssignmentForm(false);
        setAssignmentTitle("");
        setAssignmentDesc("");
        setAssignmentCourseId("");
        setAssignmentDueDate("");
        setAssignmentStatus("active");
        setRubric([
          { criteriaName: "Content & Relevance", maxPoints: 40, description: "Depth of content and direct response to prompt." },
          { criteriaName: "Organization & Structure", maxPoints: 30, description: "Flow, introduction, conclusions, and paragraph transitions." },
          { criteriaName: "Grammar & Style", maxPoints: 30, description: "Syntax, vocabulary, spelling, and spelling errors." }
        ]);
        await fetchDashboardData(user.id);
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to create assignment");
      }
    } catch (err) {
      alert("Error occurred while creating assignment");
    } finally {
      setAssignmentLoading(false);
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

  // Filter assignments by course AND search query
  const filteredAssignments = assignments.filter(asg => {
    const matchesCourse = selectedCourseFilter === "all" || asg.courseId === selectedCourseFilter;
    const matchedCourse = courses.find(c => c._id === asg.courseId);
    const courseText = matchedCourse ? `${matchedCourse.title} (${matchedCourse.department})` : "";
    
    const query = searchQuery.toLowerCase();
    const matchesSearch = asg.title.toLowerCase().includes(query) || 
                          asg.description.toLowerCase().includes(query) ||
                          courseText.toLowerCase().includes(query);
    return matchesCourse && matchesSearch;
  });

  // Date formatting helper
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    } catch (err) {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#0f9f7d]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slideup">
      {/* Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Assignments</h1>
        </div>
        
        <Link
          href="/dashboard/assignments/create"
          className="flex items-center justify-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-5 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-sm shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Create Assignment</span>
        </Link>
      </div>

      {/* Filter and Search Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
        {/* Course Filter Dropdown */}
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-xs">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter Course:</span>
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="bg-slate-55 border border-slate-200 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl outline-none focus:border-[#0f9f7d]"
          >
            <option value="all">All Courses</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>{course.title}</option>
            ))}
          </select>
          {selectedCourseFilter !== "all" && (
            <button
              onClick={() => setSelectedCourseFilter("all")}
              className="text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search assignments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-950 outline-none transition-all placeholder:text-slate-455 font-semibold"
          />
          <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>



      {/* Assignments List Grid */}
      {filteredAssignments.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center shadow-xs">
          <FileText className="h-12 w-12 text-slate-350 mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No Assignments Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm font-semibold">
            {searchQuery 
              ? "No assignments match your search query."
              : selectedCourseFilter !== "all" 
                ? "No assignments associated with this course yet. Create a new assignment to get started."
                : "Create your first assignment and rubric to begin uploading and auto-grading student files."}
          </p>
          <Link
            href="/dashboard/assignments/create"
            className="mt-5 px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl cursor-pointer transition-all"
          >
            Add Assignment
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map((asg) => {
            const matchedCourse = courses.find(c => c._id === asg.courseId);
            
            // Status Styling Configuration
            const status = asg.status || "active";
            const isDraft = status === "draft";
            const isArchived = status === "archived";

            let statusBadgeClass = "bg-[#0f9f7d] text-white";
            if (isDraft) statusBadgeClass = "bg-slate-100 border border-slate-200 text-slate-600";
            if (isArchived) statusBadgeClass = "bg-slate-100 border border-slate-100 text-slate-500";

            return (
              <div 
                key={asg._id}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 hover:shadow-md hover:border-emerald-100/50 transition-all duration-300 flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-4">
                  {/* Card Header: Title + Status Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-extrabold text-lg text-slate-900 tracking-tight leading-snug line-clamp-1">
                      {asg.title}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase shrink-0 ${statusBadgeClass}`}>
                      {status}
                    </span>
                  </div>

                  {/* Subtitle: Course Title (Course Dept/Code) */}
                  <div>
                    <p className="text-slate-400 font-bold text-xs leading-normal">
                      {matchedCourse 
                        ? `${matchedCourse.title} (${matchedCourse.department})` 
                        : "General / No Course"}
                    </p>
                  </div>

                  {/* Detail Items: Date and Submissions */}
                  <div className="space-y-2 pt-1">
                    {/* Date details */}
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span>
                        {isDraft 
                          ? `Created: ${formatDate(asg.createdAt)}` 
                          : isArchived 
                            ? `Ended: ${formatDate(asg.dueDate || asg.createdAt)}`
                            : `Due: ${asg.dueDate ? formatDate(asg.dueDate) : "No Due Date"}`}
                      </span>
                    </div>

                    {/* Submissions detail */}
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                      <FileText className="h-4 w-4 text-slate-400" />
                      <span>
                        {isDraft 
                          ? "Not published" 
                          : `${asg.submissionsCount || 0} submissions`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Button: View Details or Edit Draft */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  {isDraft ? (
                    <Link
                      href={`/dashboard/assignments/${asg._id}`}
                      className="w-full flex items-center justify-center py-2.5 bg-white border border-slate-200 hover:bg-[#0f9f7d] hover:border-[#0f9f7d] hover:text-white text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                    >
                      <span>Edit Draft</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/dashboard/assignments/${asg._id}`}
                      className="w-full flex items-center justify-center py-2.5 bg-white border border-slate-200 hover:bg-[#0f9f7d] hover:border-[#0f9f7d] hover:text-white text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                    >
                      <span>View Details</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AssignmentsPage() {
  return (
    <Suspense fallback={
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#0f9f7d]" />
      </div>
    }>
      <AssignmentsContent />
    </Suspense>
  );
}
