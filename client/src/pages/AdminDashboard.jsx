import { useEffect, useState } from "react";
import {
  Users,
  Package,
  Bell,
  Mail,
  Target,
  ShieldCheck,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import StatsCard from "../components/StatsCard";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, usersRes, productsRes, notifRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/users"),
          api.get("/admin/products"),
          api.get("/admin/notifications"),
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setProducts(productsRes.data);
        setNotifications(notifRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const tabs = [
    { id: "users", label: `Users (${users.length})` },
    { id: "products", label: `Products (${products.length})` },
    { id: "notifications", label: `Notifications (${notifications.length})` },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-3 relative z-10">
            <ShieldCheck className="text-white" size={28} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Panel</h1>
              <p className="text-amber-100">System-wide overview and activity</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatsCard
              icon={<Users className="text-indigo-400" size={22} />}
              label="Total Users"
              value={stats.totalUsers}
              accent="bg-indigo-500/10"
            />
            <StatsCard
              icon={<Package className="text-purple-400" size={22} />}
              label="Products Tracked"
              value={stats.totalProducts}
              accent="bg-purple-500/10"
            />
            <StatsCard
              icon={<Bell className="text-amber-400" size={22} />}
              label="Notifications Sent"
              value={stats.totalNotifications}
              accent="bg-amber-500/10"
            />
            <StatsCard
              icon={<Mail className="text-green-400" size={22} />}
              label="Emails Delivered"
              value={stats.emailsSent}
              accent="bg-green-500/10"
            />
            <StatsCard
              icon={<Target className="text-rose-400" size={22} />}
              label="Targets Reached"
              value={stats.targetsReached}
              accent="bg-rose-500/10"
            />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-semibold transition border-b-2 ${
                activeTab === tab.id
                  ? "text-white border-indigo-500"
                  : "text-slate-400 border-transparent hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-slate-400 py-10 text-center">Loading admin data...</div>
        ) : (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            {activeTab === "users" && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-700">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Products</th>
                    <th className="px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b border-slate-700/50 text-slate-200">
                      <td className="px-4 py-3">{u.name}</td>
                      <td className="px-4 py-3 text-slate-400">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            u.role === "admin"
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">{u.productCount}</td>
                      <td className="px-4 py-3 text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "products" && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-700">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Current</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Last Checked</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} className="border-b border-slate-700/50 text-slate-200">
                      <td className="px-4 py-3 max-w-xs truncate">{p.productName}</td>
                      <td className="px-4 py-3 text-slate-400">{p.user?.email}</td>
                      <td className="px-4 py-3">
                        {p.currentPrice !== null ? `₹${p.currentPrice}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-indigo-400">₹{p.targetPrice}</td>
                      <td className="px-4 py-3 text-slate-400">
                        {p.lastChecked ? new Date(p.lastChecked).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "notifications" && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-700">
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email Sent</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((n) => (
                    <tr key={n._id} className="border-b border-slate-700/50 text-slate-200">
                      <td className="px-4 py-3 max-w-md">{n.message}</td>
                      <td className="px-4 py-3 text-slate-400">{n.user?.email}</td>
                      <td className="px-4 py-3">
                        {n.emailSent ? (
                          <span className="text-green-400">Yes</span>
                        ) : (
                          <span className="text-slate-500">No</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}