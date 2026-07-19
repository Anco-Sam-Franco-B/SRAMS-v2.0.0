import { useState, useEffect } from "react";
import { useTrades } from "../../hooks/useTrades";
import { useClasses } from "../../hooks/useClasses";
import { useSubjects } from "../../hooks/useSubjects";
import { useAssessments } from "../../hooks/useAssessments";
import { useStudents } from "../../hooks/useStudents";
import { useTerms } from "../../hooks/useTerms";
import { useAcademicYears } from "../../hooks/useAcademicYears";
import { useMarksByAssessment, useEnterMarks, useSubmitMarks, useEditRejectedMarks } from "../../hooks/useMarks";
import { studentsApi } from "../../api/students";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { ClipboardList, ChevronRight, Check, Save, Send, AlertCircle, GraduationCap, Users, Calendar, BookOpen, Search } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

const STEPS = [
  { id: 1, label: "Year & Term", description: "Select academic year and term" },
  { id: 2, label: "Trade", description: "Select academic program" },
  { id: 3, label: "Class", description: "Select class" },
  { id: 4, label: "Subject", description: "Select subject/course" },
  { id: 5, label: "Assessment", description: "Select exam/assessment" },
  { id: 6, label: "Enter Marks", description: "Enter student marks" },
];

function useAllStudents(classId) {
  return useQuery({
    queryKey: ["students", "all", classId],
    queryFn: async () => {
      const response = await studentsApi.getAll({ class_id: classId, limit: 500 });
      return response.data;
    },
    enabled: !!classId,
  });
}

