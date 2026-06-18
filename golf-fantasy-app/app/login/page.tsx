"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import Link from "next/link";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setMessage("Please fill in all fields.");
      setIsSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");
    setIsSuccess(false);

    if (isSignUp) {
      // Sign Up
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setIsSuccess(false);
      } else {
        setMessage("Account created! Please check your email for confirmation (or log in if confirmation is disabled).");
        setIsSuccess(true);
      }
    } else {
      // Sign In
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setIsSuccess(false);
      } else {
        window.location.href = "/";
      }
    }

    setLoading(false);
  };

  return (
    <div className="relative overflow-hidden min-h-[85vh] flex items-center justify-center px-4">
      {/* Glow Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-950/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-900/10 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-2xl relative z-10">
        {/* Toggle Header Tabs */}
        <div className="flex border-b border-slate-800/80 mb-8">
          <button
            onClick={() => {
              setIsSignUp(false);
              setMessage("");
            }}
            className={`flex-1 pb-4 text-sm font-bold border-b-2 transition-all duration-200 cursor-pointer ${
              !isSignUp
                ? "text-emerald-400 border-emerald-500"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsSignUp(true);
              setMessage("");
            }}
            className={`flex-1 pb-4 text-sm font-bold border-b-2 transition-all duration-200 cursor-pointer ${
              isSignUp
                ? "text-emerald-400 border-emerald-500"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Title & Description */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white tracking-tight">
            {isSignUp ? "Join Fantasy Golf" : "Welcome Back"}
          </h1>
          <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
            {isSignUp
              ? "Sign up to start selecting your golf rosters and compete on the leaderboards."
              : "Sign in to manage your active picks and check your leaderboard standings."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder-slate-600"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder-slate-600"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Messages */}
          {message && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium border ${
                isSuccess
                  ? "bg-emerald-950/30 border-emerald-900/50 text-emerald-400"
                  : "bg-rose-950/30 border-rose-900/50 text-rose-400"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-350 hover:to-green-450 hover:shadow-lg hover:shadow-emerald-900/20 active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-slate-950/20 border-t-slate-950 animate-spin"></span>
            ) : isSignUp ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Info text */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-slate-450 hover:underline transition-colors"
          >
            ← Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}