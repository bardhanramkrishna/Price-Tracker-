import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 text-white flex flex-col items-center justify-center px-4">
      <h1 className="text-4xl md:text-6xl font-bold mb-4 text-center">
        Never Miss a Price Drop Again
      </h1>
      <p className="text-lg text-slate-300 mb-8 text-center max-w-xl">
        Track product prices automatically, set your target price, and get
        notified the moment it drops.
      </p>
      <div className="flex gap-4">
        <Link
          to="/signup"
          className="bg-indigo-500 hover:bg-indigo-600 px-6 py-3 rounded-lg font-semibold transition"
        >
          Get Started
        </Link>
        <Link
          to="/login"
          className="border border-slate-400 hover:border-white px-6 py-3 rounded-lg font-semibold transition"
        >
          Login
        </Link>
      </div>
    </div>
  );
}