"use client";

import { useState, useEffect } from "react";
import { ProPlayer, Category } from "@/lib/tournament-config";

interface CategoryPickerProps {
  categories: (Category & { players: ProPlayer[] })[];
  initialPicks: Record<number, number>;
  onSave: (picks: Record<number, number>) => Promise<void>;
  saving: boolean;
}

export default function CategoryPicker({
  categories,
  initialPicks,
  onSave,
  saving,
}: CategoryPickerProps) {
  const [picks, setPicks] = useState<Record<number, number>>({});

  useEffect(() => {
    if (initialPicks) {
      setPicks(initialPicks);
    }
  }, [initialPicks]);

  const selectPlayer = (categoryId: number, playerId: number) => {
    setPicks((prev) => ({
      ...prev,
      [categoryId]: playerId
    }));
  };

  const isComplete = categories.every((cat) => picks[cat.id] !== undefined);
  const selectedCount = categories.filter((cat) => picks[cat.id] !== undefined).length;

  return (
    <div className="space-y-10">
      {categories.map((category) => {
        const selectedPlayerId = picks[category.id];

        return (
          <div
            key={category.id}
            className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 transition-all duration-300"
          >
            {/* Category Header */}
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-800/40">
              <h3 className="font-extrabold text-lg text-white tracking-tight flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-emerald-500"></span>
                {category.name}
              </h3>
              {selectedPlayerId ? (
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-2 py-0.5 rounded">
                  Selected
                </span>
              ) : (
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500 bg-amber-950/30 border border-amber-900/40 px-2 py-0.5 rounded">
                  Selection Required
                </span>
              )}
            </div>

            {/* Players Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {category.players.map((player) => {
                const isSelected = selectedPlayerId === player.id;
                return (
                  <button
                    key={player.id}
                    onClick={() => selectPlayer(category.id, player.id)}
                    className={`text-left rounded-xl p-4 border transition-all duration-300 relative group cursor-pointer ${
                      isSelected
                        ? "bg-slate-900/80 border-emerald-500 shadow-lg shadow-emerald-950/20"
                        : "bg-slate-950 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40"
                    }`}
                  >
                    {/* Selected Glow/Checkmark */}
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 shadow-md">
                        <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="3" viewBox="0 0 24 24">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    )}

                    <div className="pr-6">
                      <div className={`font-bold text-sm transition-colors duration-200 ${
                        isSelected ? "text-emerald-400" : "text-white group-hover:text-slate-100"
                      }`}>
                        {player.name}
                      </div>

                      <div className="mt-4 flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase font-mono px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-800/40">
                          {player.country}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Sticky Bottom Actions Bar */}
      <div className="sticky bottom-6 left-0 right-0 bg-slate-950/90 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 z-40 transition-all duration-300">
        <div className="text-center sm:text-left">
          <div className="text-xs text-slate-400 font-medium">
            Roster Progress
          </div>
          <div className="text-sm font-extrabold text-white mt-0.5">
            {selectedCount} of {categories.length} Tiers Selected
          </div>
        </div>

        <button
          onClick={() => onSave(picks)}
          disabled={!isComplete || saving}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-350 hover:to-green-450 hover:shadow-lg hover:shadow-emerald-900/20 active:scale-98 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-slate-950/20 border-t-slate-950 animate-spin"></span>
              Saving Roster...
            </>
          ) : (
            <>
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-7 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
              </svg>
              Save Tournament Picks
            </>
          )}
        </button>
      </div>
    </div>
  );
}