import { useState, useEffect } from "react";
import { useTrades } from "../../hooks/useTrades";
import { useClasses } from "../../hooks/useClasses";
import { useSubjects } from "../../hooks/useSubjects";
import { useAssessments } from "../../hooks/useAssessments";
import { useStudents } from "../../hooks/useStudents";
import { useMarksByAssessment, useEnterMarks, useSubmitMarks, useVerifyMarks, useRejectMarks } from "../../hooks/useMarks";
import { studentsApi } from "../../api/students";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { ClipboardList, ChevronRight, Check, Save, Send, AlertCircle, GraduationCap, Users, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

const STEPS = [
  { id: 1, label: "Trade", description: "Select academic program" },
  { id: 2, label: "Class", description: "Select class" },
  { id: 3, label: "Subject", description: "Select subject/course" },
  { id: 4, label: "Assessment", description: "Select exam/assessment" },
  { id: 5, label: "Enter Marks", description: "Enter student marks" },
];

// Custom hook to fetch ALL students for a class (no pagination)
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

export default function MarksPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [marks, setMarks] = useState({});
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);

  const { data: tradesData, isLoading: tradesLoading } = useTrades();
  const { data: classesData, isLoading: classesLoading } = useClasses(selectedTrade ? { trade_id: selectedTrade } : undefined);
  const { data: subjectsData, isLoading: subjectsLoading } = useSubjects(selectedClass ? { class_id: selectedClass } : undefined);
  const { data: assessmentsData, isLoading: assessmentsLoading } = useAssessments(selectedSubject ? { subject_id: selectedSubject } : undefined);
  const { data: studentsData, isLoading: studentsLoading } = useAllStudents(selectedClass);
  const { data: existingMarks, isLoading: marksLoading } = useMarksByAssessment(selectedAssessment);
  const enterMarks = useEnterMarks();
  const submitMarks = useSubmitMarks();
  const verifyMarks = useVerifyMarks();
  const rejectMarks = useRejectMarks();

  const trades = tradesData?.data || tradesData || [];
  const classes = classesData?.data || classesData || [];
  const subjects = subjectsData?.data || subjectsData || [];
  const assessments = assessmentsData?.data || assessmentsData || [];
  const students = studentsData?.data || studentsData || [];
  const existingMarksList = existingMarks?.data || existingMarks || [];

  useEffect(() => {
    if (existingMarksList.length > 0 && students.length > 0) {
      const marksMap = {};
      existingMarksList.forEach((m) => { marksMap[m.student_id] = { marks: m.marks, status: m.status }; });
      setMarks(marksMap);
    }
  }, [existingMarksList, students]);

  const handleTradeSelect = (id) => { setSelectedTrade(id); setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(2); };
  const handleClassSelect = (id) => { setSelectedClass(id); setSelectedSubject(null); setSelectedAssessment(null); setMarks({}); setCurrentStep(3); };
  const handleSubjectSelect = (id) => { setSelectedSubject(id); setSelectedAssessment(null); setMarks({}); setCurrentStep(4); };
  const handleAssessmentSelect = (id) => { setSelectedAssessment(id); setMarks({}); setCurrentStep(5); };

  const handleMarkChange = (studentId, value) => {
    const numValue = value === "" ? "" : parseFloat(value);
    setMarks((prev) => ({ ...prev, [studentId]: { ...prev[studentId], marks: numValue } }));
  };

  const handleSaveMarks = async () => {
    if (!selectedAssessment) return;
    const assessment = assessments.find((a) => a.id === selectedAssessment);
    const marksArray = Object.entries(marks)
      .filter(([_, v]) => v.marks !== "" && v.marks !== undefined)
      .map(([studentId, v]) => ({ student_id: studentId, assessment_id: selectedAssessment, marks: v.marks, trade_id: selectedTrade, teacher_id: assessment?.teacher_id }));
    if (marksArray.length === 0) { toast.error("No marks to save"); return; }
    try { await enterMarks.mutateAsync({ marks: marksArray }); toast.success(`Saved ${marksArray.length} marks`); }
    catch (error) { toast.error(error.response?.data?.error || "Failed to save"); }
  };

  const handleSubmitForVerification = async () => {
    if (!selectedAssessment) return;
    try { await submitMarks.mutateAsync({ assessment_id: selectedAssessment }); toast.success("Submitted for verification"); }
    catch (error) { toast.error(error.response?.data?.error || "Failed to submit"); }
  };

  const handleVerifyMarks = async () => {
    if (!selectedAssessment) return;
    try { await verifyMarks.mutateAsync({ assessment_id: selectedAssessment }); toast.success("Marks verified successfully"); }
    catch (error) { toast.error(error.response?.data?.error || "Failed to verify"); }
  };

  const handleRejectMarks = async () => {
    if (!selectedAssessment) return;
    try { await rejectMarks.mutateAsync({ assessment_id: selectedAssessment, reason: rejectionReason }); toast.success("Marks rejected and sent back to teacher"); setShowRejectModal(false); setRejectionReason(""); }
    catch (error) { toast.error(error.response?.data?.error || "Failed to reject"); }
  };

  const getTradeName = () => trades.find((t) => t.id === selectedTrade)?.name || "";
  const getClassName = () => classes.find((c) => c.id === selectedClass)?.name || "";
  const getSubjectName = () => subjects.find((s) => s.id === selectedSubject)?.name || "";
  const getAssessmentName = () => assessments.find((a) => a.id === selectedAssessment)?.title || "";
  const marksCount = Object.values(marks).filter((v) => v.marks !== "" && v.marks !== undefined).length;

  // Check if there are submitted marks
  const hasSubmittedMarks = Object.values(marks).some((v) => v.status === "submitted");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 p-6 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <ClipboardList size={28} />
          <h1 className="text-2xl font-bold">Marks Entry</h1>
        </div>
        <p className="text-slate-300 text-sm">Enter and manage student marks step by step</p>

        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => {
                  if (step.id < currentStep) {
                    setCurrentStep(step.id);
                    if (step.id === 1) { setSelectedTrade(null); setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); }
                    if (step.id === 2) { setSelectedClass(null); setSelectedSubject(null); setSelectedAssessment(null); }
                    if (step.id === 3) { setSelectedSubject(null); setSelectedAssessment(null); }
                    if (step.id === 4) { setSelectedAssessment(null); }
                  }
                }}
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
      {(selectedTrade || selectedClass || selectedSubject || selectedAssessment) && (
        <div className="flex items-center gap-2 text-sm text-slate-600 flex-wrap">
          {selectedTrade && <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getTradeName()}</span>}
          {selectedClass && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getClassName()}</span></>}
          {selectedSubject && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{getSubjectName()}</span></>}
          {selectedAssessment && <><ChevronRight size={14} className="text-slate-400" /><span className="rounded-full bg-blue-100 px-3 py-1 font-medium text-blue-700">{getAssessmentName()}</span></>}
        </div>
      )}

      {/* Step Content */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {currentStep === 1 && (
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

        {currentStep === 2 && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Class</h2>
            <p className="text-sm text-slate-500 mb-4">Choose a class within {getTradeName()}</p>
            {classesLoading ? <LoadingSpinner className="py-10" /> : classes.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No classes found</div>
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

        {currentStep === 3 && (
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

        {currentStep === 4 && (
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

        {currentStep === 5 && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Enter Marks</h2>
                <p className="text-sm text-slate-500">{students.length} students | {marksCount} marks entered</p>
              </div>
              <div className="flex items-center gap-2">
                {/* Admin: Verify & Reject buttons */}
                {hasSubmittedMarks && (
                  <>
                    <button onClick={handleVerifyMarks} disabled={verifyMarks.isPending} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
                      {verifyMarks.isPending ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                      {verifyMarks.isPending ? "Verifying..." : "Verify Marks"}
                    </button>
                    <button onClick={() => setShowRejectModal(true)} disabled={rejectMarks.isPending} className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                      <XCircle size={16} />
                      Reject
                    </button>
                  </>
                )}

                {/* Teacher: Save & Submit buttons */}
                {!hasSubmittedMarks && (
                  <>
                    <button onClick={handleSaveMarks} disabled={enterMarks.isPending || marksCount === 0} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
                      <Save size={16} />{enterMarks.isPending ? "Saving..." : "Save Draft"}
                    </button>
                    <button onClick={handleSubmitForVerification} disabled={submitMarks.isPending || marksCount === 0} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
                      <Send size={16} />{submitMarks.isPending ? "Submitting..." : "Submit"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {studentsLoading || marksLoading ? <LoadingSpinner className="py-10" /> : students.length === 0 ? (
              <div className="text-center py-10">
                <Users size={48} className="mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">No students found in this class</p>
                <p className="text-xs text-slate-400 mt-1">Make sure students are assigned to this class in the admin panel</p>
              </div>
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
                    {students.map((student, index) => {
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
                              <input
                                type="number"
                                min="0"
                                max={assessments.find((a) => a.id === selectedAssessment)?.total_marks || 100}
                                value={studentMark?.marks ?? ""}
                                onChange={(e) => handleMarkChange(student.id, e.target.value)}
                                disabled={isSubmitted || isVerified}
                                className={`w-24 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                                  isSubmitted || isVerified
                                    ? "border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                                    : "border-slate-300 focus:border-blue-500"
                                }`}
                                placeholder="0"
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-center">
                              {markStatus === "submitted" ? <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Submitted</span>
                              : markStatus === "verified" ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Verified</span>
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

            {marksCount > 0 && marksCount < students.length && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
                <AlertCircle size={16} />{students.length - marksCount} students still need marks
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowRejectModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Reject Marks</h3>
            <p className="text-sm text-slate-600 mb-4">Please provide a reason for rejecting these marks. The teacher will be notified and can edit the marks.</p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              rows={3}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowRejectModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={handleRejectMarks} disabled={rejectMarks.isPending} className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                {rejectMarks.isPending ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
                {rejectMarks.isPending ? "Rejecting..." : "Reject Marks"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}