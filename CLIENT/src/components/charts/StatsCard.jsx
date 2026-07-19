import { cn } from "../../lib/utils";

export default function StatsCard({ title, value, icon: Icon, description, trend, className }) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-5 shadow-sm", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
          {trend && (
            <p className={cn("mt-1 text-xs font-medium", trend > 0 ? "text-emerald-600" : "text-red-600")}>
              {trend > 0 ? "+" : ""}{trend}% from last period
            </p>
          )}
        </div>
        {Icon && (
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Icon size={20} className="text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}