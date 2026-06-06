"use client";

import { useState } from "react";
import { 
  Search, 
  Upload, 
  Plus, 
  ChevronDown, 
  MoreVertical, 
  X, 
  Check, 
  Users, 
  Mail, 
  BookOpen, 
  Clock, 
  Shield,
  Trash2,
  Edit2
} from "lucide-react";

interface Student {
  id: string;
  name: string;
  email: string;
  className: string;
  submissions: number;
  lastActive: string;
}

interface CoTeacher {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: "active" | "invited";
}

export default function ClassroomPage() {
  // Tabs: "students" | "coteachers"
  const [activeTab, setActiveTab] = useState<"students" | "coteachers">("students");

  // Mock Students Data
  const [students, setStudents] = useState<Student[]>([
    { id: "1", name: "Alex Johnson", email: "alex.j@example.com", className: "English 101", submissions: 12, lastActive: "2 days ago" },
    { id: "2", name: "Jamie Smith", email: "jamie.s@example.com", className: "English 101", submissions: 10, lastActive: "1 day ago" },
    { id: "3", name: "Taylor Brown", email: "taylor.b@example.com", className: "History 202", submissions: 8, lastActive: "Today" },
    { id: "4", name: "Morgan Davis", email: "morgan.d@example.com", className: "Math 303", submissions: 15, lastActive: "3 days ago" },
    { id: "5", name: "Casey Wilson", email: "casey.w@example.com", className: "Science 404", submissions: 9, lastActive: "Yesterday" },
    { id: "6", name: "Riley Garcia", email: "riley.g@example.com", className: "English 101", submissions: 11, lastActive: "Today" },
    { id: "7", name: "Jordan Lee", email: "jordan.l@example.com", className: "History 202", submissions: 7, lastActive: "4 days ago" },
    { id: "8", name: "Avery Martinez", email: "avery.m@example.com", className: "Math 303", submissions: 14, lastActive: "Yesterday" },
  ]);

  // Mock Co-Teachers Data
  const [coTeachers, setCoTeachers] = useState<CoTeacher[]>([
    { id: "1", name: "Sarah Jenkins", email: "s.jenkins@example.com", department: "English Literature", role: "Co-Teacher", status: "active" },
    { id: "2", name: "David Ross", email: "d.ross@example.com", department: "Mathematics", role: "Assistant", status: "active" },
    { id: "3", name: "Elena Petrova", email: "e.petrova@example.com", department: "Social Studies", role: "Co-Teacher", status: "invited" },
  ]);

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassFilter, setSelectedClassFilter] = useState("All Classes");
  const [showClassDropdown, setShowClassDropdown] = useState(false);

  // Table Selection State
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedCoTeacherIds, setSelectedCoTeacherIds] = useState<string[]>([]);

  // Modals Open State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddCoTeacherModal, setShowAddCoTeacherModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Row Actions Dropdown State
  const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);

  // Form inputs
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [newStudentClass, setNewStudentClass] = useState("English 101");
  const [newStudentSubs, setNewStudentSubs] = useState("0");

  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherEmail, setNewTeacherEmail] = useState("");
  const [newTeacherDept, setNewTeacherDept] = useState("English Literature");
  const [newTeacherRole, setNewTeacherRole] = useState("Co-Teacher");

  const [importFile, setImportFile] = useState<File | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  // Checkbox functions
  const handleSelectAllStudents = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedStudentIds(filteredStudents.map(s => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleSelectStudent = (id: string) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter(item => item !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  const handleSelectAllCoTeachers = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedCoTeacherIds(coTeachers.map(t => t.id));
    } else {
      setSelectedCoTeacherIds([]);
    }
  };

  const handleSelectCoTeacher = (id: string) => {
    if (selectedCoTeacherIds.includes(id)) {
      setSelectedCoTeacherIds(selectedCoTeacherIds.filter(item => item !== id));
    } else {
      setSelectedCoTeacherIds([...selectedCoTeacherIds, id]);
    }
  };

  // Add handlers
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentEmail) return;

    const newStudent: Student = {
      id: String(students.length + 1),
      name: newStudentName,
      email: newStudentEmail,
      className: newStudentClass,
      submissions: Number(newStudentSubs) || 0,
      lastActive: "Today"
    };

    setStudents([newStudent, ...students]);
    setNewStudentName("");
    setNewStudentEmail("");
    setNewStudentSubs("0");
    setShowAddStudentModal(false);
  };

  const handleAddCoTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName || !newTeacherEmail) return;

    const newTeacher: CoTeacher = {
      id: String(coTeachers.length + 1),
      name: newTeacherName,
      email: newTeacherEmail,
      department: newTeacherDept,
      role: newTeacherRole,
      status: "invited"
    };

    setCoTeachers([newTeacher, ...coTeachers]);
    setNewTeacherName("");
    setNewTeacherEmail("");
    setShowAddCoTeacherModal(false);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;

    // Simulate parse file and import 3 new students
    const imported: Student[] = [
      { id: String(students.length + 1), name: "John Doe (Imported)", email: "j.doe@example.com", className: "English 101", submissions: 0, lastActive: "Just Imported" },
      { id: String(students.length + 2), name: "Jane Miller (Imported)", email: "j.miller@example.com", className: "Math 303", submissions: 3, lastActive: "Just Imported" },
    ];

    setStudents([...imported, ...students]);
    setImportSuccess(true);
    setTimeout(() => {
      setImportFile(null);
      setImportSuccess(false);
      setShowImportModal(false);
    }, 1200);
  };

  // Delete Handlers
  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
    setSelectedStudentIds(selectedStudentIds.filter(item => item !== id));
    setActiveRowMenu(null);
  };

  const handleDeleteCoTeacher = (id: string) => {
    setCoTeachers(coTeachers.filter(t => t.id !== id));
    setSelectedCoTeacherIds(selectedCoTeacherIds.filter(item => item !== id));
    setActiveRowMenu(null);
  };

  // Filter students based on search and class dropdown select
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesClass = selectedClassFilter === "All Classes" || s.className === selectedClassFilter;
    
    return matchesSearch && matchesClass;
  });

  // Filter co-teachers based on search
  const filteredCoTeachers = coTeachers.filter(t => {
    return t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
           t.department.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Classes list for dropdown
  const classesList = ["All Classes", "English 101", "History 202", "Math 303", "Science 404"];

  return (
    <>
      <div className="space-y-6 animate-slideup">
      {/* Header Row matching screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Classroom Management</h1>
          <p className="text-slate-500 font-semibold mt-1">Manage your students and co-teachers for all your classes</p>
        </div>
        <button
          onClick={() => setShowAddCoTeacherModal(true)}
          className="flex items-center justify-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-5 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-sm shadow-sm shadow-[#0f9f7d]/10 hover:shadow-md hover:shadow-[#0f9f7d]/20 active:scale-[0.98]"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Co-Teacher</span>
        </button>
      </div>

      {/* Tabs Layout */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-1">
        <div className="flex bg-slate-100/60 p-1.5 rounded-2xl gap-1">
          <button
            onClick={() => {
              setActiveTab("students");
              setSearchQuery("");
            }}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "students" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
                : "text-slate-505 hover:text-slate-900 hover:bg-slate-200/40"
            }`}
          >
            Students
          </button>
          <button
            onClick={() => {
              setActiveTab("coteachers");
              setSearchQuery("");
            }}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "coteachers" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-150" 
                : "text-slate-505 hover:text-slate-900 hover:bg-slate-200/40"
            }`}
          >
            Co-Teachers
          </button>
        </div>
      </div>

      {/* STAT CARDS - Updates based on active tab */}
      {activeTab === "students" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Students</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">127</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Classes</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">5</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average Class Size</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">25</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Submissions This Month</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">342</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Co-Teachers</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">{coTeachers.length}</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Departments</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">3</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Invites</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">1</span>
          </div>
          <div className="bg-white border border-slate-150 rounded-2xl p-5 hover:shadow-md transition-all shadow-xs">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Shared Classes</span>
            <span className="block text-2xl font-black text-slate-800 mt-1">5</span>
          </div>
        </div>
      )}

      {/* Main Section Heading */}
      <div className="pt-2">
        <h2 className="text-xl font-bold text-slate-900">{activeTab === "students" ? "Students" : "Co-Teachers"}</h2>
      </div>

      {/* ACTIONS ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder={activeTab === "students" ? "Search students..." : "Search co-teachers..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] focus:ring-2 focus:ring-[#0f9f7d]/20 rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold shadow-xs"
          />
        </div>

        {/* Buttons / Dropdowns */}
        <div className="flex items-center gap-3">
          {activeTab === "students" && (
            <>
              {/* Import Students */}
              <button
                onClick={() => setShowImportModal(true)}
                className="flex items-center gap-2 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 bg-white text-slate-700 font-bold px-4 py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-[0.98]"
              >
                <Upload className="h-4 w-4" />
                <span>Import Students</span>
              </button>

              {/* Add Student */}
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="flex items-center gap-2 bg-[#0f9f7d] hover:bg-[#0c8568] px-4 py-2.5 rounded-xl text-white font-bold transition-all cursor-pointer text-xs shadow-sm active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Student</span>
              </button>

              {/* Class Filter Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowClassDropdown(!showClassDropdown)}
                  className="flex items-center gap-2 border border-slate-200 hover:bg-slate-50 bg-white text-slate-800 font-bold px-4 py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-xs min-w-[120px] justify-between"
                >
                  <span>{selectedClassFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </button>
                {showClassDropdown && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-20 animate-slideup">
                    {classesList.map((cls) => (
                      <button
                        key={cls}
                        onClick={() => {
                          setSelectedClassFilter(cls);
                          setShowClassDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ROSTER TABLES */}
      {activeTab === "students" ? (
        /* STUDENTS TABLE */
        <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold text-xs select-none">
                  <th className="py-4 px-6 w-12 text-center">
                    <input 
                      type="checkbox"
                      checked={filteredStudents.length > 0 && selectedStudentIds.length === filteredStudents.length}
                      onChange={handleSelectAllStudents}
                      className="rounded border-slate-350 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4 cursor-pointer"
                    />
                  </th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Class</th>
                  <th className="py-4 px-6">Submissions</th>
                  <th className="py-4 px-6">Last Active</th>
                  <th className="py-4 px-6 w-16 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                      No students found matching your query.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isRowSelected = selectedStudentIds.includes(student.id);
                    return (
                      <tr 
                        key={student.id} 
                        className={`hover:bg-slate-50/50 transition-colors ${
                          isRowSelected ? "bg-[#0f9f7d]/5 hover:bg-[#0f9f7d]/8" : ""
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-4 px-6 text-center">
                          <input 
                            type="checkbox"
                            checked={isRowSelected}
                            onChange={() => handleSelectStudent(student.id)}
                            className="rounded border-slate-300 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4 cursor-pointer"
                          />
                        </td>
                        {/* Name */}
                        <td className="py-4 px-6 font-bold text-slate-900">{student.name}</td>
                        {/* Email */}
                        <td className="py-4 px-6 text-slate-505 font-mono text-xs">{student.email}</td>
                        {/* Class */}
                        <td className="py-4 px-6 text-slate-600">{student.className}</td>
                        {/* Submissions Count */}
                        <td className="py-4 px-6 text-slate-800 font-bold pl-12">{student.submissions}</td>
                        {/* Last Active */}
                        <td className="py-4 px-6 text-slate-450">{student.lastActive}</td>
                        {/* Dropdown Menu */}
                        <td className="py-4 px-6 text-center relative">
                          <button
                            onClick={() => setActiveRowMenu(activeRowMenu === student.id ? null : student.id)}
                            className="p-1 hover:bg-slate-100 rounded-lg text-slate-450 hover:text-slate-700 transition-colors cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          
                          {activeRowMenu === student.id && (
                            <div className="absolute right-6 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-35 animate-slideup">
                              <button
                                onClick={() => handleDeleteStudent(student.id)}
                                className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50/50 flex items-center gap-2 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete student</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CO-TEACHERS TABLE */
        <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold text-xs select-none">
                  <th className="py-4 px-6 w-12 text-center">
                    <input 
                      type="checkbox"
                      checked={coTeachers.length > 0 && selectedCoTeacherIds.length === coTeachers.length}
                      onChange={handleSelectAllCoTeachers}
                      className="rounded border-slate-350 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4 cursor-pointer"
                    />
                  </th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 w-16 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredCoTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                      No co-teachers found matching your query.
                    </td>
                  </tr>
                ) : (
                  filteredCoTeachers.map((teacher) => {
                    const isRowSelected = selectedCoTeacherIds.includes(teacher.id);
                    return (
                      <tr 
                        key={teacher.id} 
                        className={`hover:bg-slate-50/50 transition-colors ${
                          isRowSelected ? "bg-[#0f9f7d]/5 hover:bg-[#0f9f7d]/8" : ""
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-4 px-6 text-center">
                          <input 
                            type="checkbox"
                            checked={isRowSelected}
                            onChange={() => handleSelectCoTeacher(teacher.id)}
                            className="rounded border-slate-300 text-[#0f9f7d] focus:ring-[#0f9f7d]/20 h-4 w-4 cursor-pointer"
                          />
                        </td>
                        {/* Name */}
                        <td className="py-4 px-6 font-bold text-slate-900">{teacher.name}</td>
                        {/* Email */}
                        <td className="py-4 px-6 text-slate-505 font-mono text-xs">{teacher.email}</td>
                        {/* Department */}
                        <td className="py-4 px-6 text-slate-600">{teacher.department}</td>
                        {/* Role */}
                        <td className="py-4 px-6 text-slate-800">{teacher.role}</td>
                        {/* Status */}
                        <td className="py-4 px-6">
                          {teacher.status === "active" ? (
                            <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-[#0f9f7d] border border-emerald-100 px-2.5 py-0.5 rounded-full font-bold">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] bg-amber-50 text-amber-600 border border-amber-150 px-2.5 py-0.5 rounded-full font-bold animate-pulse">
                              Invited
                            </span>
                          )}
                        </td>
                        {/* Dropdown Menu */}
                        <td className="py-4 px-6 text-center relative">
                          <button
                            onClick={() => setActiveRowMenu(activeRowMenu === teacher.id ? null : teacher.id)}
                            className="p-1 hover:bg-slate-100 rounded-lg text-slate-450 hover:text-slate-700 transition-colors cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          
                          {activeRowMenu === teacher.id && (
                            <div className="absolute right-6 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-35 animate-slideup">
                              <button
                                onClick={() => handleDeleteCoTeacher(teacher.id)}
                                className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50/50 flex items-center gap-2 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete teacher</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      </div>

      {/* MODAL: ADD STUDENT */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadein p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative animate-slideup">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Add Student</h2>
              <button 
                onClick={() => setShowAddStudentModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-50 cursor-pointer transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Student Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Johnson"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. alex.j@example.com"
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Assigned Class</label>
                <select
                  value={newStudentClass}
                  onChange={(e) => setNewStudentClass(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                >
                  <option value="English 101">English 101</option>
                  <option value="History 202">History 202</option>
                  <option value="Math 303">Math 303</option>
                  <option value="Science 404">Science 404</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Starting Submissions Count</label>
                <input
                  type="number"
                  min="0"
                  value={newStudentSubs}
                  onChange={(e) => setNewStudentSubs(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CO-TEACHER */}
      {showAddCoTeacherModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadein p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative animate-slideup">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Add Co-Teacher</h2>
              <button 
                onClick={() => setShowAddCoTeacherModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-50 cursor-pointer transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddCoTeacherSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Co-Teacher Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. s.jenkins@example.com"
                  value={newTeacherEmail}
                  onChange={(e) => setNewTeacherEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Department</label>
                <select
                  value={newTeacherDept}
                  onChange={(e) => setNewTeacherDept(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                >
                  <option value="English Literature">English Literature</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Social Studies">Social Studies</option>
                  <option value="Sciences">Sciences</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Access Role</label>
                <select
                  value={newTeacherRole}
                  onChange={(e) => setNewTeacherRole(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:border-[#0f9f7d] rounded-xl text-sm text-slate-900 outline-none transition-all font-semibold"
                >
                  <option value="Co-Teacher">Co-Teacher</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Observer">Observer</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCoTeacherModal(false)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: IMPORT STUDENTS */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadein p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative animate-slideup">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0f9f7d]"></div>
            
            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Import Students</h2>
              <button 
                onClick={() => setShowImportModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-50 cursor-pointer transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="p-6 space-y-4">
              {importSuccess ? (
                <div className="py-8 flex flex-col items-center justify-center space-y-3">
                  <div className="p-3 bg-emerald-50 text-[#0f9f7d] rounded-full">
                    <Check className="h-8 w-8 animate-bounce" />
                  </div>
                  <h3 className="font-bold text-slate-800">Students Imported Successfully!</h3>
                  <p className="text-xs text-slate-500 font-semibold">Adding new records to your database...</p>
                </div>
              ) : (
                <>
                  <div 
                    onClick={() => document.getElementById("csv-file-input")?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-[#0f9f7d] bg-slate-50/20 hover:bg-[#0f9f7d]/5 rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center h-48 group shadow-xs"
                  >
                    <input
                      type="file"
                      id="csv-file-input"
                      accept=".csv,.xlsx"
                      onChange={(e) => {
                        const files = e.target.files;
                        if (files && files.length > 0) {
                          setImportFile(files[0]);
                        }
                      }}
                      className="hidden"
                    />
                    <div className="p-3 bg-emerald-50 rounded-xl text-[#0f9f7d] mb-3 group-hover:scale-105 transition-transform">
                      <Upload className="h-5.5 w-5.5" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">
                      {importFile ? importFile.name : "Upload Student Roster File"}
                    </h4>
                    <p className="text-slate-400 font-semibold text-xs mt-1 max-w-xs leading-relaxed">
                      Select a CSV or Excel spreadsheet containing Name, Email, and Class columns.
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowImportModal(false)}
                      className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-sm font-semibold rounded-xl text-slate-600 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!importFile}
                      className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] disabled:bg-slate-100 text-white disabled:text-slate-400 text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm disabled:cursor-not-allowed"
                    >
                      Process Import
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
