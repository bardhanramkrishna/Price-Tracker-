import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", form);
     localStorage.setItem("token", data.token);
localStorage.setItem("user", JSON.stringify(data));
navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="bg-slate-800 p-8 rounded-xl w-full max-w-md text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">Welcome Back</h2>
        {error && <p className="bg-red-500/20 text-red-400 p-2 rounded mb-4 text-sm">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full p-3 rounded bg-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            className="w-full p-3 rounded bg-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <div className="text-right text-sm">
            <Link to="/forgot-password" className="text-indigo-400">Forgot Password?</Link>
          </div>
          <button className="w-full bg-indigo-500 hover:bg-indigo-600 p-3 rounded font-semibold">
            Login
          </button>
        </form>
        <p className="text-sm text-slate-400 mt-4 text-center">
          Don't have an account? <Link to="/signup" className="text-indigo-400">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}