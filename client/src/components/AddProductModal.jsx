import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "../api/axios";

export default function AddProductModal({ onClose, onAdded }) {
  const [productUrl, setProductUrl] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/products", { productUrl, targetPrice });
      onAdded(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-white mb-1">Track a New Product</h2>
        <p className="text-slate-400 text-sm mb-5">
          Paste the product page link and set the price you're waiting for.
        </p>

        {error && (
          <p className="bg-red-500/20 text-red-400 p-2 rounded mb-4 text-sm">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 block mb-1">Product URL</label>
            <input
              type="url"
              required
              placeholder="https://example.com/product/123"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              className="w-full p-3 rounded bg-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-1">Target Price (₹)</label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              placeholder="999"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full p-3 rounded bg-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 text-white font-semibold p-3 rounded-lg transition"
          >
            {loading && <Loader2 className="animate-spin" size={18} />}
            {loading ? "Fetching product details..." : "Start Tracking"}
          </button>
        </form>
      </div>
    </div>
  );
}