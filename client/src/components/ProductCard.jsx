import { useState } from "react";
import {
  Trash2,
  ExternalLink,
  Tag,
  Pencil,
  Check,
  X,
  BarChart2,
} from "lucide-react";
import api from "../api/axios";

export default function ProductCard({
  product,
  onDelete,
  onUpdated,
  onViewAnalytics,
}) {
  const {
    productName,
    image,
    currentPrice,
    targetPrice,
    productUrl,
    _id,
    lastChecked,
  } = product;

  const [editing, setEditing] = useState(false);
  const [newTarget, setNewTarget] = useState(targetPrice);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reached =
    currentPrice !== null &&
    currentPrice <= targetPrice;

  let progress = 0;

  if (currentPrice && targetPrice) {
    const range = targetPrice * 2 - targetPrice;

    progress = Math.min(
      100,
      Math.max(
        0,
        ((targetPrice * 2 - currentPrice) / range) * 100
      )
    );
  }

  const handleSave = async () => {
    setError("");

    if (isNaN(newTarget) || Number(newTarget) <= 0) {
      setError("Enter a valid price");
      return;
    }

    setSaving(true);

    try {
      const { data } = await api.put(`/products/${_id}`, {
        targetPrice: newTarget,
      });

      onUpdated(data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setNewTarget(targetPrice);
    setError("");
    setEditing(false);
  };

  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 hover:border-indigo-500/50 transition overflow-hidden group">

      {/* Product Image */}
      <div className="h-40 bg-slate-900 flex items-center justify-center overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={productName}
            className="h-full w-full object-contain group-hover:scale-105 transition duration-300"
          />
        ) : (
          <Tag className="text-slate-600" size={40} />
        )}
      </div>

      {/* Card Content */}
      <div className="p-4">
        <h3 className="text-white font-semibold line-clamp-2 mb-2 min-h-[3rem]">
          {productName}
        </h3>

        {/* Prices */}
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-xs text-slate-400">Current Price</p>
            <p className="text-xl font-bold text-white">
              {currentPrice !== null ? `₹${currentPrice}` : "Fetching..."}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-400 flex items-center justify-end gap-1">
              Target
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-slate-500 hover:text-indigo-400 transition"
                >
                  <Pencil size={12} />
                </button>
              )}
            </p>

            {editing ? (
              <div className="flex items-center gap-1 mt-1">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-20 bg-slate-700 text-white text-sm rounded px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                />

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="text-green-400 hover:text-green-300 disabled:opacity-50"
                >
                  <Check size={16} />
                </button>

                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <p className="text-lg font-semibold text-indigo-400">
                ₹{targetPrice}
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-xs mb-2">{error}</p>
        )}

        {/* Progress Bar */}
        <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
          <div
            className={`h-2 rounded-full ${
              reached ? "bg-green-500" : "bg-indigo-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Target Reached */}
        {reached && (
          <div className="bg-green-500/10 text-green-400 text-xs font-semibold rounded-lg px-3 py-1.5 mb-3 text-center">
            🎉 Target price reached!
          </div>
        )}

        {/* Last Checked */}
        {lastChecked && (
          <p className="text-xs text-slate-500 mb-3">
            Last checked: {new Date(lastChecked).toLocaleString()}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <a
            href={productUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 flex items-center justify-center gap-1 bg-slate-700 hover:bg-slate-600 text-white text-sm py-2 rounded-lg transition"
          >
            <ExternalLink size={14} /> View
          </a>

          {/* Analytics Button */}
          <button
            onClick={() => onViewAnalytics(product._id)}
            className="flex items-center justify-center bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-3 rounded-lg transition"
            title="View analytics"
          >
            <BarChart2 size={16} />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(product._id)}
            className="flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 rounded-lg transition"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}