export interface ProPlayer {
  id: number;
  name: string;
  country: string;
}

export interface Category {
  id: number;
  name: string;
  players?: ProPlayer[];
}

export interface Tournament {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
}

// Map category names to professional golfer names
export const CATEGORY_MAPPINGS: Record<string, string[]> = {
  "Tier 1 (Favorites)": [
    "Scottie Scheffler",
    "Rory McIlroy",
    "Xander Schauffele",
    "Jon Rahm"
  ],
  "Tier 2 (Contenders)": [
    "Ludvig Aberg",
    "Viktor Hovland",
    "Collin Morikawa",
    "Brooks Koepka"
  ],
  "Tier 3 (Challengers)": [
    "Wyndham Clark",
    "Hideki Matsuyama",
    "Tommy Fleetwood",
    "Bryson DeChambeau"
  ],
  "Tier 4 (Longshots)": [
    "Max Homa",
    "Jordan Spieth",
    "Justin Thomas",
    "Patrick Cantlay"
  ]
};

// Player points map (higher is better for fantasy points)
export const PLAYER_POINTS: Record<string, number> = {
  "Scottie Scheffler": 24,
  "Rory McIlroy": 18,
  "Xander Schauffele": 16,
  "Jon Rahm": 12,
  "Ludvig Aberg": 20,
  "Viktor Hovland": 14,
  "Collin Morikawa": 15,
  "Brooks Koepka": 10,
  "Wyndham Clark": 8,
  "Hideki Matsuyama": 13,
  "Tommy Fleetwood": 11,
  "Bryson DeChambeau": 22,
  "Max Homa": 9,
  "Jordan Spieth": 7,
  "Justin Thomas": 6,
  "Patrick Cantlay": 5
};

// Fallback database objects to keep homepage and tabs responsive even if Supabase is empty
export const FALLBACK_TOURNAMENT: Tournament = {
  id: 1,
  name: "2026 U.S. Open",
  start_date: "2026-06-18",
  end_date: "2026-06-21"
};

export const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, name: "Tier 1 (Favorites)" },
  { id: 2, name: "Tier 2 (Contenders)" },
  { id: 3, name: "Tier 3 (Challengers)" },
  { id: 4, name: "Tier 4 (Longshots)" }
];

export const FALLBACK_PLAYERS: ProPlayer[] = [
  { id: 1, name: "Scottie Scheffler", country: "USA" },
  { id: 2, name: "Rory McIlroy", country: "NIR" },
  { id: 3, name: "Xander Schauffele", country: "USA" },
  { id: 4, name: "Jon Rahm", country: "ESP" },
  { id: 5, name: "Ludvig Aberg", country: "SWE" },
  { id: 6, name: "Viktor Hovland", country: "NOR" },
  { id: 7, name: "Collin Morikawa", country: "USA" },
  { id: 8, name: "Brooks Koepka", country: "USA" },
  { id: 9, name: "Wyndham Clark", country: "USA" },
  { id: 10, name: "Hideki Matsuyama", country: "JPN" },
  { id: 11, name: "Tommy Fleetwood", country: "ENG" },
  { id: 12, name: "Bryson DeChambeau", country: "USA" },
  { id: 13, name: "Max Homa", country: "USA" },
  { id: 14, name: "Jordan Spieth", country: "USA" },
  { id: 15, name: "Justin Thomas", country: "USA" },
  { id: 16, name: "Patrick Cantlay", country: "USA" }
];
