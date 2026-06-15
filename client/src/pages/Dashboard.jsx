import { useEffect, useState } from "react";
import {
  Plus,
  Package,
  TrendingDown,
  Target,
  Wallet,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import Navbar from "../components/Navbar";
import StatsCard from "../components/StatsCard";
import ProductCard from "../components/ProductCard";
import AddProductModal from "../components/AddProductModal";
import EmptyState from "../components/EmptyState";
import AnalyticsModal from "../components/AnalyticsModal";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [checking, setChecking] = useState(false);
  const [analyticsProductId, setAnalyticsProductId] = useState(null);

  const handleCheckNow = async () => {
    setChecking(true);

    try {
      const { data } = await api.post("/products/check-now");

      if (data.products) {
        setProducts(data.products);
      } else {
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      alert("Failed to check prices");
    } finally {
      setChecking(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/products");
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdded = (product) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleUpdated = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((product) =>
        product._id === updatedProduct._id
          ? updatedProduct
          : product
      )
    );
  };

  // Dashboard stats
  const totalProducts = products.length;

  const targetsReached = products.filter(
    (p) =>
      p.currentPrice !== null &&
      p.currentPrice <= p.targetPrice
  ).length;

  const totalSavingsPotential = products.reduce((sum, p) => {
    if (
      p.currentPrice &&
      p.currentPrice > p.targetPrice
    ) {
      return sum + (p.currentPrice - p.targetPrice);
    }

    return sum;
  }, 0);

  const avgTarget =
    products.length > 0
      ? (
          products.reduce(
            (sum, p) => sum + p.targetPrice,
            0
          ) / products.length
        ).toFixed(0)
      : 0;

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Hero */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute right-20 bottom-0 w-24 h-24 bg-white/10 rounded-full blur-xl" />

          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 relative z-10">
            Welcome back 👋
          </h1>

          <p className="text-indigo-100 relative z-10">
            Here's what's happening with your tracked products today.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            icon={<Package className="text-indigo-400" size={22} />}
            label="Products Tracked"
            value={totalProducts}
            accent="bg-indigo-500/10"
          />

          <StatsCard
            icon={<Target className="text-green-400" size={22} />}
            label="Targets Reached"
            value={targetsReached}
            accent="bg-green-500/10"
          />

          <StatsCard
            icon={<TrendingDown className="text-amber-400" size={22} />}
            label="Potential Savings"
            value={`₹${totalSavingsPotential.toFixed(0)}`}
            accent="bg-amber-500/10"
          />

          <StatsCard
            icon={<Wallet className="text-purple-400" size={22} />}
            label="Avg. Target Price"
            value={`₹${avgTarget}`}
            accent="bg-purple-500/10"
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">
            Your Products
          </h2>

          <div className="flex gap-2">
            {totalProducts > 0 && (
              <button
                onClick={handleCheckNow}
                disabled={checking}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-60 text-white font-semibold px-4 py-2.5 rounded-xl transition"
              >
                <RefreshCw
                  size={18}
                  className={checking ? "animate-spin" : ""}
                />
                {checking ? "Checking..." : "Check Now"}
              </button>
            )}

            {totalProducts > 0 && (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2.5 rounded-xl transition"
              >
                <Plus size={18} />
                Add Product
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-slate-800 rounded-2xl h-72 animate-pulse border border-slate-700"
              />
            ))}
          </div>
        ) : totalProducts === 0 ? (
          <EmptyState onAdd={() => setShowModal(true)} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onDelete={handleDelete}
                onUpdated={handleUpdated}
                onViewAnalytics={setAnalyticsProductId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal && (
        <AddProductModal
          onClose={() => setShowModal(false)}
          onAdded={handleAdded}
        />
      )}

      {analyticsProductId && (
        <AnalyticsModal
          productId={analyticsProductId}
          onClose={() => setAnalyticsProductId(null)}
        />
      )}
    </div>
  );
}