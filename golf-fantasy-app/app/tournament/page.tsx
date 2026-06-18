"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import CategoryPicker from "@/components/CategoryPicker";
import Link from "next/link";
import {
  FALLBACK_TOURNAMENT,
  FALLBACK_CATEGORIES,
  FALLBACK_PLAYERS,
  CATEGORY_MAPPINGS,
  ProPlayer,
  Category
} from "@/lib/tournament-config";

export default function TournamentPage() {
  const [session, setSession] = useState<any>(undefined);
  const [tournament, setTournament] = useState<any>(null);
  const [categories, setCategories] = useState<(Category & { players: ProPlayer[] })[]>([]);
  const [initialPicks, setInitialPicks] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        // 1. Fetch user session
        const { data: sessionData } = await supabase.auth.getSession();
        if (mounted) setSession(sessionData.session);

        // 2. Fetch tournament
        const { data: tournaments } = await supabase
          .from("tournaments")
          .select("*")
          .order("created_at", { ascending: false });

        const activeTournament = (tournaments && tournaments.length > 0)
          ? tournaments[0]
          : FALLBACK_TOURNAMENT;

        if (mounted) setTournament(activeTournament);

        // 3. Fetch categories
        const { data: categoriesData } = await supabase
          .from("categories")
          .select("*")
          .eq("tournament_id", activeTournament.id);

        const dbCategories = (categoriesData && categoriesData.length > 0)
          ? categoriesData
          : FALLBACK_CATEGORIES;

        // 4. Fetch players
        const { data: playersData } = await supabase
          .from("players")
          .select("*");

        const dbPlayers = (playersData && playersData.length > 0)
          ? playersData
          : FALLBACK_PLAYERS;

        // 5. Build categories mapping
        const categoriesWithPlayers = dbCategories.map((cat) => {
          const allowedNames = CATEGORY_MAPPINGS[cat.name] || [];
          const catPlayers = dbPlayers.filter((p) => allowedNames.includes(p.name));
          return {
            ...cat,
            players: catPlayers,
          };
        });

        if (mounted) setCategories(categoriesWithPlayers);

        // 6. Fetch existing picks if logged in
        if (sessionData.session?.user) {
          const { data: picksData } = await supabase
            .from("picks")
            .select("*")
            .eq("user_id", sessionData.session.user.id)
            .eq("tournament_id", activeTournament.id);

          if (picksData && picksData.length > 0) {
            const loadedPicks: Record<number, number> = {};
            picksData.forEach((pick) => {
              loadedPicks[pick.category_id] = pick.player_id;
            });
            if (mounted) setInitialPicks(loadedPicks);
          }
        }
      } catch (err) {
        console.error("Error loading tournament picks details:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        setLoading(true);
        loadData();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSavePicks = async (picks: Record<number, number>) => {
    if (!session?.user) {
      setSaveMessage("You must be logged in to save picks.");
      setIsSuccess(false);
      return;
    }

    setSaving(true);
    setSaveMessage("");
    setIsSuccess(false);

    try {
      // 1. Delete existing picks for this user and tournament
      const { error: deleteError } = await supabase
        .from("picks")
        .delete()
        .eq("user_id", session.user.id)
        .eq("tournament_id", tournament.id);

      if (deleteError) throw deleteError;

      // 2. Insert new picks
      const picksToInsert = Object.entries(picks).map(([categoryId, playerId]) => ({
        user_id: session.user.id,
        tournament_id: tournament.id,
        category_id: Number(categoryId),
        player_id: Number(playerId),
      }));

      if (picksToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from("picks")
          .insert(picksToInsert);

        if (insertError) throw insertError;
      }

      setSaveMessage("Your roster picks have been saved successfully!");
      setIsSuccess(true);
    } catch (err: any) {
      console.error(err);
      setSaveMessage(`Failed to save picks: ${err.message}`);
      setIsSuccess(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
        <p className="text-slate-400 font-medium font-mono text-xs">Loading tournament tiers...</p>
      </div>
    );
  }

  // If user is not authenticated, show a beautiful CTA
  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6 shadow-lg shadow-amber-950/20">
          <svg className="w-8 h-8 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Authentication Required</h1>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          You must be logged in to select picks for tournaments and track your scores. Sign in or create an account to start playing.
        </p>
        <Link
          href="/login"
          className="mt-8 px-6 py-3 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-350 hover:to-green-450 active:scale-98 transition-all duration-200 shadow-xl shadow-emerald-500/10 w-full"
        >
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="pb-8 border-b border-slate-900 mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Make Your Picks
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Active: <span className="text-emerald-400 font-semibold">{tournament?.name}</span>
          </p>
        </div>

        <Link
          href="/"
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      {/* Save Message Banner */}
      {saveMessage && (
        <div
          className={`p-4 rounded-xl text-sm font-semibold border mb-8 flex items-center gap-3 ${
            isSuccess
              ? "bg-emerald-950/30 border-emerald-900/50 text-emerald-400"
              : "bg-rose-950/30 border-rose-900/50 text-rose-400"
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isSuccess ? "bg-emerald-400 animate-pulse" : "bg-rose-450"}`}></span>
          {saveMessage}
        </div>
      )}

      {/* Category Picker Card Grid */}
      <CategoryPicker
        categories={categories}
        initialPicks={initialPicks}
        onSave={handleSavePicks}
        saving={saving}
      />
    </div>
  );
}