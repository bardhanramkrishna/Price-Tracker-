export default function StatsCard({ icon, label, value, accent }) {
  return (
    <div className="bg-slate-800 rounded-2xl p-5 flex items-center gap-4 border border-slate-700 hover:border-slate-600 transition">
      <div className={`p-3 rounded-xl ${accent}`}>{icon}</div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}