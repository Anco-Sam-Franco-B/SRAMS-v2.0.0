import { NavLink, useLocation } from "react-router";
import { cn } from "../../lib/utils";
import useAuthStore from "../../stores/authStore";
import useUiStore from "../../stores/uiStore";
import { SIDEBAR_NAV } from "../../lib/constants";
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, Library, Briefcase,
  Calendar, CalendarDays, ClipboardList, FileText, CheckSquare, Award,
  TrendingUp, BarChart3, Clock, Building, UserCog, PieChart, Star,
  Database, Settings, User, BookMarked, LogOut, ChevronLeft, ChevronRight,
} from "lucide-react";

const iconMap = {
  LayoutDashboard, Users, GraduationCap, BookOpen, Library, Briefcase,
  Calendar, CalendarDays, ClipboardList, FileText, CheckSquare, Award,
  TrendingUp, BarChart3, Clock, Building, UserCog, PieChart, Star,
  Database, Settings, User, BookMarked,
};

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, closeMobileMenu } = useUiStore();
  const location = useLocation();

  const navItems = SIDEBAR_NAV[user?.role] || [];
  const collapsed = sidebarCollapsed;

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full flex-col bg-primary text-white transition-all duration-200",
          collapsed ? "w-16" : "w-64",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-3">
          {!collapsed ? (
            <div className="flex items-center gap-2">
              <img src="/logo-icon.svg" alt="" className="h-8 w-8" />
              <span className="text-lg font-semibold tracking-tight">SRAMS</span>
            </div>
          ) : (
            <img src="/logo-icon.svg" alt="SRAMS" className="mx-auto h-8 w-8" />
          )}
          <button
            onClick={toggleSidebar}
            className="hidden rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:block"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3">
          <ul className="space-y-0.5 px-2">
            {navItems.map((item) => {
              const Icon = iconMap[item.icon] || LayoutDashboard;
              const isActive = location.pathname === item.href;
              return (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    onClick={closeMobileMenu}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-white/70 hover:bg-white/10 hover:text-white",
                      collapsed && "justify-center px-0"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          {!collapsed && user && (
            <div className="mb-2 truncate text-xs text-white/60">
              {user.first_name} {user.last_name}
            </div>
          )}
          <button
            onClick={logout}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors",
              collapsed && "justify-center px-0"
            )}
            title="Logout"
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}