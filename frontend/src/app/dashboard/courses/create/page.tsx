"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  Sparkles, 
  Loader2, 
  Plus, 
  Trash2, 
  ChevronDown,
  Check
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface SyllabusModule {
  title: string;
  description: string;
}

export default function CreateCoursePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // Workflow steps: 1 = Details Form, 2 = AI Loader, 3 = Syllabus Preview
  const [step, setStep] = useState<number>(1);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Form State
  const [courseName, setCourseName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  
  // Syllabus Outline State
  const [syllabusModules, setSyllabusModules] = useState<SyllabusModule[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(userJson));
  }, [router]);

  // Handle step 1 Continue to Syllabus
  const handleContinueToSyllabus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !subject || !gradeLevel || !courseDesc) {
      alert("Please fill in all course information fields.");
      return;
    }

    setStep(2);
    setGenerationProgress(0);

    // Mock progress loader
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          // Generate default syllabus modules dynamically based on the user's inputs
          setSyllabusModules([
            { title: "Module 1: Introduction to " + courseName, description: "Foundational core concepts, historical review, and basic terms." },
            { title: "Module 2: Essential Methodologies & Frameworks", description: "Detailed look at tools, standard approaches, and workflow parameters." },
            { title: "Module 3: Advanced Concepts & Case Studies", description: "In-depth examination of real-world scenarios and comprehensive applications." },
            { title: "Module 4: Final Practical Assessment Review", description: "Collaborative project assignments, reviews, and terminal grading outline." }
          ]);
          
          setStep(3); // Go to syllabus outline view
          return 100;
        }
        return prev + 25;
      });
    }, 250);
  };

  // Submit syllabus and course details to database
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !subject || !courseDesc || syllabusModules.length === 0) return;

    setSaveLoading(true);
    try {
      // Append syllabus modules outline to description for DB storage
      let fullDescription = courseDesc;
      if (syllabusModules.length > 0) {
        fullDescription += `\n\nSyllabus Modules:\n` + syllabusModules.map(m => `- ${m.title}: ${m.description}`).join("\n");
      }

      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: user.id,
          title: courseName,
          department: subject,
          description: fullDescription
        })
      });

      if (res.ok) {
        router.push("/dashboard/courses");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to create course");
      }
    } catch (err) {
      alert("Error occurred while saving course");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddModule = () => {
    setSyllabusModules([...syllabusModules, { title: `Module ${syllabusModules.length + 1}: New Syllabus Module`, description: "" }]);
  };

  const handleRemoveModule = (index: number) => {
    setSyllabusModules(syllabusModules.filter((_, i) => i !== index));
  };

  const handleModuleChange = (index: number, field: keyof SyllabusModule, value: string) => {
    const updated = [...syllabusModules];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setSyllabusModules(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Subtitle Header */}
      <div className="flex flex-col gap-1">
        <Link 
          href="/dashboard/courses" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-450 hover:text-slate-800 transition-all w-fit cursor-pointer mb-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Courses
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create New Course</h1>
        <p className="text-slate-500 font-semibold mt-1">Set up your course details and create a syllabus with AI assistance</p>
      </div>

      {/* Tabs / Segments matching screenshot */}
      <div className="flex w-full bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/40">
        <div className="flex-1 grid grid-cols-2 gap-1 text-center">
          <div className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
            step === 1 
              ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
              : "text-slate-450 font-semibold"
          }`}>
            Course Details
          </div>
          <div className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
            step === 3 
              ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
              : "text-slate-450 font-semibold"
          }`}>
            Syllabus
          </div>
        </div>
      </div>

      {/* STEP 1: Details Form */}
      {step === 1 && (
        <form onSubmit={handleContinueToSyllabus} className="bg-white border border-slate-150 rounded-2xl p-8 shadow-xs space-y-6 animate-slideup max-w-5xl mx-auto">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Course Information</h2>
            <p className="text-xs text-slate-450 font-semibold mt-1">
              Enter the basic details about your course. You'll create your syllabus in the next step.
            </p>
          </div>

          {/* Course Name */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">Course Name</label>
            <input
              type="text"
              required
              placeholder="Introduction to Literature"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold shadow-xs"
            />
            <span className="block text-[11px] text-slate-400 font-medium">The name of your course as it will appear to students.</span>
          </div>

          {/* Subject & Grade Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700">Subject</label>
              <div className="relative">
                <select
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold appearance-none cursor-pointer"
                >
                  <option value="">Select a subject</option>
                  <option value="English Literature">English Literature</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Sciences">Sciences</option>
                  <option value="History">History</option>
                  <option value="Art & Design">Art & Design</option>
                  <option value="Computer Science">Computer Science</option>
                </select>
                <ChevronDown className="absolute right-4 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700">Grade Level</label>
              <div className="relative">
                <select
                  required
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold appearance-none cursor-pointer"
                >
                  <option value="">Select a grade level</option>
                  <option value="Elementary School">Elementary School</option>
                  <option value="Middle School">Middle School</option>
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate">Graduate</option>
                </select>
                <ChevronDown className="absolute right-4 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">Course Description</label>
            <textarea
              required
              rows={6}
              placeholder="A brief description of what students will learn in this course..."
              value={courseDesc}
              onChange={(e) => setCourseDesc(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold resize-none leading-relaxed shadow-xs"
            />
            <span className="block text-[11px] text-slate-400 font-medium">This will help our AI generate a more relevant syllabus.</span>
          </div>

          {/* Continue button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!courseName || !subject || !gradeLevel || !courseDesc}
              className="flex items-center gap-1.5 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 px-6 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed"
            >
              Continue to Syllabus
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: AI Loading generation screen */}
      {step === 2 && (
        <div className="h-[50vh] max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-6 animate-slideup">
          <div className="p-4 bg-emerald-50 text-[#0f9f7d] rounded-full animate-bounce">
            <Sparkles className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">Generating Syllabus Outline</h2>
            <p className="text-slate-500 font-semibold text-sm max-w-sm leading-relaxed">
              GradeGenie AI is building modular lecture topics and assessment blocks matching your course description...
            </p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden shadow-inner">
            <div 
              className="bg-[#0f9f7d] h-2 rounded-full transition-all duration-300 ease-out" 
              style={{ width: `${generationProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* STEP 3: Syllabus Verification Outline */}
      {step === 3 && (
        <div className="space-y-6 animate-slideup max-w-5xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Course Syllabus Outline</h2>
              <p className="text-xs text-slate-500 font-semibold">Verify and customize the modules generated by AI for your syllabus.</p>
            </div>
            
            <button
              type="button"
              onClick={handleAddModule}
              className="text-xs font-bold text-[#0f9f7d] hover:text-[#0c8568] flex items-center gap-1 cursor-pointer bg-white px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Module
            </button>
          </div>

          <form onSubmit={handleSaveCourse} className="space-y-6">
            <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs space-y-4">
              {syllabusModules.map((module, idx) => (
                <div key={idx} className="p-5 bg-slate-50/50 border border-slate-150 rounded-xl space-y-3 relative group">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Module Title"
                      value={module.title}
                      onChange={(e) => handleModuleChange(idx, "title", e.target.value)}
                      className="flex-1 px-4 py-2 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm font-bold text-slate-900 outline-none shadow-xs"
                    />
                    
                    {syllabusModules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveModule(idx)}
                        className="text-slate-350 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg cursor-pointer transition-colors"
                        title="Delete Module"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <textarea
                    required
                    rows={2}
                    placeholder="Module Description..."
                    value={module.description}
                    onChange={(e) => handleModuleChange(idx, "description", e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs text-slate-800 outline-none font-semibold resize-none shadow-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-150">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-250 hover:bg-slate-55 text-sm font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer bg-white"
              >
                Go Back
              </button>
              <button
                type="submit"
                disabled={saveLoading}
                className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm shadow-[#0f9f7d]/10"
              >
                {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                <span>Save and Create Course</span>
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
