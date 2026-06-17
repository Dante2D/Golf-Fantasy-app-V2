"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

export default function LeaderboardPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock player scores (we'll replace with real API later)
  const playerScores: Record<number, number> = {
    1: 10, // Scottie
    2: 8,  // Rory
    3: 6,  // Aberg
    4: 7,  // Hovland
  };

  useEffect(() => {
    const load = async () => {
        setLoading(true);

        const { data: picksData, error } = await supabase
            .from("picks")
            .select("*");

        if (error) return;

        const { data: { user } } = await supabase.auth.getUser();

        const users: Record<string, { total: number; email?: string }> = {};

        picksData?.forEach((pick) => {
            const score = playerScores[pick.player_id] || 0;

            if (!users[pick.user_id]) {
            users[pick.user_id] = {
                total: 0,
                email: pick.user_id, // fallback
            };
            }

            users[pick.user_id].total += score;
        });

        // Try to mark current user nicely
        if (user) {
            users[user.id].email = user.email;
        }

        const leaderboard = Object.entries(users)
            .map(([user_id, v]) => ({
            user_id,
            email: v.email,
            total: v.total,
            }))
            .sort((a, b) => b.total - a.total);

        setRows(leaderboard);
        setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return <p className="p-8">Loading leaderboard...</p>;
  }

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        Leaderboard
      </h1>

      <div className="space-y-3">
        {rows.map((r, index) => (
          <div
            key={r.user_id}
            className="border p-3 flex justify-between"
          >
            <span>
              #{index + 1}
            </span>

            <span>{r.email ?? r.user_id}</span>

            <span className="font-bold">
              {r.total} pts
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}