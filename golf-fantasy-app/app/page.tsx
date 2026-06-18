"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import Link from "next/link";
import {
  FALLBACK_TOURNAMENT,
  FALLBACK_PLAYERS,
  PLAYER_POINTS,
  FALLBACK_CATEGORIES,
  ProPlayer
} from "@/lib/tournament-config";

export default function Home() {
  const [user, setUser] = useState<any>(undefined);
  const [activeTournament, setActiveTournament] = useState<any>(null);
  const [userPicks, setUserPicks] = useState<any[]>([]);
  const [players, setPlayers] = useState<ProPlayer[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadDashboardData = async () => {
      try {
        // 1. Fetch active tournament
        const { data: tournaments } = await supabase
          .from("tournaments")
          .select("*")
          .order("created_at", { ascending: false });

        const activeT = (tournaments && tournaments.length > 0)
          ? tournaments[0]
          : FALLBACK_TOURNAMENT;

        if (mounted) setActiveTournament(activeT);

        // 2. Fetch players
        const { data: playersData } = await supabase
          .from("players")
          .select("*");

        const allPlayers = (playersData && playersData.length > 0)
          ? playersData
          : FALLBACK_PLAYERS;

        if (mounted) setPlayers(allPlayers);

        // 3. Fetch session
        const { data: { session } } = await supabase.auth.getSession();
        const currentUser = session?.user ?? null;
        if (mounted) setUser(currentUser);

        if (currentUser) {
          // Fetch current user picks
          const { data: picksData } = await supabase
            .from("picks")
            .select("*")
            .eq("user_id", currentUser.id)
            .eq("tournament_id", activeT.id);

          if (mounted && picksData) setUserPicks(picksData);
        }

        // 4. Fetch all picks for top-3 leaderboard preview
        const { data: allPicks } = await supabase
          .from("picks")
          .select("*");

        if (allPicks && allPicks.length > 0) {
          const scoresByUser: Record<string, { total: number; email: string }> = {};

          allPicks.forEach((pick) => {
            const player = allPlayers.find((p) => p.id === pick.player_id);
            const score = player ? (PLAYER_POINTS[player.name] || 0) : 0;

            if (!scoresByUser[pick.user_id]) {
              scoresByUser[pick.user_id] = {
                total: 0,
                email: pick.user_id.substring(0, 8) + "..." // fallback
              };
            }
            scoresByUser[pick.user_id].total += score;
          });

          // Fetch user emails for nice display if matches
          if (currentUser && scoresByUser[currentUser.id] && currentUser.email) {
            scoresByUser[currentUser.id].email = currentUser.email;
          }

          const leaderboard = Object.entries(scoresByUser)
            .map(([user_id, val]) => ({
              user_id,
              email: val.email,
              total: val.total
            }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 3);

          if (mounted) setTopUsers(leaderboard);
        } else {
          // Mock top users if database has no picks yet
          if (mounted) {
            setTopUsers([
              { user_id: "1", email: "tiger_fan@gmail.com", total: 42 },
              { user_id: "2", email: "greenjacket@gmail.com", total: 38 },
              { user_id: "3", email: "fairway_finder@gmail.com", total: 35 }
            ]);
          }
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboardData();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(true);
        loadDashboardData();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
        <p className="text-slate-400 font-medium">Loading your golf dashboard...</p>
      </div>
    );
  }

  // --- UNAUTHENTICATED VISITOR LANDING ---
  if (!user) {
    return (
      <div className="relative overflow-hidden min-h-[90vh]">
        {/* Background Gradients */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-900/10 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-green-950/10 blur-[120px] pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 flex flex-col items-center justify-center text-center min-h-[80vh]">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-xs font-semibold mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            2026 Golf Fantasy Season is Active
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl leading-tight">
            Build Your Ultimate{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 bg-clip-text text-transparent">
              Golf Fantasy Roster
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl leading-relaxed">
            Pick one golfer from each of our four competitive tiers. Follow along live, accumulate fantasy points, and dominate the leaderboard.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              href="/login"
              className="px-8 py-4 rounded-xl text-base font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-350 hover:to-green-450 shadow-xl shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-98 transition-all duration-200 text-center"
            >
              Sign Up Now & Make Picks
            </Link>
            <Link
              href="/leaderboard"
              className="px-8 py-4 rounded-xl text-base font-bold text-slate-300 bg-slate-900/40 hover:bg-slate-900 hover:text-white border border-slate-800 hover:border-slate-700 transition-all duration-200 text-center"
            >
              View Standings
            </Link>
          </div>

          {/* Features Grid */}
          <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 w-full">
            <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-850 rounded-2xl p-6 text-left hover:border-slate-800 hover:bg-slate-900/50 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/40 border border-emerald-900/50 flex items-center justify-center text-emerald-400 mb-4 font-bold">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Select Your Tiers</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Choose one professional golfer from each tier. Balance favorites and longshots to score maximum points.
              </p>
            </div>

            <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-850 rounded-2xl p-6 text-left hover:border-slate-800 hover:bg-slate-900/50 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/40 border border-emerald-900/50 flex items-center justify-center text-emerald-400 mb-4 font-bold">
                2
              </div>
              <h3 className="text-lg font-bold text-white">Real-time Performance</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Golfer performance in active tournaments translates directly into fantasy points for your roster.
              </p>
            </div>

            <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-850 rounded-2xl p-6 text-left hover:border-slate-800 hover:bg-slate-900/50 transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/40 border border-emerald-900/50 flex items-center justify-center text-emerald-400 mb-4 font-bold">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Climb the Ranks</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                See how your predictions rank against other players in our clean, real-time leaderboard rankings.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED USER DASHBOARD ---
  // Group user picks by their categories
  const mappedPicks = FALLBACK_CATEGORIES.map((cat) => {
    const pick = userPicks.find((p) => p.category_id === cat.id);
    const golfer = pick ? players.find((p) => p.id === pick.player_id) : null;
    return {
      categoryName: cat.name,
      golferName: golfer ? golfer.name : "Unselected",
      points: golfer ? (PLAYER_POINTS[golfer.name] || 0) : null
    };
  });

  const totalPoints = mappedPicks.reduce((acc, p) => acc + (p.points || 0), 0);
  const picksCompleted = userPicks.length === FALLBACK_CATEGORIES.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Welcome & Active Tournament Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 pb-8 border-b border-slate-900">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, <span className="text-emerald-400 font-semibold">{user.email}</span>
          </p>
        </div>

        {/* Tournament Banner Card */}
        <div className="bg-gradient-to-r from-emerald-950/40 to-green-950/30 border border-emerald-900/40 rounded-xl p-4 flex items-center gap-4">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <div>
            <div className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-400">
              Active Tournament
            </div>
            <div className="text-sm font-bold text-white mt-0.5">
              {activeTournament?.name}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {activeTournament?.start_date} to {activeTournament?.end_date}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Picks Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              My Tournament Picks
            </h2>

            {picksCompleted ? (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900/50">
                Picks Complete ({totalPoints} pts)
              </span>
            ) : (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-950 text-amber-400 border border-amber-900/50">
                Incomplete ({userPicks.length}/4)
              </span>
            )}
          </div>

          {/* Picks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mappedPicks.map((pick, i) => {
              const isSelected = pick.golferName !== "Unselected";
              return (
                <div
                  key={i}
                  className={`border rounded-xl p-5 transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                      : "bg-slate-950 border-dashed border-slate-800/80 hover:border-emerald-900/50"
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {pick.categoryName}
                    </div>
                    <div className={`text-base font-bold mt-2 ${isSelected ? "text-white" : "text-slate-600"}`}>
                      {pick.golferName}
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-6">
                    {isSelected ? (
                      <>
                        <span className="text-xs text-slate-400">Current Score</span>
                        <span className="text-sm font-extrabold text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded">
                          +{pick.points} pts
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs text-slate-500">Pick Required</span>
                        <Link
                          href="/tournament"
                          className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline"
                        >
                          Select Golfer
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Action Button */}
          <div className="pt-2">
            <Link
              href="/tournament"
              className="w-full flex items-center justify-center py-4 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-350 hover:to-green-450 hover:shadow-lg hover:shadow-emerald-900/20 active:scale-99 transition-all duration-200"
            >
              {picksCompleted ? "Manage / Edit Picks" : "Select Your Roster Now"}
            </Link>
          </div>
        </div>

        {/* Right 1 Col: Leaderboard Preview */}
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Leaderboard Top 3
          </h2>

          <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-5 space-y-4">
            {topUsers.map((r, index) => {
              const colors = [
                "bg-amber-400/10 border-amber-500/30 text-amber-400", // Gold
                "bg-slate-300/10 border-slate-400/30 text-slate-300", // Silver
                "bg-amber-700/10 border-amber-800/30 text-amber-600"  // Bronze
              ];
              return (
                <div
                  key={r.user_id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/50"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center ${colors[index] || "text-slate-400 border-slate-700 bg-slate-800/20"}`}>
                      {index + 1}
                    </span>
                    <span className="text-sm text-slate-300 font-medium truncate max-w-[150px] sm:max-w-xs">
                      {r.email}
                    </span>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-400 font-mono">
                    {r.total} pts
                  </span>
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                href="/leaderboard"
                className="w-full flex items-center justify-center py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all duration-200"
              >
                View Full Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}