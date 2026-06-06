"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  ArrowRight,
  Sparkles, 
  Loader2, 
  Plus, 
  Trash2, 
  ChevronDown,
  ChevronUp,
  RotateCw,
  Check,
  X
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface SyllabusModule {
  title: string;
  description: string;
}

export default function CreateCoursePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // Top-level tab: 'details' or 'syllabus'
  const [activeTab, setActiveTab] = useState<"details" | "syllabus">("details");
  // Sub-tabs under syllabus: 'generate', 'edit', 'preview'
  const [syllabusSubTab, setSyllabusSubTab] = useState<"generate" | "edit" | "preview">("generate");
  const [generationProgress, setGenerationProgress] = useState(0);

  // Form State
  const [courseName, setCourseName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  
  // Syllabus Outline State
  const [generationPrompt, setGenerationPrompt] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isGenerated, setIsGenerated] = useState(false);
  const [generatingSyllabus, setGeneratingSyllabus] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // Redesigned Syllabus Fields State
  const [instructorName, setInstructorName] = useState("Professor Name");
  const [term, setTerm] = useState("Fall 2023");
  const [learningObjectives, setLearningObjectives] = useState<string[]>([]);
  const [requiredMaterials, setRequiredMaterials] = useState("");
  const [gradingPolicy, setGradingPolicy] = useState("");
  const [weeklySchedule, setWeeklySchedule] = useState<{ week: number; topic: string; description: string }[]>([]);
  const [coursePolicies, setCoursePolicies] = useState("");

  // Accordion Toggles state
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    objectives: true,
    materials: false,
    grading: false,
    schedule: false,
    policies: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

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

    setActiveTab("syllabus");
    setSyllabusSubTab("generate");
    if (!generationPrompt) {
      setGenerationPrompt(
        `Create a comprehensive syllabus for a ${gradeLevel} level ${subject} course titled "${courseName}". The course is described as: ${courseDesc}`
      );
    }
  };

  // Trigger Gemini-powered syllabus generation
  const triggerSyllabusGeneration = async () => {
    if (!generationPrompt) return;

    setGeneratingSyllabus(true);
    setGenerationProgress(0);

    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 85) {
          clearInterval(progressInterval);
          return 85;
        }
        return prev + 5;
      });
    }, 100);

    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/generate-syllabus`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: generationPrompt,
          additionalInfo: additionalInfo
        })
      });

      clearInterval(progressInterval);

      if (res.ok) {
        setGenerationProgress(100);
        const data = await res.json();
        setLearningObjectives(data.learningObjectives || []);
        setRequiredMaterials(data.requiredMaterials || "");
        setGradingPolicy(data.gradingPolicy || "");
        setWeeklySchedule(data.weeklySchedule || []);
        setCoursePolicies(data.coursePolicies || "");
        setIsGenerated(true);
        
        setTimeout(() => {
          setSyllabusSubTab("edit");
          setGeneratingSyllabus(false);
        }, 300);
      } else {
        console.warn("AI syllabus generation failed, using offline fallback modules.");
        setGenerationProgress(100);
        setLearningObjectives([
          "Understand key concepts and theories in " + (subject || "math"),
          "Develop critical thinking and analytical skills",
          "Apply theoretical knowledge to practical situations",
          "Communicate ideas effectively through writing and discussion"
        ]);
        setRequiredMaterials(`Main textbook: 'Introduction to ${subject || "this field"}' by Author. Supplemental readings will be provided.`);
        setGradingPolicy("Midterm Exam: 30%, Final Project: 40%, Assignments: 20%, Participation: 10%.");
        setWeeklySchedule([
          { week: 1, topic: "Module 1: Foundations & Core Concepts", description: "Foundational review, historical review, and basic terms." },
          { week: 2, topic: "Module 2: Essential Methodologies", description: "Detailed look at tools, standard approaches, and workflows." },
          { week: 3, topic: "Module 3: Advanced Applications", description: "In-depth examination of real-world scenarios." },
          { week: 4, topic: "Module 4: Final Practical Assessment", description: "Collaborative project assignments, reviews, and evaluations." }
        ]);
        setCoursePolicies("Attendance is highly encouraged. Late assignments lose 10% per day. Academic integrity is strictly enforced.");
        setIsGenerated(true);
        setTimeout(() => {
          setSyllabusSubTab("edit");
          setGeneratingSyllabus(false);
        }, 300);
      }
    } catch (err) {
      clearInterval(progressInterval);
      console.warn("Error calling AI generation API, using offline fallback modules:", err);
      setGenerationProgress(100);
      setLearningObjectives([
        "Understand key concepts and theories in " + (subject || "math"),
        "Develop critical thinking and analytical skills",
        "Apply theoretical knowledge to practical situations",
        "Communicate ideas effectively through writing and discussion"
      ]);
      setRequiredMaterials(`Main textbook: 'Introduction to ${subject || "this field"}' by Author. Supplemental readings will be provided.`);
      setGradingPolicy("Midterm Exam: 30%, Final Project: 40%, Assignments: 20%, Participation: 10%.");
      setWeeklySchedule([
        { week: 1, topic: "Module 1: Foundations & Core Concepts", description: "Foundational review, historical review, and basic terms." },
        { week: 2, topic: "Module 2: Essential Methodologies", description: "Detailed look at tools, standard approaches, and workflows." },
        { week: 3, topic: "Module 3: Advanced Applications", description: "In-depth examination of real-world scenarios." },
        { week: 4, topic: "Module 4: Final Practical Assessment", description: "Collaborative project assignments, reviews, and evaluations." }
      ]);
      setCoursePolicies("Attendance is highly encouraged. Late assignments lose 10% per day. Academic integrity is strictly enforced.");
      setIsGenerated(true);
      setTimeout(() => {
        setSyllabusSubTab("edit");
        setGeneratingSyllabus(false);
      }, 300);
    }
  };

  // Submit syllabus and course details to database
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !subject || !courseDesc) return;

    setSaveLoading(true);
    try {
      // Build a beautiful formatted markdown format for the description field
      let fullDescription = `${courseDesc}\n\n`;
      fullDescription += `### Syllabus Details\n`;
      fullDescription += `*   **Instructor**: ${instructorName}\n`;
      fullDescription += `*   **Term**: ${term}\n\n`;
      
      if (learningObjectives.length > 0) {
        fullDescription += `#### Learning Objectives\n`;
        fullDescription += learningObjectives.filter(obj => obj.trim() !== "").map(obj => `- ${obj}`).join("\n") + "\n\n";
      }
      
      if (requiredMaterials) {
        fullDescription += `#### Required Materials\n${requiredMaterials}\n\n`;
      }
      
      if (gradingPolicy) {
        fullDescription += `#### Grading Policy\n${gradingPolicy}\n\n`;
      }
      
      if (weeklySchedule.length > 0) {
        fullDescription += `#### Weekly Schedule\n`;
        fullDescription += weeklySchedule.map(w => `*   **Week ${w.week}: ${w.topic}** - ${w.description}`).join("\n") + "\n\n";
      }
      
      if (coursePolicies) {
        fullDescription += `#### Course Policies\n${coursePolicies}\n\n`;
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

  const handleAddObjective = () => {
    setLearningObjectives([...learningObjectives, ""]);
  };

  const handleRemoveObjective = (index: number) => {
    setLearningObjectives(learningObjectives.filter((_, i) => i !== index));
  };

  const handleObjectiveChange = (index: number, value: string) => {
    const updated = [...learningObjectives];
    updated[index] = value;
    setLearningObjectives(updated);
  };

  const handleAddWeek = () => {
    setWeeklySchedule([...weeklySchedule, { week: weeklySchedule.length + 1, topic: "", description: "" }]);
  };

  const handleRemoveWeek = (index: number) => {
    setWeeklySchedule(weeklySchedule.filter((_, i) => i !== index).map((item, idx) => ({ ...item, week: idx + 1 })));
  };

  const handleWeekChange = (index: number, field: "topic" | "description", value: string) => {
    const updated = [...weeklySchedule];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setWeeklySchedule(updated);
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
          <button
            type="button"
            onClick={() => setActiveTab("details")}
            className={`py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "details" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
                : "text-slate-450 font-semibold hover:text-slate-800"
            }`}
          >
            Course Details
          </button>
          <button
            type="button"
            disabled={!courseName || !subject || !gradeLevel || !courseDesc}
            onClick={() => {
              setActiveTab("syllabus");
              if (!generationPrompt) {
                setGenerationPrompt(
                  `Create a comprehensive syllabus for a ${gradeLevel} level ${subject} course titled "${courseName}". The course is described as: ${courseDesc}`
                );
              }
            }}
            className={`py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              activeTab === "syllabus" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
                : "text-slate-450 font-semibold hover:text-slate-800"
            }`}
          >
            Syllabus
          </button>
        </div>
      </div>

      {/* Course Details Tab View */}
      {activeTab === "details" && (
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

      {/* Syllabus Tab View */}
      {activeTab === "syllabus" && (
        <div className="space-y-6">
          {/* Loader screen if generating */}
          {generatingSyllabus ? (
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
          ) : (
            <div className="space-y-6 animate-slideup">
              <div className="flex w-full bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/40">
                <div className="flex-1 grid grid-cols-3 gap-1 text-center">
                  <button
                    type="button"
                    onClick={() => setSyllabusSubTab("generate")}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      syllabusSubTab === "generate"
                        ? "bg-white text-slate-900 shadow-sm border border-slate-150"
                        : "text-slate-450 hover:text-slate-800"
                    }`}
                  >
                    Generate
                  </button>
                  <button
                    type="button"
                    disabled={!isGenerated}
                    onClick={() => setSyllabusSubTab("edit")}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      syllabusSubTab === "edit"
                        ? "bg-white text-slate-900 shadow-sm border border-slate-150"
                        : "text-slate-450 hover:text-slate-800"
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!isGenerated}
                    onClick={() => setSyllabusSubTab("preview")}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      syllabusSubTab === "preview"
                        ? "bg-white text-slate-900 shadow-sm border border-slate-150"
                        : "text-slate-450 hover:text-slate-800"
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {/* GENERATE SUB-TAB */}
              {syllabusSubTab === "generate" && (
                <div className="bg-white border border-slate-150 rounded-2xl p-8 shadow-xs space-y-6 max-w-5xl mx-auto">
                  <div className="flex items-center gap-2 text-[#0f9f7d]">
                    <Sparkles className="h-5.5 w-5.5 animate-pulse" />
                    <h2 className="text-xl font-bold text-slate-900">AI-Assisted Syllabus Generation</h2>
                  </div>
                  <p className="text-xs text-slate-450 font-semibold -mt-4 leading-normal">
                    Let our AI help you create a comprehensive syllabus based on your course details.
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700">Generation Prompt</label>
                    <textarea
                      rows={4}
                      value={generationPrompt}
                      onChange={(e) => setGenerationPrompt(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none font-semibold resize-none leading-relaxed shadow-xs"
                    />
                    <span className="block text-[11px] text-slate-400 font-medium">This prompt will guide the AI in generating your syllabus. Feel free to modify it.</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700">Additional Information (Optional)</label>
                    <textarea
                      rows={3}
                      placeholder="Specific textbooks, grading policies, or other details you'd like to include..."
                      value={additionalInfo}
                      onChange={(e) => setAdditionalInfo(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none font-semibold resize-none leading-relaxed shadow-xs"
                    />
                  </div>

                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-5 space-y-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Course Details (from previous step)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-700">
                      <div>
                        <span className="text-slate-400 block font-bold mb-0.5">Course Name:</span>
                        {courseName}
                      </div>
                      <div>
                        <span className="text-slate-400 block font-bold mb-0.5">Subject:</span>
                        {subject}
                      </div>
                      <div>
                        <span className="text-slate-400 block font-bold mb-0.5">Grade Level:</span>
                        {gradeLevel}
                      </div>
                      <div className="col-span-1 md:col-span-3 border-t border-slate-200/50 pt-2.5">
                        <span className="text-slate-400 block font-bold mb-0.5">Description:</span>
                        <p className="whitespace-pre-wrap leading-relaxed font-semibold">{courseDesc}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("details")}
                      className="px-5 py-2.5 bg-white border border-slate-250 hover:bg-slate-50 text-slate-750 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                    >
                      Back to Details
                    </button>
                    <button
                      type="button"
                      onClick={triggerSyllabusGeneration}
                      className="flex items-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-5 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-xs shadow-sm shadow-[#0f9f7d]/10 active:scale-[0.98]"
                    >
                      <Sparkles className="h-4 w-4 text-white" />
                      <span>Generate Syllabus</span>
                    </button>
                  </div>
                </div>
              )}

              {/* EDIT SUB-TAB */}
              {syllabusSubTab === "edit" && (
                <div className="space-y-6 max-w-5xl mx-auto">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-xl font-bold text-slate-900">Edit Your Syllabus</h2>
                    <p className="text-xs text-slate-500 font-semibold">Review and customize the AI-generated syllabus to fit your needs.</p>
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); setSyllabusSubTab("preview"); }} className="space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs divide-y divide-slate-100 overflow-hidden">
                      
                      {/* Section 1: Basic Information */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("basic")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Basic Information</span>
                          {expandedSections.basic ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>
                        
                        {expandedSections.basic && (
                          <div className="px-6 pb-6 space-y-4 animate-slideup">
                            <div className="space-y-1.5">
                              <label className="block text-xs font-bold text-slate-550">Course Title</label>
                              <input
                                type="text"
                                required
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-bold text-slate-550">Instructor Name</label>
                              <input
                                type="text"
                                required
                                value={instructorName}
                                onChange={(e) => setInstructorName(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-bold text-slate-555">Term</label>
                              <input
                                type="text"
                                required
                                value={term}
                                onChange={(e) => setTerm(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-bold text-slate-555">Course Description</label>
                              <textarea
                                required
                                rows={4}
                                value={courseDesc}
                                onChange={(e) => setCourseDesc(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none resize-none leading-relaxed"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Section 2: Learning Objectives */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("objectives")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Learning Objectives</span>
                          {expandedSections.objectives ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>

                        {expandedSections.objectives && (
                          <div className="px-6 pb-6 space-y-4 animate-slideup">
                            <div className="space-y-3">
                              {learningObjectives.map((obj, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    required
                                    placeholder={`Objective ${idx + 1}...`}
                                    value={obj}
                                    onChange={(e) => handleObjectiveChange(idx, e.target.value)}
                                    className="flex-1 px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveObjective(idx)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleAddObjective}
                              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-700 shadow-2xs cursor-pointer transition-all active:scale-[0.98]"
                            >
                              Add Objective
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Section 3: Required Materials */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("materials")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Required Materials</span>
                          {expandedSections.materials ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>

                        {expandedSections.materials && (
                          <div className="px-6 pb-6 animate-slideup">
                            <textarea
                              rows={3}
                              placeholder="Textbooks, resources, software..."
                              value={requiredMaterials}
                              onChange={(e) => setRequiredMaterials(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none resize-none leading-relaxed"
                            />
                          </div>
                        )}
                      </div>

                      {/* Section 4: Grading Policy */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("grading")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Grading Policy</span>
                          {expandedSections.grading ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>

                        {expandedSections.grading && (
                          <div className="px-6 pb-6 animate-slideup">
                            <textarea
                              rows={3}
                              placeholder="Breakdown of grading criteria and percentages..."
                              value={gradingPolicy}
                              onChange={(e) => setGradingPolicy(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none resize-none leading-relaxed"
                            />
                          </div>
                        )}
                      </div>

                      {/* Section 5: Weekly Schedule */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("schedule")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Weekly Schedule</span>
                          {expandedSections.schedule ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>

                        {expandedSections.schedule && (
                          <div className="px-6 pb-6 space-y-4 animate-slideup">
                            <div className="space-y-4">
                              {weeklySchedule.map((item, idx) => (
                                <div key={idx} className="p-4 bg-slate-50/50 border border-slate-150 rounded-xl space-y-3 relative shadow-2xs">
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="text-xs font-extrabold text-slate-450 shrink-0">Week {item.week}</span>
                                    <input
                                      type="text"
                                      required
                                      placeholder="Topic Title"
                                      value={item.topic}
                                      onChange={(e) => handleWeekChange(idx, "topic", e.target.value)}
                                      className="flex-1 px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-bold text-slate-800 outline-none"
                                    />
                                    {weeklySchedule.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveWeek(idx)}
                                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl cursor-pointer transition-colors"
                                      >
                                        <X className="h-4 w-4" />
                                      </button>
                                    )}
                                  </div>
                                  <textarea
                                    required
                                    rows={2}
                                    placeholder="Topic Description..."
                                    value={item.description}
                                    onChange={(e) => handleWeekChange(idx, "description", e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none resize-none"
                                  />
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleAddWeek}
                              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-700 shadow-2xs cursor-pointer transition-all active:scale-[0.98]"
                            >
                              Add Week
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Section 6: Course Policies */}
                      <div className="overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleSection("policies")}
                          className="w-full flex items-center justify-between p-5 font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                        >
                          <span>Course Policies</span>
                          {expandedSections.policies ? <ChevronUp className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450" />}
                        </button>

                        {expandedSections.policies && (
                          <div className="px-6 pb-6 animate-slideup">
                            <textarea
                              rows={3}
                              placeholder="Academic integrity, late submission penalties, attendance policies..."
                              value={coursePolicies}
                              onChange={(e) => setCoursePolicies(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-xs font-semibold text-slate-800 outline-none resize-none leading-relaxed"
                            />
                          </div>
                        )}
                      </div>

                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-slate-150">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={triggerSyllabusGeneration}
                          className="flex items-center gap-1.5 px-4.5 py-2.5 bg-white border border-slate-250 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-700 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
                        >
                          <RotateCw className="h-4 w-4" />
                          <span>Regenerate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSyllabusSubTab("preview")}
                          className="px-4.5 py-2.5 bg-white border border-slate-250 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-700 transition-colors cursor-pointer shadow-xs active:scale-[0.98]"
                        >
                          Preview
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSyllabusSubTab("preview")}
                        className="flex items-center gap-1.5 px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm shadow-[#0f9f7d]/10 active:scale-[0.98]"
                      >
                        <Check className="h-4 w-4" />
                        <span>Continue</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* PREVIEW SUB-TAB */}
              {syllabusSubTab === "preview" && (
                <div className="space-y-6 max-w-5xl mx-auto">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-xl font-bold text-slate-900">Syllabus Preview & Review</h2>
                    <p className="text-xs text-slate-500 font-semibold">Read-only view of the syllabus. Make sure everything is correct before final creation.</p>
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-3xl p-8 shadow-xs space-y-6">
                      <div className="border-b border-slate-150 pb-4">
                        <h3 className="text-2xl font-black text-slate-900">{courseName}</h3>
                        <div className="flex gap-4 mt-2 text-xs font-bold text-slate-450">
                          <span>Instructor: <span className="text-slate-700">{instructorName}</span></span>
                          <span>Term: <span className="text-slate-700">{term}</span></span>
                        </div>
                        <div className="flex gap-4 mt-1 text-[11px] font-semibold text-slate-400">
                          <span>Subject: {subject}</span>
                          <span>Grade Level: {gradeLevel}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Course Overview</h4>
                        <p className="text-sm font-semibold text-slate-700 leading-relaxed whitespace-pre-wrap">{courseDesc}</p>
                      </div>

                      {learningObjectives.length > 0 && (
                        <div className="space-y-2 pt-4 border-t border-slate-150">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Learning Objectives</h4>
                          <ul className="list-disc pl-5 text-sm font-semibold text-slate-700 space-y-1">
                            {learningObjectives.filter(obj => obj.trim() !== "").map((obj, i) => (
                              <li key={i}>{obj}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {requiredMaterials && (
                        <div className="space-y-2 pt-4 border-t border-slate-150">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Required Materials</h4>
                          <p className="text-sm font-semibold text-slate-700 leading-relaxed whitespace-pre-wrap">{requiredMaterials}</p>
                        </div>
                      )}

                      {gradingPolicy && (
                        <div className="space-y-2 pt-4 border-t border-slate-150">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Grading Policy</h4>
                          <p className="text-sm font-semibold text-slate-700 leading-relaxed whitespace-pre-wrap">{gradingPolicy}</p>
                        </div>
                      )}

                      {weeklySchedule.length > 0 && (
                        <div className="space-y-4 pt-4 border-t border-slate-150">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Weekly Schedule</h4>
                          <div className="relative border-l-2 border-slate-200 pl-4 ml-2 space-y-6">
                            {weeklySchedule.map((item, idx) => (
                              <div key={idx} className="relative">
                                {/* timeline bullet */}
                                <div className="absolute -left-[23px] top-1.5 h-3 w-3 rounded-full bg-[#0f9f7d] border-2 border-white shadow-xs"></div>
                                <h5 className="font-extrabold text-sm text-slate-800">Week {item.week}: {item.topic}</h5>
                                <p className="text-xs font-semibold text-slate-450 mt-1 leading-relaxed">{item.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {coursePolicies && (
                        <div className="space-y-2 pt-4 border-t border-slate-150">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Course Policies</h4>
                          <p className="text-sm font-semibold text-slate-700 leading-relaxed whitespace-pre-wrap">{coursePolicies}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-slate-150">
                      <button
                        type="button"
                        onClick={() => setSyllabusSubTab("edit")}
                        className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-650 transition-colors cursor-pointer bg-white"
                      >
                        Go Back
                      </button>
                      <button
                        type="submit"
                        disabled={saveLoading}
                        className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm shadow-[#0f9f7d]/10"
                      >
                        {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        <span>Save and Create Course</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
