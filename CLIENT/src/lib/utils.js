import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date) {
  if (!date) return "";
  return new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatNumber(num) {
  if (num === null || num === undefined) return "0";
  return new Intl.NumberFormat("en-US").format(num);
}

export function formatPercent(num) {
  if (num === null || num === undefined) return "0%";
  return `${Number(num).toFixed(1)}%`;
}

export function truncate(str, len = 50) {
  if (!str) return "";
  return str.length > len ? str.slice(0, len) + "..." : str;
}

export function getInitials(firstName, lastName) {
  return `${(firstName || "").charAt(0)}${(lastName || "").charAt(0)}`.toUpperCase();
}

export function getGradeColor(grade) {
  const colors = {
    A: "text-emerald-600 bg-emerald-50",
    "A-": "text-emerald-600 bg-emerald-50",
    "B+": "text-blue-600 bg-blue-50",
    B: "text-blue-600 bg-blue-50",
    "B-": "text-blue-600 bg-blue-50",
    "C+": "text-amber-600 bg-amber-50",
    C: "text-amber-600 bg-amber-50",
    "C-": "text-amber-600 bg-amber-50",
    "D+": "text-orange-600 bg-orange-50",
    D: "text-orange-600 bg-orange-50",
    "D-": "text-orange-600 bg-orange-50",
    E: "text-red-600 bg-red-50",
  };
  return colors[grade] || "text-slate-600 bg-slate-50";
}

export function getAttendanceColor(pct) {
  if (pct >= 90) return "text-emerald-600";
  if (pct >= 75) return "text-amber-600";
  return "text-red-600";
}

export function getRatingColor(rating) {
  const colors = {
    Excellent: "text-emerald-600 bg-emerald-50",
    "Very Good": "text-blue-600 bg-blue-50",
    Good: "text-sky-600 bg-sky-50",
    Average: "text-amber-600 bg-amber-50",
    Poor: "text-orange-600 bg-orange-50",
    "Needs Improvement": "text-red-600 bg-red-50",
  };
  return colors[rating] || "text-slate-600 bg-slate-50";
}
