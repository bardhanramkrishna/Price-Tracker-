import { PackageSearch, Plus } from "lucide-react";

export default function EmptyState({ onAdd }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-slate-800/50 border border-dashed border-slate-700 rounded-2xl">
      <div className="bg-indigo-500/10 p-5 rounded-full mb-4">
        <PackageSearch className="text-indigo-400" size={48} />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">No products tracked yet</h3>
      <p className="text-slate-400 max-w-sm mb-6">
        Paste a product link from any online store, set your target price, and
        we'll watch it for you — 24/7.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl transition"
      >
        <Plus size={18} /> Track Your First Product
      </button>
    </div>
  );
}