"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  Trash2, 
  BookOpen, 
  Users, 
  CheckCircle, 
  Award, 
  Sparkles,
  BookMarked,
  Loader2,
  X
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface Course {
  _id: string;
  title: string;
  department: string;
  description: string;
  studentsCount: number;
  assignmentsCount?: number;
  createdAt: string;
}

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

export default function CoursesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  
  // Data State
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New Course Modal State
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDept, setCourseDept] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseStudents, setCourseStudents] = useState<string>("25");
  const [courseLoading, setCourseLoading] = useState(false);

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

  // Create Course handler
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle || !courseDept || !courseDesc) return;

    setCourseLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: user.id,
          title: courseTitle,
          department: courseDept,
          description: courseDesc,
          studentsCount: courseStudents ? Number(courseStudents) : undefined
        }),
      });

      if (res.ok) {
        setShowCourseModal(false);
        setCourseTitle("");
        setCourseDept("");
        setCourseDesc("");
        setCourseStudents("25");
        await fetchDashboardData(user.id);
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to create course");
      }
    } catch (err) {
      alert("Error occurred while creating course");
    } finally {
      setCourseLoading(false);
    }
  };

  // Delete Course handler
  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to delete this course? Associated assignments will not be deleted but they will lose their course association.")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        await fetchDashboardData(user.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stats calculation
  const totalSubmissions = assignments.reduce((sum, asg) => sum + (asg.submissionsCount || 0), 0);
  const totalGraded = assignments.reduce((sum, asg) => sum + (asg.gradedCount || 0), 0);
  const gradingProgress = totalSubmissions > 0 ? Math.round((totalGraded / totalSubmissions) * 100) : 0;

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#0f9f7d]" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-slideup">
      {/* Quick Overall Summary Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-slate-150 rounded-2xl p-5 flex items-center gap-5 shadow-xs">
          <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d]">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Courses</span>
            <span className="block text-2xl font-black text-slate-800 mt-0.5">{courses.length}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 rounded-2xl p-5 flex items-center gap-5 shadow-xs">
          <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Enrolled</span>
            <span className="block text-2xl font-black text-slate-800 mt-0.5">
              {courses.reduce((sum, c) => sum + c.studentsCount, 0)}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 rounded-2xl p-5 flex items-center gap-5 shadow-xs">
          <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d]">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Graded Rate</span>
            <span className="block text-2xl font-black text-slate-800 mt-0.5">
              {gradingProgress}% <span className="text-xs text-slate-500">({totalGraded}/{totalSubmissions})</span>
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-150 rounded-2xl p-5 flex items-center gap-5 shadow-xs">
          <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Grader status</span>
            <span className="block text-2xl font-black text-[#0f9f7d] mt-0.5 flex items-center gap-1">
              Active <Sparkles className="h-4 w-4 text-[#0f9f7d]" />
            </span>
          </div>
        </div>
      </div>

      {/* Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Courses</h1>
          <p className="text-slate-500 font-semibold mt-1">Manage your courses and create new ones</p>
        </div>
        <Link
          id="btn-create-course"
          href="/dashboard/courses/create"
          className="flex items-center justify-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-5 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-sm shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md hover:shadow-[#0f9f7d]/20 active:scale-[0.98]"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Create New Course</span>
        </Link>
      </div>

      {/* Courses list */}
      {courses.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center shadow-xs">
          <BookMarked className="h-12 w-12 text-slate-350 mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No Courses Created Yet</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm font-semibold">
            Establish your first course catalog to organize grading criteria, student enrollments, and syllabus tasks.
          </p>
          <Link
            href="/dashboard/courses/create"
            className="mt-5 px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl cursor-pointer transition-all shadow-sm"
          >
            Get Started
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div 
              key={course._id}
              className="bg-white border border-slate-150 rounded-2xl p-6 hover:shadow-md hover:border-emerald-100 transition-all duration-300 flex flex-col justify-between relative group shadow-xs"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-[#0f9f7d] transition-colors leading-snug">
                    {course.title}
                  </h3>
                  <button
                    onClick={() => handleDeleteCourse(course._id)}
                    className="text-slate-300 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer shrink-0 opacity-0 group-hover:opacity-100"
                    title="Delete Course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Department Badge */}
                <span className="inline-block text-[11px] font-bold text-slate-500 bg-slate-100 rounded-md px-2.5 py-0.5 mt-2">
                  {course.department}
                </span>
                
                {/* Description */}
                <p className="text-slate-600 font-semibold text-xs md:text-sm mt-4 line-clamp-3 leading-relaxed">
                  {course.description}
                </p>
              </div>

              {/* Card footer details */}
              <div className="mt-8 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800 mb-4">
                  <span>{course.studentsCount} Students</span>
                  <span>{course.assignmentsCount || 0} Assignments</span>
                </div>
                
                <button
                  onClick={() => {
                    router.push(`/dashboard/assignments?courseFilter=${course._id}`);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-white border border-slate-200 hover:bg-[#0f9f7d] hover:border-[#0f9f7d] hover:text-white text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <span>View Details</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      </div>

      {/* NEW COURSE MODAL */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadein p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative animate-slideup">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Create New Course</h2>
              <button 
                onClick={() => setShowCourseModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-50 cursor-pointer transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Algebra II, Introduction to Literature"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-950 outline-none transition-all placeholder:text-slate-455 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mathematics, English"
                    value={courseDept}
                    onChange={(e) => setCourseDept(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-950 outline-none transition-all placeholder:text-slate-455 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Expected Enrolled Students
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="25"
                    value={courseStudents}
                    onChange={(e) => setCourseStudents(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-950 outline-none transition-all placeholder:text-slate-455 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Course Description
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter a brief description summarizing the scope and key contents of the syllabus."
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-950 outline-none transition-all placeholder:text-slate-455 font-medium resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 border border-slate-255 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-650 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={courseLoading}
                  className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm shadow-[#0f9f7d]/10"
                >
                  {courseLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
