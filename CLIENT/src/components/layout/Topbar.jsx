import { Menu, Moon, Sun, Monitor } from "lucide-react";
import useAuthStore from "../../stores/authStore";
import useUiStore from "../../stores/uiStore";
import { getInitials } from "../../lib/utils";
import { useNavigate } from "react-router";
import NotificationDropdown from "../shared/NotificationDropdown";

export default function Topbar() {
  const user = useAuthStore((s) => s.user);
  const { toggleMobileMenu, theme, setTheme } = useUiStore();
  const navigate = useNavigate();

  const profilePath = "/" + (user?.role === "Admin" ? "admin" : user?.role === "Student" ? "student" : "teacher") + "/profile";

  const cycleTheme = () => {
    const themes = ["light", "dark", "system"];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileMenu}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-sm font-semibold text-slate-800">SRAMS</h1>
      </div>

      <div className="flex items-center gap-2">
        <NotificationDropdown />

        <button
          onClick={cycleTheme}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          title={`Theme: ${theme}`}
        >
          <ThemeIcon size={18} />
        </button>

        <button
          onClick={() => navigate(profilePath)}
          className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">
            {getInitials(user?.first_name, user?.last_name)}
          </div>
          <span className="hidden text-sm font-medium text-slate-700 md:block">
            {user?.first_name}
          </span>
        </button>
      </div>
    </header>
  );
}