export default function TeacherMarksPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [marks, setMarks] = useState({});
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");

  const { data: yearsData, isLoading: yearsLoading } = useAcademicYears();
  const { data: termsData, isLoading: termsLoading } = useTerms();
  const { data: tradesData, isLoading: tradesLoading } = useTrades();
  const { data: classesData, isLoading: classesLoading } = useClasses(selectedTrade ? { trade_id: selectedTrade } : undefined);
  const { data: subjectsData, isLoading: subjectsLoading } = useSubjects(selectedClass ? { class_id: selectedClass } : undefined);
  const { data: assessmentsData, isLoading: assessmentsLoading } = useAssessments(selectedSubject ? { subject_id: selectedSubject } : undefined);
  const { data: studentsData, isLoading: studentsLoading } = useAllStudents(selectedClass);
  const { data: existingMarks, isLoading: marksLoading } = useMarksByAssessment(selectedAssessment);
  const enterMarks = useEnterMarks();
  const submitMarks = useSubmitMarks();
  const editRejectedMarks = useEditRejectedMarks();

  const years = yearsData?.data || yearsData || [];
  const termsList = termsData?.data || termsData || [];
  const trades = tradesData?.data || tradesData || [];
  const classes = classesData?.data || classesData || [];
  const subjects = subjectsData?.data || subjectsData || [];
  const assessments = assessmentsData?.data || assessmentsData || [];
  const students = studentsData?.data || studentsData || [];
  const existingMarksList = existingMarks?.data || existingMarks || [];

  const filteredTerms = selectedYear ? termsList.filter((t) => t.academic_year_id === selectedYear) : [];
  const filteredStudents = studentSearch
    ? students.filter((s) => s.first_name?.toLowerCase().includes(studentSearch.toLowerCase()) || s.last_name?.toLowerCase().includes(studentSearch.toLowerCase()) || s.admission_no?.toLowerCase().includes(studentSearch.toLowerCase()))
    : students;

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedYear && years.length > 0) {
      const currentYear = years.find((y) => y.is_current);
      if (currentYear) {
        setSelectedYear(currentYear.id);
      }
    }
  }, [years, selectedYear]);

  // Auto-select current term
  useEffect(() => {
    if (selectedYear && !selectedTerm && filteredTerms.length > 0) {
      const currentTerm = filteredTerms.find((t) => t.is_current);
      if (currentTerm) {
        setSelectedTerm(currentTerm.id);
      }
    }
  }, [selectedYear, filteredTerms, selectedTerm]);

  useEffect(() => {
    if (existingMarksList.length > 0 && students.length > 0) {
      const marksMap = {};
      existingMarksList.forEach((m) => { marksMap[m.student_id] = { marks: m.marks, status: m.status }; });
      setMarks(marksMap);
    }
  }, [existingMarksList, students]);

  const handleYearSelect = (yearId) => { setSelectedYear(yearId); setSelectedTerm(null); setSelectedTrade(null); setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(2); };
  const handleTermSelect = (termId) => { setSelectedTerm(termId); setSelectedTrade(null); setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(3); };
  const handleTradeSelect = (id) => { setSelectedTrade(id); setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(4); };
  const handleClassSelect = (id) => { setSelectedClass(id); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(5); };
  const handleSubjectSelect = (id) => { setSelectedSubject(id); setSelectedAssessment(null); setMarks({}); setCurrentStep(6); };
  const handleAssessmentSelect = (id) => { setSelectedAssessment(id); setMarks({}); setCurrentStep(7); };

  const handleMarkChange = (studentId, value) => {
    const numValue = value === "" ? "" : parseFloat(value);
    setMarks((prev) => ({ ...prev, [studentId]: { ...prev[studentId], marks: numValue } }));
  };

  const handleSaveMarks = async () => {
    if (!selectedAssessment) return;
    const assessment = assessments.find((a) => a.id === selectedAssessment);
    const rejectedMarks = Object.entries(marks).filter(([_, v]) => v.status === "rejected" && v.marks !== "" && v.marks !== undefined).map(([studentId, v]) => ({ assessment_id: selectedAssessment, student_id: studentId, marks: v.marks }));
    const draftMarks = Object.entries(marks).filter(([_, v]) => v.status !== "rejected" && v.marks !== "" && v.marks !== undefined).map(([studentId, v]) => ({ student_id: studentId, assessment_id: selectedAssessment, marks: v.marks, trade_id: selectedTrade, teacher_id: assessment?.teacher_id }));
    const totalMarks = rejectedMarks.length + draftMarks.length;
    if (totalMarks === 0) { toast.error("No marks to save"); return; }
    try {
      if (rejectedMarks.length > 0) { for (const mark of rejectedMarks) { await editRejectedMarks.mutateAsync(mark); } }
      if (draftMarks.length > 0) { await enterMarks.mutateAsync({ marks: draftMarks }); }
      toast.success(`Saved ${totalMarks} marks`);
    } catch (error) { toast.error(error.response?.data?.error || "Failed to save marks"); }
  };

  const handleSubmitForVerification = () => {
    if (!selectedAssessment) return;
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = async () => {
    try {
      await submitMarks.mutateAsync({ assessment_id: selectedAssessment });
      toast.success("Marks submitted for verification");
      setShowSubmitConfirm(false);
    } catch (error) { toast.error(error.response?.data?.error || "Failed to submit marks"); }
  };

  const getYearName = () => years.find((y) => y.id === selectedYear)?.name || "";
  const getTermName = () => termsList.find((t) => t.id === selectedTerm)?.name || "";
  const getTradeName = () => trades.find((t) => t.id === selectedTrade)?.name || "";
  const getClassName = () => classes.find((c) => c.id === selectedClass)?.name || "";
  const getSubjectName = () => subjects.find((s) => s.id === selectedSubject)?.name || "";
  const getAssessmentName = () => assessments.find((a) => a.id === selectedAssessment)?.title || "";
  const marksCount = Object.values(marks).filter((v) => v.marks !== "" && v.marks !== undefined).length;

  const hasSubmittedMarks = Object.values(marks).some((v) => v.status === "submitted");
  const hasRejectedMarks = Object.values(marks).some((v) => v.status === "rejected");
  const hasDraftMarks = Object.values(marks).some((v) => v.status === "draft");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <ClipboardList size={28} />
          <h1 className="text-2xl font-bold">Marks Entry</h1>
        </div>
        <p className="text-slate-300 text-sm">Enter and manage student marks step by step</p>

        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => { if (step.id < currentStep) { setCurrentStep(step.id); } }}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  step.id === currentStep ? "bg-white text-slate-900 shadow-lg" : step.id < currentStep ? "bg-emerald-500 text-white" : "bg-white/10 text-white/60"
                }`}
              >
                {step.id < currentStep ? <Check size={16} /> : <span className="flex h-6 w-6 items-center justify-center rounded-full bg-current/20 text-xs">{step.id}</span>}
                <span className="hidden sm:inline">{step.label}</span>
              </button>
              {index < STEPS.length - 1 && <ChevronRight size={16} className="text-white/30 flex-shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Breadcrumb */}
      {(selectedYear || selectedTerm || selectedTrade || selectedClass || selectedSubject || selectedAssessment) && (
        <div className="flex items-center gap-2 text-sm text-slate-600 flex-wrap">
          {selectedYear && <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getYearName()}</span>}
          {selectedTerm && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getTermName()}</span></>}
          {selectedTrade && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getTradeName()}</span></>}
          {selectedClass && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getClassName()}</span></>}
          {selectedSubject && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getSubjectName()}</span></>}
          {selectedAssessment && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-blue-100 px-3 py-1 font-medium text-blue-700">{getAssessmentName()}</span></>}
        </div>
      )}

      {/* Step Content */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Step 1: Select Academic Year and Term */}
        {currentStep === 1 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Academic Year & Term</h2>
            <p className="text-sm text-slate-500 mb-4">Choose the academic year and term for marks entry</p>
            {yearsLoading ? <LoadingSpinner className="py-10" /> : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-700 mb-2">Academic Year</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {years.map((year) => (
                      <button key={year.id} onClick={() => handleYearSelect(year.id)} className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all ${selectedYear === year.id ? "border-blue-500 bg-blue-50 shadow-md" : "border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:shadow-md"}`}>
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100"><Calendar size={20} className="text-slate-600" /></div>
                        <div><p className="font-medium text-slate-900">{year.name}</p><p className="text-xs text-slate-500">{year.start_date} - {year.end_date}</p></div>
                      </button>
                    ))}
                  </div>
                </div>
                {selectedYear && (
                  <div>
                    <h3 className="text-sm font-medium text-slate-700 mb-2">Term</h3>
                    {termsLoading ? <LoadingSpinner className="py-5" /> : filteredTerms.length === 0 ? (
                      <p className="text-sm text-slate-500">No terms found for this year</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredTerms.map((term) => (
                          <button key={term.id} onClick={() => handleTermSelect(term.id)} className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all ${selectedTerm === term.id ? "border-blue-500 bg-blue-50 shadow-md" : "border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:shadow-md"}`}>
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100"><BookOpen size={20} className="text-emerald-600" /></div>
                            <div><p className="font-medium text-slate-900">{term.name}</p>{term.start_date && <p className="text-xs text-slate-500">{term.start_date} - {term.end_date}</p>}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Trade */}
        {currentStep === 2 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Trade/Program</h2>
            <p className="text-sm text-slate-500 mb-4">Choose the academic program</p>
            {tradesLoading ? <LoadingSpinner className="py-10" /> : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {trades.map((trade) => (
                  <button key={trade.id} onClick={() => handleTradeSelect(trade.id)} className="flex items-center gap-3 rounded-xl border-2 border-slate-200 p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50 hover:shadow-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100"><GraduationCap size={20} className="text-slate-600" /></div>
                    <div><p className="font-medium text-slate-900">{trade.name}</p><p className="text-xs text-slate-500">{trade.code}</p></div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Select Class */}
        {currentStep === 3 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Class</h2>
            <p className="text-sm text-slate-500 mb-4">Choose a class within {getTradeName()}</p>
            {classesLoading ? <LoadingSpinner className="py-10" /> : classes.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No classes found for this trade</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {classes.map((cls) => (
                  <button key={cls.id} onClick={() => handleClassSelect(cls.id)} className="flex items-center gap-3 rounded-xl border-2 border-slate-200 p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50 hover:shadow-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100"><span className="text-sm font-bold text-blue-600">{cls.name?.slice(0, 3)}</span></div>
                    <div><p className="font-medium text-slate-900">{cls.name}</p><p className="text-xs text-slate-500">Level: {cls.level || "N/A"} | Capacity: {cls.capacity}</p></div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Select Subject */}
        {currentStep === 4 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Subject</h2>
            <p className="text-sm text-slate-500 mb-4">Choose a subject for {getClassName()}</p>
            {subjectsLoading ? <LoadingSpinner className="py-10" /> : subjects.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No subjects found</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {subjects.map((subject) => (
                  <button key={subject.id} onClick={() => handleSubjectSelect(subject.id)} className="flex items-center gap-3 rounded-xl border-2 border-slate-200 p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50 hover:shadow-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100"><span className="text-xs font-bold text-emerald-600">{subject.code?.slice(0, 4) || "SUB"}</span></div>
                    <div><p className="font-medium text-slate-900">{subject.name}</p><p className="text-xs text-slate-500">Weight: {subject.weight}</p></div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 5: Select Assessment */}
        {currentStep === 5 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Assessment</h2>
            <p className="text-sm text-slate-500 mb-4">Choose an exam for {getSubjectName()}</p>
            {assessmentsLoading ? <LoadingSpinner className="py-10" /> : assessments.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No assessments found</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {assessments.map((assessment) => (
                  <button key={assessment.id} onClick={() => handleAssessmentSelect(assessment.id)} className="flex items-center gap-4 rounded-xl border-2 border-slate-200 p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50 hover:shadow-md">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100"><ClipboardList size={20} className="text-purple-600" /></div>
                    <div className="flex-1"><p className="font-medium text-slate-900">{assessment.title}</p><p className="text-xs text-slate-500">Total Marks: {assessment.total_marks}</p></div>
                    <ChevronRight size={18} className="text-slate-400" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 6: Enter Marks */}
        {currentStep === 6 && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Enter Marks</h2>
                <p className="text-sm text-slate-500">{filteredStudents.length} students | {marksCount} marks entered</p>
              </div>
              <div className="flex items-center gap-2">
                {hasSubmittedMarks && <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">Submitted - Waiting for Admin Review</span>}
                {hasRejectedMarks && !hasDraftMarks && <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">Rejected - Please Edit and Resubmit</span>}
                <button onClick={handleSaveMarks} disabled={enterMarks.isPending || marksCount === 0} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
                  <Save size={16} />{enterMarks.isPending ? "Saving..." : "Save Draft"}
                </button>
                <button onClick={handleSubmitForVerification} disabled={submitMarks.isPending || marksCount === 0 || hasSubmittedMarks} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${hasRejectedMarks ? "bg-amber-600 hover:bg-amber-700" : "bg-slate-900 hover:bg-slate-800"}`}>
                  <Send size={16} />{submitMarks.isPending ? "Submitting..." : hasRejectedMarks ? "Resubmit" : "Submit for Verification"}
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="mb-4">
              <div className="relative max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} placeholder="Search students..." className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              </div>
            </div>

            {studentsLoading || marksLoading ? <LoadingSpinner className="py-10" /> : filteredStudents.length === 0 ? (
              <div className="text-center py-10"><Users size={48} className="mx-auto text-slate-300 mb-3" /><p className="text-slate-500 font-medium">No students found</p><p className="text-xs text-slate-400 mt-1">Make sure students are assigned to this class</p></div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-slate-600 w-12">#</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Student Name</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Admission No</th>
                      <th className="px-4 py-3 text-center font-medium text-slate-600 w-32">Marks</th>
                      <th className="px-4 py-3 text-center font-medium text-slate-600 w-24">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student, index) => {
                      const studentMark = marks[student.id];
                      const hasMark = studentMark?.marks !== "" && studentMark?.marks !== undefined;
                      const markStatus = studentMark?.status || "draft";
                      const isSubmitted = markStatus === "submitted";
                      const isVerified = markStatus === "verified";
                      return (
                        <tr key={student.id} className={`hover:bg-slate-50 ${hasMark && !isSubmitted ? "bg-emerald-50/30" : ""}`}>
                          <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                          <td className="px-4 py-3 font-medium text-slate-900">{student.first_name} {student.last_name}</td>
                          <td className="px-4 py-3 text-slate-600 font-mono text-xs">{student.admission_no}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-center">
                              <input type="number" min="0" max={assessments.find((a) => a.id === selectedAssessment)?.total_marks || 100} value={studentMark?.marks ?? ""} onChange={(e) => handleMarkChange(student.id, e.target.value)} disabled={isSubmitted || isVerified} className={`w-24 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${isSubmitted || isVerified ? "border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed" : "border-slate-300 focus:border-blue-500"}`} placeholder="0" />
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-center">
                              {markStatus === "submitted" ? <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Submitted</span>
                              : markStatus === "verified" ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Verified</span>
                              : markStatus === "rejected" ? <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Rejected</span>
                              : hasMark ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">Draft</span>
                              : <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Pending</span>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {marksCount > 0 && marksCount < filteredStudents.length && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
                <AlertCircle size={16} />{filteredStudents.length - marksCount} students still need marks
              </div>
            )}
          </div>
        )}
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowSubmitConfirm(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100"><AlertCircle size={20} className="text-amber-600" /></div>
              <div><h3 className="text-lg font-semibold text-slate-900">Submit Marks</h3><p className="text-sm text-slate-500">Are you sure you want to submit these marks?</p></div>
            </div>
            <p className="text-sm text-slate-600 mb-4">Once submitted, you will <strong>not be able to edit</strong> these marks until an administrator reviews them. You can only edit marks if the administrator rejects them.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowSubmitConfirm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={confirmSubmit} disabled={submitMarks.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
                {submitMarks.isPending ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}