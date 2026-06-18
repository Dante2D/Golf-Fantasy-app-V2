"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import Link from "next/link";
import {
  FALLBACK_TOURNAMENT,
  FALLBACK_PLAYERS,
  FALLBACK_CATEGORIES,
  PLAYER_POINTS,
  ProPlayer
} from "@/lib/tournament-config";

interface LeaderboardPick {
  categoryName: string;
  golferName: string;
  points: number;
}

interface LeaderboardRow {
  userId: string;
  email: string;
  totalPoints: number;
  picks: LeaderboardPick[];
  isCurrentUser: boolean;
}

const MOCK_COMPETITORS = [
  {
    userId: "mock-1",
    email: "tiger_fan@gmail.com",
    picks: [
      { categoryName: "Tier 1 (Favorites)", golferName: "Scottie Scheffler", points: 24 },
      { categoryName: "Tier 2 (Contenders)", golferName: "Collin Morikawa", points: 15 },
      { categoryName: "Tier 3 (Challengers)", golferName: "Tommy Fleetwood", points: 11 },
      { categoryName: "Tier 4 (Longshots)", golferName: "Max Homa", points: 9 }
    ]
  },
  {
    userId: "mock-2",
    email: "greenjacket@gmail.com",
    picks: [
      { categoryName: "Tier 1 (Favorites)", golferName: "Rory McIlroy", points: 18 },
      { categoryName: "Tier 2 (Contenders)", golferName: "Ludvig Aberg", points: 20 },
      { categoryName: "Tier 3 (Challengers)", golferName: "Hideki Matsuyama", points: 13 },
      { categoryName: "Tier 4 (Longshots)", golferName: "Justin Thomas", points: 6 }
    ]
  },
  {
    userId: "mock-3",
    email: "fairway_finder@gmail.com",
    picks: [
      { categoryName: "Tier 1 (Favorites)", golferName: "Xander Schauffele", points: 16 },
      { categoryName: "Tier 2 (Contenders)", golferName: "Viktor Hovland", points: 14 },
      { categoryName: "Tier 3 (Challengers)", golferName: "Bryson DeChambeau", points: 22 },
      { categoryName: "Tier 4 (Longshots)", golferName: "Jordan Spieth", points: 7 }
    ]
  }
];

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [activeTournament, setActiveTournament] = useState<any>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadLeaderboard = async () => {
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

        // 2. Fetch categories
        const { data: categoriesData } = await supabase
          .from("categories")
          .select("*")
          .eq("tournament_id", activeT.id);

        const dbCategories = (categoriesData && categoriesData.length > 0)
          ? categoriesData
          : FALLBACK_CATEGORIES;

        // 3. Fetch players
        const { data: playersData } = await supabase
          .from("players")
          .select("*");

        const dbPlayers = (playersData && playersData.length > 0)
          ? playersData
          : FALLBACK_PLAYERS;

        // 4. Fetch current user
        const { data: { session } } = await supabase.auth.getSession();
        const currentUser = session?.user ?? null;

        // 5. Fetch all picks
        const { data: picksData } = await supabase
          .from("picks")
          .select("*")
          .eq("tournament_id", activeT.id);

        const usersMap: Record<string, { email: string; picks: LeaderboardPick[] }> = {};

        picksData?.forEach((pick) => {
          const player = dbPlayers.find((p) => p.id === pick.player_id);
          const category = dbCategories.find((c) => c.id === pick.category_id);
          const name = player ? player.name : "Unknown Golfer";
          const points = PLAYER_POINTS[name] || 0;

          if (!usersMap[pick.user_id]) {
            usersMap[pick.user_id] = {
              email: pick.user_id.substring(0, 8) + "...", // truncate user UUID
              picks: []
            };
          }

          usersMap[pick.user_id].picks.push({
            categoryName: category ? category.name : `Tier ${pick.category_id}`,
            golferName: name,
            points: points
          });
        });

        // Map database records into our leaderboard rows
        const dbLeaderboardRows: LeaderboardRow[] = Object.entries(usersMap).map(([user_id, val]) => {
          const isCurrentUser = currentUser?.id === user_id;
          const displayEmail = isCurrentUser ? currentUser.email! : val.email;
          const totalPoints = val.picks.reduce((sum, p) => sum + p.points, 0);

          return {
            userId: user_id,
            email: displayEmail,
            totalPoints,
            picks: val.picks,
            isCurrentUser
          };
        });

        // Map mock competitors
        const mockRows: LeaderboardRow[] = MOCK_COMPETITORS.map((mock) => {
          const totalPoints = mock.picks.reduce((sum, p) => sum + p.points, 0);
          return {
            userId: mock.userId,
            email: mock.email,
            totalPoints,
            picks: mock.picks,
            isCurrentUser: false
          };
        });

        // Merge DB rows and Mock rows
        // If a DB user has the same email/id as a mock user, we prefer the DB user.
        // We'll combine them and sort by totalPoints descending.
        const mergedLeaderboard = [...dbLeaderboardRows];
        mockRows.forEach((mock) => {
          if (!mergedLeaderboard.some((db) => db.email === mock.email)) {
            mergedLeaderboard.push(mock);
          }
        });

        mergedLeaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

        if (mounted) {
          setRows(mergedLeaderboard);
        }
      } catch (err) {
        console.error("Error loading leaderboard:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadLeaderboard();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setLoading(true);
        loadLeaderboard();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const toggleRow = (userId: string) => {
    setExpandedRow((prev) => (prev === userId ? null : userId));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
        <p className="text-slate-400 font-medium font-mono text-xs">Computing leaderboard standings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="pb-8 border-b border-slate-900 mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Leaderboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Tournament: <span className="text-emerald-400 font-semibold">{activeTournament?.name}</span>
          </p>
        </div>

        <Link
          href="/"
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      {/* Leaderboard Table Container */}
      <div className="bg-slate-900/10 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-900">
                <th className="p-4 pl-6 text-xs font-bold text-slate-400 uppercase tracking-wider w-20 text-center">Rank</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Player Name</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right pr-6 w-32">Total Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {rows.map((row, index) => {
                const isExpanded = expandedRow === row.userId;
                const isTop3 = index < 3;
                const rankBadges = [
                  "bg-amber-400/10 border-amber-500/30 text-amber-400", // Gold
                  "bg-slate-300/10 border-slate-400/30 text-slate-300", // Silver
                  "bg-amber-700/10 border-amber-800/30 text-amber-600"  // Bronze
                ];

                return (
                  <tr
                    key={row.userId}
                    onClick={() => toggleRow(row.userId)}
                    className={`group hover:bg-slate-900/30 transition-colors duration-250 cursor-pointer ${
                      row.isCurrentUser ? "bg-emerald-950/10" : ""
                    }`}
                  >
                    <td className="p-4 pl-6 text-center">
                      <div className="flex justify-center">
                        <span className={`w-7 h-7 rounded-full border text-xs font-bold flex items-center justify-center font-mono ${
                          isTop3 ? rankBadges[index] : "text-slate-500 border-slate-800 bg-slate-950"
                        }`}>
                          {index + 1}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${
                          row.isCurrentUser ? "text-emerald-400 font-extrabold" : "text-slate-200"
                        }`}>
                          {row.email}
                        </span>
                        {row.isCurrentUser && (
                          <span className="text-[10px] font-extrabold uppercase bg-emerald-950 text-emerald-400 border border-emerald-900/60 px-2 py-0.5 rounded-md">
                            You
                          </span>
                        )}
                        <svg
                          className={`w-3.5 h-3.5 text-slate-500 ml-1 transition-transform duration-250 ${
                            isExpanded ? "transform rotate-180 text-emerald-400" : ""
                          }`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <span className="text-sm font-black text-emerald-400 font-mono">
                        {row.totalPoints} pts
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom info banner */}
      <p className="text-[10px] text-slate-500 font-mono mt-4 text-center">
        * Click on any player row to view their roster selection.
      </p>

      {/* Expanded Roster Detail Drawer Overlay */}
      {expandedRow && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setExpandedRow(null)}>
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>

            {/* Title / Close */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  Player Roster picks
                </h3>
                <p className="text-slate-400 text-xs mt-1">
                  Picks selected by <span className="text-emerald-400 font-semibold">{rows.find(r => r.userId === expandedRow)?.email}</span>
                </p>
              </div>
              <button
                onClick={() => setExpandedRow(null)}
                className="p-1 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Picks List */}
            <div className="space-y-4">
              {rows.find((r) => r.userId === expandedRow)?.picks.length === 0 ? (
                <div className="text-center py-6 text-sm text-slate-500 italic">
                  This user has not selected any roster picks yet.
                </div>
              ) : (
                rows
                  .find((r) => r.userId === expandedRow)
                  ?.picks.map((pick, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-850"
                    >
                      <div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          {pick.categoryName}
                        </div>
                        <div className="text-sm font-bold text-white mt-1">
                          {pick.golferName}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-400">Score</div>
                        <div className="text-sm font-black text-emerald-400 mt-1 font-mono">
                          +{pick.points} pts
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Total Footer */}
            <div className="mt-8 pt-4 border-t border-slate-800/80 flex justify-between items-center">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Team Roster score</span>
              <span className="text-lg font-black text-emerald-450 font-mono">
                {rows.find((r) => r.userId === expandedRow)?.totalPoints} pts
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}