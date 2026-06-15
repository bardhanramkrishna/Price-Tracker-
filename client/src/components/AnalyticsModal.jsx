import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { X, TrendingUp, TrendingDown, BarChart2, Wallet } from "lucide-react";
import api from "../api/axios";

export default function AnalyticsModal({ productId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get(`/products/${productId}/analytics`);
        setData(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [productId]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const chartData = data?.history?.map((h) => ({
    date: formatDate(h.checkedAt),
    price: h.price,
  })) || [];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-2xl border border-slate-700 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={20} />
        </button>

        {loading && (
          <div className="py-16 text-center text-slate-400">Loading analytics...</div>
        )}

        {error && (
          <div className="py-16 text-center text-red-400">{error}</div>
        )}

        {data && !loading && !error && (
          <>
            <h2 className="text-xl font-bold text-white mb-1">
              {data.product.productName}
            </h2>
            <p className="text-slate-400 text-sm mb-5">Price history & insights</p>

            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-700">
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                  <Wallet size={14} /> Current
                </div>
                <p className="text-lg font-bold text-white">
                  {data.stats.current !== null ? `₹${data.stats.current}` : "—"}
                </p>
              </div>

              <div className="bg-slate-900 rounded-xl p-3 border border-slate-700">
                <div className="flex items-center gap-2 text-green-400 text-xs mb-1">
                  <TrendingDown size={14} /> Lowest
                </div>
                <p className="text-lg font-bold text-white">
                  {data.stats.lowest !== null ? `₹${data.stats.lowest}` : "—"}
                </p>
              </div>

              <div className="bg-slate-900 rounded-xl p-3 border border-slate-700">
                <div className="flex items-center gap-2 text-red-400 text-xs mb-1">
                  <TrendingUp size={14} /> Highest
                </div>
                <p className="text-lg font-bold text-white">
                  {data.stats.highest !== null ? `₹${data.stats.highest}` : "—"}
                </p>
              </div>

              <div className="bg-slate-900 rounded-xl p-3 border border-slate-700">
                <div className="flex items-center gap-2 text-indigo-400 text-xs mb-1">
                  <BarChart2 size={14} /> Average
                </div>
                <p className="text-lg font-bold text-white">
                  {data.stats.average !== null ? `₹${data.stats.average}` : "—"}
                </p>
              </div>
            </div>

            {/* Chart */}
            {chartData.length > 1 ? (
              <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} domain={["auto", "auto"]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#cbd5e1" }}
                      formatter={(value) => [`₹${value}`, "Price"]}
                    />
                    <ReferenceLine
                      y={data.product.targetPrice}
                      stroke="#818cf8"
                      strokeDasharray="4 4"
                      label={{
                        value: `Target ₹${data.product.targetPrice}`,
                        position: "insideTopRight",
                        fill: "#818cf8",
                        fontSize: 11,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="#6366f1"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#6366f1" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-xl p-8 border border-slate-700 text-center text-slate-400 text-sm">
                Not enough price history yet. Check back after a few automatic
                price checks to see the trend chart.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}