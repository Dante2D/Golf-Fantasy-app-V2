"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

export default function TournamentPage() {
  const [tournament, setTournament] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      console.log("LOADING START");

      const { data: tournaments } = await supabase
        .from("tournaments")
        .select("*");

      const tournamentData = tournaments?.[0];
      setTournament(tournamentData);

      const { data: categoryData } = await supabase
        .from("categories")
        .select("*");

      const { data: playerData } = await supabase
        .from("players")
        .select("*");

      setCategories(categoryData || []);
      setPlayers(playerData || []);

      console.log("TOURNAMENT:", tournamentData);
      console.log("CATEGORIES:", categoryData);
      console.log("PLAYERS:", playerData);

      setLoading(false);
    };

    load();
  }, []);

  if (loading) return <p className="p-8">Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold">
        {tournament?.name}
      </h1>

      <div className="mt-4">
        <h2>Categories</h2>
        {categories.map((c) => (
          <div key={c.id}>{c.name}</div>
        ))}
      </div>

      <div className="mt-4">
        <h2>Players</h2>
        {players.map((p) => (
          <div key={p.id}>{p.name}</div>
        ))}
      </div>
    </div>
  );
}