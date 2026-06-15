import { useNavigate, Link } from "react-router-dom";
import { LogOut, Activity, ShieldCheck } from "lucide-react";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <Activity className="text-white" size={20} />
          </div>
          <span className="text-white font-bold text-lg">PriceWatch</span>
        </div>

        <div className="flex items-center gap-3">
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="flex items-center gap-2 text-amber-400 hover:text-amber-300 px-3 py-2 rounded-lg hover:bg-slate-800 transition text-sm"
            >
              <ShieldCheck size={16} /> Admin
            </Link>
          )}
          <NotificationBell />
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
}