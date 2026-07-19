import { useState, useRef, useCallback } from "react";
import { useTrades } from "../../hooks/useTrades";
import { useClasses } from "../../hooks/useClasses";
import { useSubjects } from "../../hooks/useSubjects";
import { useTerms } from "../../hooks/useTerms";
import { useAssessments, useCreateAssessment, useUpdateAssessment, useDeleteAssessment } from "../../hooks/useAssessments";
import { useUploadFile, useEntityFiles, useDeleteFile } from "../../hooks/useUploads";
import { useTeachers } from "../../hooks/useTeachers";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import {
  ClipboardList, Plus, Trash2, Upload, FileText, Download,
  X, Loader2, Search, GraduationCap, Calendar, BookOpen,
  BarChart3, Eye, Edit, ChevronDown, CheckCircle, Clock,
  AlertCircle, Filter, Grid, List, Paperclip
} from "lucide-react";
import { toast } from "sonner";

export default function TeacherAssessmentsPage() {
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);

  const { data: tradesData, isLoading: tradesLoading } = useTrades();
  const { data: classesData } = useClasses(selectedTrade ? { trade_id: selectedTrade } : undefined);
  const { data: subjectsData } = useSubjects(selectedClass ? { class_id: selectedClass } : undefined);
  const { data: termsData } = useTerms();
  const { data: assessmentsData, isLoading: assessmentsLoading } = useAssessments(
    selectedSubject ? { subject_id: selectedSubject } : undefined
  );

  const createAssessment = useCreateAssessment();
  const updateAssessment = useUpdateAssessment();
  const deleteAssessment = useDeleteAssessment();

  const trades = tradesData?.data || tradesData || [];
  const classes = classesData?.data || classesData || [];
  const subjects = subjectsData?.data || subjectsData || [];
  const terms = termsData?.data || termsData || [];
  const assessments = assessmentsData?.data || assessmentsData || [];

  const filteredAssessments = assessments.filter((a) =>
    a.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: assessments.length,
    withFiles: assessments.filter((a) => a.file_count > 0).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                <ClipboardList size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Assessments</h1>
                <p className="text-indigo-100 text-sm">Manage exams, tests, and assignments</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-600 shadow-lg hover:bg-indigo-50 transition-all hover:shadow-xl"
          >
            <Plus size={18} /> New Assessment
          </button>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-xs text-white/70">Total Assessments</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-xs text-white/70">With Files</p>
            <p className="text-2xl font-bold">{stats.withFiles}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-xs text-white/70">This Term</p>
            <p className="text-2xl font-bold">{assessments.length}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-xs text-white/70">Subjects</p>
            <p className="text-2xl font-bold">{subjects.length}</p>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Trade</label>
              <select
                value={selectedTrade || ""}
                onChange={(e) => {
                  setSelectedTrade(e.target.value || null);
                  setSelectedClass(null);
                  setSelectedSubject(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="">All Trades</option>
                {trades.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Class</label>
              <select
                value={selectedClass || ""}
                onChange={(e) => {
                  setSelectedClass(e.target.value || null);
                  setSelectedSubject(null);
                }}
                disabled={!selectedTrade}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none disabled:bg-slate-50"
              >
                <option value="">All Classes</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Subject</label>
              <select
                value={selectedSubject || ""}
                onChange={(e) => setSelectedSubject(e.target.value || null)}
                disabled={!selectedClass}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none disabled:bg-slate-50"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search assessments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-300 pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex rounded-lg border border-slate-300">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 ${viewMode === "grid" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
              >
                <Grid size={16} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 ${viewMode === "list" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Assessments */}
      {assessmentsLoading ? (
        <LoadingSpinner className="py-20" />
      ) : filteredAssessments.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No assessments found" description="Create your first assessment or adjust filters" />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssessments.map((assessment) => (
            <AssessmentGridCard
              key={assessment.id}
              assessment={assessment}
              onEdit={setEditingAssessment}
              onDelete={deleteAssessment}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Assessment</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Subject</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Term</th>
                <th className="px-4 py-3 text-center font-medium text-slate-600">Marks</th>
                <th className="px-4 py-3 text-center font-medium text-slate-600">Files</th>
                <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssessments.map((assessment) => (
                <AssessmentListRow
                  key={assessment.id}
                  assessment={assessment}
                  onEdit={setEditingAssessment}
                  onDelete={deleteAssessment}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      <AssessmentFormModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={createAssessment}
        trades={trades}
        classes={classes}
        subjects={subjects}
        terms={terms}
        selectedTrade={selectedTrade}
        selectedClass={selectedClass}
        selectedSubject={selectedSubject}
      />

      {/* Edit Modal */}
      {editingAssessment && (
        <AssessmentFormModal
          isOpen={!!editingAssessment}
          onClose={() => setEditingAssessment(null)}
          onSubmit={updateAssessment}
          assessment={editingAssessment}
          trades={trades}
          classes={classes}
          subjects={subjects}
          terms={terms}
          selectedTrade={selectedTrade}
          selectedClass={selectedClass}
          selectedSubject={selectedSubject}
        />
      )}
    </div>
  );
}

function AssessmentGridCard({ assessment, onEdit, onDelete }) {
  const { data: filesData, isLoading: filesLoading } = useEntityFiles("assessment", assessment.id);
  const uploadFile = useUploadFile();
  const deleteFile = useDeleteFile();
  const files = filesData?.data || filesData || [];
  const [showFiles, setShowFiles] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File too large. Max 10MB allowed.");
        return;
      }
      try {
        await uploadFile.mutateAsync({ entityType: "assessment", entityId: assessment.id, file });
        toast.success("File uploaded successfully");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to upload file");
      }
    }
  }, [assessment.id, uploadFile]);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File too large. Max 10MB allowed.");
        return;
      }
      try {
        await uploadFile.mutateAsync({ entityType: "assessment", entityId: assessment.id, file });
        toast.success("File uploaded successfully");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to upload file");
      }
    }
    e.target.value = "";
  };

  const handleDownload = async (file) => {
    try {
      const response = await fetch(file.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.file_name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(file.file_url, "_blank");
    }
  };

  return (
    <div
      className={`group rounded-2xl border-2 bg-white p-5 transition-all hover:shadow-lg ${
        isDragOver ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100">
          <ClipboardList size={22} className="text-indigo-600" />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(assessment)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => { if (window.confirm("Delete this assessment?")) onDelete.mutateAsync(assessment.id); }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{assessment.title}</h3>

      <div className="space-y-1.5 mb-4">
        {assessment.subject_name && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen size={12} />
            <span>{assessment.subject_name}</span>
          </div>
        )}
        {assessment.term_name && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar size={12} />
            <span>{assessment.term_name}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-indigo-100 px-3 py-1">
            <span className="text-xs font-bold text-indigo-700">{assessment.total_marks} marks</span>
          </div>
          {assessment.trade_name && (
            <div className="rounded-lg bg-slate-100 px-3 py-1">
              <span className="text-xs font-medium text-slate-600">{assessment.trade_name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Files Section */}
      <div className="border-t border-slate-100 pt-3">
        <button
          onClick={() => setShowFiles(!showFiles)}
          className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-700"
        >
          <Paperclip size={12} />
          <span>{files.length} file{files.length !== 1 ? "s" : ""}</span>
          <ChevronDown size={12} className={`transition-transform ${showFiles ? "rotate-180" : ""}`} />
        </button>

        {showFiles && (
          <div className="mt-3 space-y-2">
            {files.map((file) => (
              <div key={file.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={14} className="text-slate-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-slate-700 truncate block">{file.file_name}</span>
                    <span className="text-[10px] text-slate-400">{(file.file_size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => handleDownload(file)} className="rounded p-1 text-slate-400 hover:text-indigo-600">
                    <Download size={14} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${file.file_name}"?`)) {
                        deleteFile.mutateAsync(file.id);
                        toast.success("File deleted");
                      }
                    }}
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}

            {/* Drop zone */}
            <label
              className={`flex items-center justify-center gap-2 rounded-lg border-2 border-dashed p-3 cursor-pointer transition-colors ${
                isDragOver ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
              }`}
            >
              {uploadFile.isPending ? (
                <Loader2 size={14} className="text-indigo-500 animate-spin" />
              ) : (
                <Upload size={14} className="text-slate-400" />
              )}
              <span className="text-xs text-slate-500">
                {uploadFile.isPending ? "Uploading..." : "Drop file or click to upload"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

function AssessmentListRow({ assessment, onEdit, onDelete }) {
  const { data: filesData } = useEntityFiles("assessment", assessment.id);
  const uploadFile = useUploadFile();
  const deleteFile = useDeleteFile();
  const files = filesData?.data || filesData || [];
  const [showFiles, setShowFiles] = useState(false);
  const rowRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File too large. Max 10MB allowed.");
        return;
      }
      try {
        await uploadFile.mutateAsync({ entityType: "assessment", entityId: assessment.id, file });
        toast.success("File uploaded successfully");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to upload file");
      }
    }
    e.target.value = "";
  };

  const handleDownload = async (file) => {
    try {
      const response = await fetch(file.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.file_name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(file.file_url, "_blank");
    }
  };

  return (
    <>
      <tr className="hover:bg-slate-50">
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
              <ClipboardList size={16} className="text-indigo-600" />
            </div>
            <span className="font-medium text-slate-900">{assessment.title}</span>
          </div>
        </td>
        <td className="px-4 py-3 text-slate-600">{assessment.subject_name || "-"}</td>
        <td className="px-4 py-3 text-slate-600">{assessment.term_name || "-"}</td>
        <td className="px-4 py-3 text-center">
          <span className="rounded-lg bg-indigo-100 px-2 py-1 text-xs font-bold text-indigo-700">{assessment.total_marks}</span>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setShowFiles(!showFiles)}
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
            >
              <Paperclip size={12} />
              {files.length}
            </button>
            <label className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600">
              {uploadFile.isPending ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              <input type="file" className="hidden" onChange={handleFileSelect} accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png" />
            </label>
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-1">
            <button onClick={() => onEdit(assessment)} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600">
              <Edit size={16} />
            </button>
            <button onClick={() => { if (window.confirm("Delete this assessment?")) onDelete.mutateAsync(assessment.id); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        </td>
      </tr>
      {showFiles && (
        <tr>
          <td colSpan={6} className="px-4 py-3 bg-slate-50">
            <div className="ml-12 space-y-2">
              {files.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-2">No files uploaded yet</p>
              ) : (
                files.map((file) => (
                  <div key={file.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={14} className="text-slate-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs font-medium text-slate-700 truncate block">{file.file_name}</span>
                        <span className="text-[10px] text-slate-400">{(file.file_size / 1024).toFixed(1)} KB</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => handleDownload(file)} className="rounded p-1 text-slate-400 hover:text-indigo-600">
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${file.file_name}"?`)) {
                            deleteFile.mutateAsync(file.id);
                            toast.success("File deleted");
                          }
                        }}
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
              <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 p-3 cursor-pointer hover:border-indigo-300 hover:bg-slate-100 transition-colors">
                <Upload size={14} className="text-slate-400" />
                <span className="text-xs text-slate-500">Drop file or click to upload</span>
                <input type="file" className="hidden" onChange={handleFileSelect} accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png" />
              </label>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function AssessmentFormModal({ isOpen, onClose, onSubmit, assessment, trades, classes, subjects, terms, selectedTrade, selectedClass, selectedSubject }) {
  const isEditing = !!assessment;
  const { data: teachersData } = useTeachers();
  const teachers = teachersData?.data || teachersData || [];

  const [formTrade, setFormTrade] = useState(assessment?.trade_id || selectedTrade || "");
  const [formClass, setFormClass] = useState(selectedClass || "");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [form, setForm] = useState({
    title: assessment?.title || "",
    total_marks: assessment?.total_marks || 100,
    subject_id: assessment?.subject_id || selectedSubject || "",
    term_id: assessment?.term_id || "",
    trade_id: assessment?.trade_id || selectedTrade || "",
    teacher_id: assessment?.teacher_id || "",
    description: assessment?.description || "",
  });

  const { data: formClassesData } = useClasses(formTrade ? { trade_id: formTrade } : undefined);
  const { data: formSubjectsData } = useSubjects(formClass ? { class_id: formClass } : undefined);

  const formClasses = formClassesData?.data || formClassesData || [];
  const formSubjects = formSubjectsData?.data || formSubjectsData || [];

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    else if (form.title.trim().length < 3) newErrors.title = "Title must be at least 3 characters";
    else if (form.title.trim().length > 150) newErrors.title = "Title must be less than 150 characters";

    if (!form.total_marks || form.total_marks < 1) newErrors.total_marks = "Total marks must be at least 1";
    else if (form.total_marks > 1000) newErrors.total_marks = "Total marks cannot exceed 1000";

    if (!formTrade) newErrors.trade_id = "Trade is required";
    if (!formClass) newErrors.class_id = "Class is required";
    if (!form.subject_id) newErrors.subject_id = "Subject is required";
    if (!form.term_id) newErrors.term_id = "Term is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    validate();
  };

  const handleTradeChange = (value) => {
    setFormTrade(value);
    setFormClass("");
    setForm({ ...form, trade_id: value, subject_id: "" });
    setTouched({ ...touched, trade_id: true });
    setErrors({ ...errors, trade_id: undefined, class_id: undefined, subject_id: undefined });
  };

  const handleClassChange = (value) => {
    setFormClass(value);
    setForm({ ...form, subject_id: "" });
    setTouched({ ...touched, class_id: true });
    setErrors({ ...errors, class_id: undefined, subject_id: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ title: true, total_marks: true, trade_id: true, class_id: true, subject_id: true, term_id: true });

    if (!validate()) {
      toast.error("Please fix the errors below");
      return;
    }

    try {
      if (isEditing) {
        await onSubmit.mutateAsync({ id: assessment.id, data: form });
        toast.success("Assessment updated successfully");
      } else {
        await onSubmit.mutateAsync(form);
        toast.success("Assessment created successfully");
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save assessment");
    }
  };

  const getFieldError = (field) => {
    if (touched[field] && errors[field]) {
      return <p className="mt-1 text-xs text-red-500">{errors[field]}</p>;
    }
    return null;
  };

  const getFieldClass = (field, isSelect = false) => {
    const base = "w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-1 transition-colors ";
    if (touched[field] && errors[field]) {
      return base + "border-red-300 focus:border-red-500 focus:ring-red-500";
    }
    if (isSelect) {
      return base + "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-slate-50 disabled:text-slate-500";
    }
    return base + "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500";
  };

  return (
    <EditModal isOpen={isOpen} onClose={onClose} title={isEditing ? "Edit Assessment" : "Create Assessment"}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Assessment Title <span className="text-red-500">*</span>
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            onBlur={() => handleBlur("title")}
            placeholder="e.g. Mid-Term Examination 2026"
            className={getFieldClass("title")}
          />
          {getFieldError("title")}
        </div>

        {/* Total Marks */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Total Marks <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            max="1000"
            value={form.total_marks}
            onChange={(e) => setForm({ ...form, total_marks: parseInt(e.target.value) || "" })}
            onBlur={() => handleBlur("total_marks")}
            className={getFieldClass("total_marks")}
          />
          {getFieldError("total_marks")}
          <p className="mt-1 text-xs text-slate-400">Maximum 1000 marks</p>
        </div>

        {/* Trade & Class */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Trade/Program <span className="text-red-500">*</span>
            </label>
            <select
              value={formTrade}
              onChange={(e) => handleTradeChange(e.target.value)}
              onBlur={() => handleBlur("trade_id")}
              className={getFieldClass("trade_id", true)}
            >
              <option value="">Select Trade</option>
              {trades.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {getFieldError("trade_id")}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Class <span className="text-red-500">*</span>
            </label>
            <select
              value={formClass}
              onChange={(e) => handleClassChange(e.target.value)}
              onBlur={() => handleBlur("class_id")}
              disabled={!formTrade}
              className={getFieldClass("class_id", true)}
            >
              <option value="">{formTrade ? "Select Class" : "Select trade first"}</option>
              {formClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {getFieldError("class_id")}
          </div>
        </div>

        {/* Subject & Term */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Subject <span className="text-red-500">*</span>
            </label>
            <select
              value={form.subject_id}
              onChange={(e) => { setForm({ ...form, subject_id: e.target.value }); setTouched({ ...touched, subject_id: true }); setErrors({ ...errors, subject_id: undefined }); }}
              onBlur={() => handleBlur("subject_id")}
              disabled={!formClass}
              className={getFieldClass("subject_id", true)}
            >
              <option value="">{formClass ? "Select Subject" : "Select class first"}</option>
              {formSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {getFieldError("subject_id")}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Term <span className="text-red-500">*</span>
            </label>
            <select
              value={form.term_id}
              onChange={(e) => { setForm({ ...form, term_id: e.target.value }); setTouched({ ...touched, term_id: true }); setErrors({ ...errors, term_id: undefined }); }}
              onBlur={() => handleBlur("term_id")}
              className={getFieldClass("term_id", true)}
            >
              <option value="">Select Term</option>
              {terms.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {getFieldError("term_id")}
          </div>
        </div>

        {/* Teacher */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Assign Teacher</label>
          <select
            value={form.teacher_id}
            onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
            className={getFieldClass("teacher_id", true)}
          >
            <option value="">No teacher assigned</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-400">Optional - assign a teacher to this assessment</p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description/Notes</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Add any notes or instructions for this assessment..."
            rows={3}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none"
          />
        </div>

        {/* Summary */}
        {formTrade && formClass && form.subject_id && form.term_id && (
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
            <p className="text-sm font-medium text-indigo-900 mb-2">Assessment Summary</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-indigo-700">
              <p><span className="font-medium">Trade:</span> {trades.find((t) => t.id === formTrade)?.name}</p>
              <p><span className="font-medium">Class:</span> {formClasses.find((c) => c.id === formClass)?.name}</p>
              <p><span className="font-medium">Subject:</span> {formSubjects.find((s) => s.id === form.subject_id)?.name}</p>
              <p><span className="font-medium">Term:</span> {terms.find((t) => t.id === form.term_id)?.name}</p>
              <p><span className="font-medium">Total Marks:</span> {form.total_marks}</p>
              {form.teacher_id && <p><span className="font-medium">Teacher:</span> {teachers.find((t) => t.id === form.teacher_id)?.first_name} {teachers.find((t) => t.id === form.teacher_id)?.last_name}</p>}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={onSubmit.isPending}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {onSubmit.isPending && <Loader2 size={16} className="animate-spin" />}
            {isEditing ? "Update Assessment" : "Create Assessment"}
          </button>
        </div>
      </form>
    </EditModal>
  );
}