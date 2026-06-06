"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  ArrowLeft,
  Sparkles,
  Check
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
    defaultInstructions: "Write a comprehensive research paper based on literature findings. Formulate a research question, document empirical findings, and structure your report according to APA formatting standards.",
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

function CreateEssayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type") || "essay";
  
  const [user, setUser] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  
  // Steps: 1 = Essay Form, 2 = AI Generating Loader, 3 = Rubric Review
  const [step, setStep] = useState<number>(1);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Form State
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentCourseId, setAssignmentCourseId] = useState("");
  const [assignmentDueDate, setAssignmentDueDate] = useState("");
  const [assignmentStatus, setAssignmentStatus] = useState<"active" | "draft" | "archived">("active");
  
  // Custom Essay page form fields
  const [learningObjectives, setLearningObjectives] = useState("");
  const [publishToCanvas, setPublishToCanvas] = useState(false);
  const [publishToClassroom, setPublishToClassroom] = useState(false);

  // Rubric State
  const [rubric, setRubric] = useState<RubricItem[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  // Retrieve current active type config based on type query parameter
  const selectedType = assessmentTypes.find(t => t.id === typeParam) || assessmentTypes[0];

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(userJson);
    setUser(parsedUser);
    
    // Prefill form values with selected type default templates
    setAssignmentTitle(selectedType.title + " Assignment");
    setAssignmentDesc(selectedType.defaultInstructions);
    setRubric(selectedType.defaultRubric);
    
    // Fetch courses
    fetch(`${API_BASE_URL}/api/courses?creatorId=${parsedUser.id}`)
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Failed to load courses");
      })
      .then(data => setCourses(data))
      .catch(err => console.error("Courses load error:", err));
  }, [selectedType, router]);

  // Handle step 1 Continue to Generation
  const handleContinueToGeneration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle || !assignmentCourseId) {
      alert("Please enter an assignment title and select a course");
      return;
    }
    
    // Set step to loading screen
    setStep(2);
    setGenerationProgress(0);

    // Mock progress loader
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep(3); // Go to rubric review
          return 100;
        }
        return prev + 20;
      });
    }, 250);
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
      // Append learning objectives to description if specified
      let finalDescription = assignmentDesc;
      if (learningObjectives.trim()) {
        finalDescription += `\n\nLearning Objectives:\n${learningObjectives}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: user.id,
          courseId: assignmentCourseId,
          title: assignmentTitle,
          description: finalDescription,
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
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-6 animate-slideup">
          {/* Back Navigation Bar matching screenshot */}
          <div className="flex items-center gap-2">
            <Link 
              href="/dashboard/assignments/create" 
              className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
            <span className="text-slate-300 font-medium">•</span>
            <span className="text-sm font-bold text-slate-400">{selectedType.title} Details</span>
          </div>

          {/* Heading Section */}
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Create {selectedType.title}</h1>
            <p className="text-slate-500 font-semibold mt-1">Enter the details for your {selectedType.title.toLowerCase()}</p>
          </div>

          <form onSubmit={handleContinueToGeneration} className="max-w-4xl mx-auto space-y-6">
            {/* Basic Information Card */}
            <div className="bg-white border border-slate-150 rounded-2xl p-8 shadow-xs space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Basic Information</h2>
                <p className="text-xs text-slate-450 font-semibold mt-0.5">Enter the essential details about your {selectedType.title.toLowerCase()}</p>
              </div>

              {/* Title field */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder={`${selectedType.title} Title`}
                  value={assignmentTitle}
                  onChange={(e) => setAssignmentTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              {/* Course selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Course
                </label>
                <select
                  required
                  value={assignmentCourseId}
                  onChange={(e) => setAssignmentCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                >
                  <option value="">Select course</option>
                  {courses.map(c => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              </div>

              {/* Due date */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  value={assignmentDueDate}
                  onChange={(e) => setAssignmentDueDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={`Brief description of what students will do in this ${selectedType.title.toLowerCase()}...`}
                  value={assignmentDesc}
                  onChange={(e) => setAssignmentDesc(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold resize-none leading-relaxed"
                />
              </div>

              {/* Learning Objectives */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Learning Objectives
                </label>
                <textarea
                  rows={3}
                  placeholder="List the learning objectives this assessment addresses..."
                  value={learningObjectives}
                  onChange={(e) => setLearningObjectives(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold resize-none leading-relaxed"
                />
              </div>

              {/* LMS Integration */}
              <div className="pt-2">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">LMS Integration</span>
                
                <div className="space-y-4">
                  {/* Publish to Canvas row */}
                  <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-150 rounded-xl">
                    <label className="flex items-center gap-3 cursor-pointer text-sm font-bold text-slate-800">
                      <input 
                        type="checkbox"
                        checked={publishToCanvas}
                        onChange={(e) => setPublishToCanvas(e.target.checked)}
                        className="rounded border-slate-300 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4"
                      />
                      <span>Publish to Canvas</span>
                    </label>
                    <span className="inline-flex items-center text-xs bg-emerald-50 text-[#0f9f7d] border border-emerald-100 px-2.5 py-0.5 rounded-full font-bold">
                      Connected
                    </span>
                  </div>

                  {/* Publish to Google Classroom row */}
                  <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-150 rounded-xl">
                    <label className="flex items-center gap-3 cursor-pointer text-sm font-bold text-slate-800">
                      <input 
                        type="checkbox"
                        checked={publishToClassroom}
                        onChange={(e) => setPublishToClassroom(e.target.checked)}
                        className="rounded border-slate-300 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4"
                      />
                      <span>Publish to Google Classroom</span>
                    </label>
                    <button 
                      type="button"
                      onClick={() => setPublishToClassroom(true)}
                      className="border border-slate-200 hover:bg-slate-50 bg-white text-slate-700 font-bold px-3 py-1 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                    >
                      Connect
                    </button>
                  </div>
                </div>
              </div>

              {/* Continue to Generation button */}
              <button
                type="submit"
                disabled={!assignmentTitle || !assignmentCourseId}
                className="w-full flex items-center justify-center gap-1.5 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 py-3.5 rounded-xl font-bold text-sm transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed active:scale-[0.99]"
              >
                <span>Continue to Generation</span>
                <span className="text-lg">→</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 2: AI Loading Screen */}
      {step === 2 && (
        <div className="h-[60vh] max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-6 animate-slideup">
          <div className="p-4 bg-emerald-50 text-[#0f9f7d] rounded-full animate-bounce">
            <Sparkles className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">Analyzing Assessment Guidelines</h2>
            <p className="text-slate-500 font-semibold text-sm max-w-sm leading-relaxed">
              GradeGenie is evaluating your learning objectives to construct a custom rubric dataset...
            </p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-[#0f9f7d] h-2.5 rounded-full transition-all duration-300 ease-out" 
              style={{ width: `${generationProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* STEP 3: Rubric Verification / Submission Details Form */}
      {step === 3 && (
        <div className="space-y-6 animate-slideup">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStep(1)}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-455 hover:text-slate-700 cursor-pointer transition-colors bg-white shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Verify Generated Rubric Criteria</h1>
              <p className="text-xs text-slate-500 font-semibold">Verify or add criteria elements to guide GradeGenie's auto-grading AI</p>
            </div>
          </div>

          <form onSubmit={handleCreateAssignment} className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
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

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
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

              <div className="flex justify-between items-center text-xs font-bold text-slate-500 pt-4 mt-6 border-t border-slate-100">
                <div>
                  Publish Status:
                  <select
                    value={assignmentStatus}
                    onChange={(e) => setAssignmentStatus(e.target.value as any)}
                    className="ml-2 bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold px-2 py-1 rounded-lg focus:border-[#0f9f7d] outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  Total Points: <span className="text-sm font-extrabold text-[#0f9f7d]">{rubric.reduce((sum, r) => sum + r.maxPoints, 0)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-150">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-250 hover:bg-slate-55 text-sm font-semibold rounded-xl text-slate-655 transition-colors cursor-pointer"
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

export default function CreateEssayPage() {
  return (
    <Suspense fallback={
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#0f9f7d]" />
      </div>
    }>
      <CreateEssayContent />
    </Suspense>
  );
}
