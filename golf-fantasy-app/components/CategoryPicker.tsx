"use client";

import { useState } from "react";

interface Player {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  players: Player[];
}

export default function CategoryPicker({
  categories,
}: {
  categories: Category[];
}) {
  const [picks, setPicks] = useState<
    Record<number, number>
  >({});

  const updatePick = (
    categoryId: number,
    playerId: number
  ) => {
    setPicks({
      ...picks,
      [categoryId]: playerId,
    });
  };

  return (
    <div className="space-y-6">
      {categories.map((category) => (
        <div key={category.id}>
          <h3 className="font-bold mb-2">
            {category.name}
          </h3>

          <select
            className="border p-2 rounded w-full"
            onChange={(e) =>
              updatePick(
                category.id,
                Number(e.target.value)
              )
            }
          >
            <option>
              Select a Golfer
            </option>

            {category.players.map((player) => (
              <option
                key={player.id}
                value={player.id}
              >
                {player.name}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}