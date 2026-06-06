"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  Trash2, 
  FileText, 
  BookOpen, 
  CheckSquare, 
  HelpCircle, 
  Monitor, 
  Users, 
  MessageSquare, 
  FlaskConical, 
  FolderOpen, 
  ClipboardList,
  Loader2,
  X,
  ArrowLeft
} from "lucide-react";
import { API_BASE_URL } from "@/config";

interface RubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

interface AssessmentType {
  id: string;
  title: string;
  description: string;
  badges: string[];
  icon: React.ReactNode;
  defaultRubric: RubricItem[];
  defaultInstructions: string;
}

export default function CreateAssignmentPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  
  // Creation Steps State: 1 = Selection Grid, 2 = Form Details
  const [step, setStep] = useState<number>(1);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);

  // Form State
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentCourseId, setAssignmentCourseId] = useState("");
  const [assignmentDueDate, setAssignmentDueDate] = useState("");
  const [assignmentStatus, setAssignmentStatus] = useState<"active" | "draft" | "archived">("active");
  const [rubric, setRubric] = useState<RubricItem[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  const assessmentTypes: AssessmentType[] = [
    {
      id: "essay",
      title: "Essay",
      description: "A written composition on a particular subject",
      badges: ["instructions", "rubric"],
      icon: <FileText className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Write an essay of 1000-1500 words on the selected topic. Provide a clear thesis statement, structured argument paragraphs, and academic evidence to support your claims.",
      defaultRubric: [
        { criteriaName: "Content & Relevance", maxPoints: 40, description: "Depth of content and direct response to prompt." },
        { criteriaName: "Organization & Structure", maxPoints: 30, description: "Flow, introduction, conclusions, and paragraph transitions." },
        { criteriaName: "Grammar & Style", maxPoints: 30, description: "Syntax, vocabulary, spelling, and spelling errors." }
      ]
    },
    {
      id: "research-paper",
      title: "Research Paper",
      description: "An in-depth analysis requiring research and citations",
      badges: ["instructions", "rubric"],
      icon: <BookOpen className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Write a comprehensive research paper based on literature findings. Formulate a research question, document empirical findings, and structure your report according to standard academic guidelines.",
      defaultRubric: [
        { criteriaName: "Research Quality & Arguments", maxPoints: 40, description: "Depth of literature analysis and logical flow of research arguments." },
        { criteriaName: "Evidence & Citations", maxPoints: 30, description: "Appropriate use of sources and academic citation accuracy (APA/MLA)." },
        { criteriaName: "Academic Writing & Structure", maxPoints: 30, description: "Vocabulary, layout, grammar, and report structure." }
      ]
    },
    {
      id: "multiple-choice-quiz",
      title: "Multiple Choice Quiz",
      description: "Questions with several possible answers to choose from",
      badges: ["questions", "answer key"],
      icon: <CheckSquare className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Complete all multiple-choice questions. Select the single best answer for each question based on class concepts.",
      defaultRubric: [
        { criteriaName: "Quiz Performance Accuracy", maxPoints: 100, description: "Percentage of correct answers selected in the test." }
      ]
    },
    {
      id: "short-answer-test",
      title: "Short Answer Test",
      description: "Questions requiring brief written responses",
      badges: ["questions", "answer key", "rubric"],
      icon: <HelpCircle className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Explain key concepts briefly. Each response should be concise and complete, keeping answers between 2-4 sentences.",
      defaultRubric: [
        { criteriaName: "Factual Accuracy", maxPoints: 50, description: "Accuracy of the information and direct answers to questions." },
        { criteriaName: "Clarity of Explanation", maxPoints: 30, description: "Well-reasoned responses demonstrating mastery of topic." },
        { criteriaName: "Conciseness", maxPoints: 20, description: "Keeping details relevant and within length limits." }
      ]
    },
    {
      id: "presentation",
      title: "Presentation",
      description: "Oral delivery of information or a project",
      badges: ["instructions", "rubric"],
      icon: <Monitor className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Prepare slides and present topic orally. Submissions must include visual slides (PDF or PPT) and talking notes outline.",
      defaultRubric: [
        { criteriaName: "Delivery & Slides Quality", maxPoints: 40, description: "Clarity of speech, visual appeal of slides, and audience engagement." },
        { criteriaName: "Subject Matter & Content", maxPoints: 40, description: "Information accuracy, presentation structure, and depth." },
        { criteriaName: "Q&A Response", maxPoints: 20, description: "Ability to address questions from the audience." }
      ]
    },
    {
      id: "group-project",
      title: "Group Project",
      description: "Collaborative work among multiple students",
      badges: ["instructions", "rubric", "peer evaluation"],
      icon: <Users className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Work with team members to deliver a comprehensive project solution. Submit a single group report and an individual peer assessment form.",
      defaultRubric: [
        { criteriaName: "Deliverable Excellence", maxPoints: 50, description: "Overall quality and accuracy of the group's final output." },
        { criteriaName: "Collaboration & Teamwork", maxPoints: 30, description: "Equitable contribution, group coordination, and task allocation." },
        { criteriaName: "Individual Reflection", maxPoints: 20, description: "Self-assessment and peer reviews standard." }
      ]
    },
    {
      id: "discussion",
      title: "Discussion",
      description: "Guided conversation on a specific topic",
      badges: ["instructions", "participation criteria"],
      icon: <MessageSquare className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Engage in class debate. Publish an original critique of the topic and post at least two reviews/constructive responses to peers.",
      defaultRubric: [
        { criteriaName: "Initial Critique Quality", maxPoints: 50, description: "Depth of original post, argumentation, and relevance." },
        { criteriaName: "Peer Engagement & Debates", maxPoints: 30, description: "Interaction quality and contribution to class discussions." },
        { criteriaName: "Professionalism & Tone", maxPoints: 20, description: "Grammar, academic tone, and respectful replies." }
      ]
    },
    {
      id: "lab-report",
      title: "Lab Report",
      description: "Documentation of an experiment or investigation",
      badges: ["instructions", "rubric", "checklist"],
      icon: <FlaskConical className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Document procedures and findings of the scientific investigation. Standard formatting: Abstract, Intro, Methods, Results, Analysis, and References.",
      defaultRubric: [
        { criteriaName: "Methodology & Data Reporting", maxPoints: 40, description: "Accuracy of raw findings data, charts, and method reporting." },
        { criteriaName: "Analysis & Scientific Conclusions", maxPoints: 40, description: "Interpretation of findings in relation to hypothesis." },
        { criteriaName: "Structure & Lab Safety Check", maxPoints: 20, description: "Logical sections, citations, and safety protocols review." }
      ]
    },
    {
      id: "portfolio",
      title: "Portfolio",
      description: "Collection of work demonstrating skills and growth",
      badges: ["instructions", "rubric"],
      icon: <FolderOpen className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Select highlights of work created throughout the course. Include a critical introduction explaining growth and portfolio objectives.",
      defaultRubric: [
        { criteriaName: "Selection of Artifacts", maxPoints: 40, description: "Variety and relevance of projects chosen for display." },
        { criteriaName: "Critical Self-Reflection", maxPoints: 40, description: "Depth of critiques explaining weaknesses and progress." },
        { criteriaName: "Organization & Presentation", maxPoints: 20, description: "Visual design, user experience, and structure." }
      ]
    },
    {
      id: "case-study",
      title: "Case Study",
      description: "Analysis of a specific instance or scenario",
      badges: ["instructions", "rubric"],
      icon: <ClipboardList className="h-5 w-5 text-[#0f9f7d]" />,
      defaultInstructions: "Read the case profile context document. Diagnose core failures, outline possible strategic alternatives, and recommend a detailed solution.",
      defaultRubric: [
        { criteriaName: "Problem Diagnostics", maxPoints: 30, description: "Factual understanding of case constraints and core challenges." },
        { criteriaName: "Strategic Options Critique", maxPoints: 40, description: "Logical pros/cons analysis of different alternative paths." },
        { criteriaName: "Recommendations & Action Steps", maxPoints: 30, description: "Actionable details and implementation timeline." }
      ]
    }
  ];

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(userJson);
    setUser(parsedUser);
    
    // Fetch courses
    fetch(`${API_BASE_URL}/api/courses?creatorId=${parsedUser.id}`)
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Failed to load courses");
      })
      .then(data => setCourses(data))
      .catch(err => console.error("Courses load error:", err));
  }, [router]);

  const handleSelectType = (typeId: string) => {
    setSelectedTypeId(typeId);
  };

  const handleContinue = () => {
    if (!selectedTypeId) return;
    router.push(`/dashboard/assignments/create/essay?type=${selectedTypeId}`);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle || !assignmentDesc || rubric.length === 0) return;
    
    const totalPoints = rubric.reduce((sum, item) => sum + item.maxPoints, 0);
    if (totalPoints === 0) {
      alert("Rubric total points must be greater than 0");
      return;
    }

    setSaveLoading(true);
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
        router.push("/dashboard/assignments");
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to create assignment");
      }
    } catch (err) {
      alert("Error occurred while creating assignment");
    } finally {
      setSaveLoading(false);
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

  return (
    <div className="min-h-[80vh] flex flex-col justify-between py-2">
      {step === 1 ? (
        <div className="space-y-12 flex-1 flex flex-col justify-between">
          {/* STEP 1: Assessment Selection Grid */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Create New Assessment</h1>
              <p className="text-slate-500 font-semibold mt-1">Select the type of assessment you want to create</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {assessmentTypes.map((type) => {
                const isSelected = selectedTypeId === type.id;
                return (
                  <div
                    key={type.id}
                    onClick={() => handleSelectType(type.id)}
                    className={`bg-white border rounded-2xl p-6 hover:shadow-md transition-all duration-300 cursor-pointer relative group flex flex-col justify-between h-48 ${
                      isSelected 
                        ? "border-[#0f9f7d] bg-[#0f9f7d]/5 ring-1 ring-[#0f9f7d]" 
                        : "border-slate-150 hover:border-emerald-100"
                    }`}
                  >
                    <div>
                      {/* Icon */}
                      <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-200/60">
                        {type.icon}
                      </div>

                      {/* Title & Desc */}
                      <h3 className="font-extrabold text-slate-900 text-lg mt-4 leading-tight group-hover:text-[#0f9f7d] transition-colors">
                        {type.title}
                      </h3>
                      <p className="text-slate-500 text-xs md:text-sm mt-1.5 font-semibold line-clamp-2 leading-relaxed">
                        {type.description}
                      </p>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {type.badges.map((badge, idx) => (
                        <span 
                          key={idx} 
                          className="text-[10px] bg-slate-100/80 text-slate-500 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 1 Actions */}
          <div className="flex justify-between items-center mt-12 pt-6 border-t border-slate-150">
            <Link 
              href="/dashboard/assignments" 
              className="px-5 py-2.5 border border-slate-250 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-650 transition-colors cursor-pointer"
            >
              Cancel
            </Link>
            <button
              onClick={handleContinue}
              disabled={!selectedTypeId}
              className="px-6 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 text-sm font-bold rounded-xl transition-all cursor-pointer shadow-sm active:scale-[0.98] disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        </div>
      ) : (
        /* STEP 2: Assessment Details Configuration Form */
        <div className="space-y-6 animate-slideup">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStep(1)}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-450 hover:text-slate-700 cursor-pointer transition-colors bg-white shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Configure Assignment Details</h1>
              <p className="text-xs text-slate-500 font-semibold">Customize grading rubric and topic criteria for AI checks</p>
            </div>
          </div>

          <form onSubmit={handleCreateAssignment} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Title, Course, Due Date, Instructions */}
              <div className="space-y-5 bg-white border border-slate-150 rounded-2xl p-6 shadow-xs">
                <h3 className="font-extrabold text-sm text-slate-800 border-b border-slate-100 pb-3">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-750 mb-1.5">
                      Target Course
                    </label>
                    <select
                      value={assignmentCourseId}
                      onChange={(e) => setAssignmentCourseId(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-250 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all font-medium"
                    >
                      <option value="">No Course / General</option>
                      {courses.map(c => (
                        <option key={c._id} value={c._id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-750 mb-1.5">
                      Publish Status
                    </label>
                    <select
                      value={assignmentStatus}
                      onChange={(e) => setAssignmentStatus(e.target.value as any)}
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
                    <label className="block text-sm font-bold text-slate-755 mb-1.5">
                      Assignment Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. History Essay, Physics Lab Report"
                      value={assignmentTitle}
                      onChange={(e) => setAssignmentTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-bold text-slate-755 mb-1.5">
                      Due Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={assignmentDueDate}
                      onChange={(e) => setAssignmentDueDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-755 mb-1.5">
                    Instructions & Guidelines
                  </label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Enter instructions. AI will evaluate relevance checks against this description."
                    value={assignmentDesc}
                    onChange={(e) => setAssignmentDesc(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Right Column: Grading Rubric Designer */}
              <div className="space-y-4 bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-sm text-slate-800">Grading Rubric Criteria</h3>
                    <button
                      type="button"
                      onClick={handleAddCriteria}
                      className="text-xs font-bold text-[#0f9f7d] hover:text-[#0c8568] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Criteria
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {rubric.map((item, idx) => (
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
                            placeholder="Points"
                            value={item.maxPoints || ""}
                            onChange={(e) => handleRubricChange(idx, "maxPoints", e.target.value)}
                            className="w-20 px-3 py-1.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-lg text-xs text-slate-900 outline-none"
                          />
                          {rubric.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCriteria(idx)}
                              className="text-red-500 hover:bg-red-50 hover:text-red-755 p-1.5 rounded-lg cursor-pointer transition-colors"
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

                <div className="text-right text-xs font-bold text-slate-500 pt-3 border-t border-slate-100">
                  Total Points: <span className="text-sm font-extrabold text-[#0f9f7d]">{rubric.reduce((sum, r) => sum + r.maxPoints, 0)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-150">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-250 hover:bg-slate-55 text-sm font-semibold rounded-xl text-slate-650 transition-colors cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="submit"
                disabled={saveLoading}
                className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm shadow-[#0f9f7d]/10"
              >
                {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Assignment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
