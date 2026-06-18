const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = "https://bgovcdogiewteahbddbu.supabase.co";
const supabaseAnonKey = "sb_publishable_bbj6hTE0QVjZ5njVpDEeJg_QfUYHDNe";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const commonTables = [
  "players", "categories", "tournaments", "picks",
  "tournament_players", "tournament_categories", "category_players", "category_players_mapping",
  "player_categories", "player_category", "player_categories_mapping", "player_categories_link",
  "golfers", "golfer", "golfer_categories", "golfer_category", "golfer_picks",
  "tournament_golfers", "tournament_golfer", "tournament_roster", "rosters", "roster",
  "player_roster", "roster_players", "tournament_picks", "user_picks", "picks_users",
  "picks_players", "player_picks", "scores", "player_scores", "scores_players",
  "leaderboards", "leaderboard", "standings", "standing", "results", "result",
  "profiles", "profile", "users", "user", "accounts", "account", "members", "member",
  "teams", "team", "leagues", "league", "pools", "pool", "entries", "entry",
  "participants", "participant", "tournaments_players", "tournaments_categories",
  "categories_players", "players_categories", "tournaments_picks", "picks_tournaments",
  "category_members", "category_member", "group_members", "group_member",
  "groups", "group", "tiers", "tier", "classes", "class"
];

async function checkAll() {
  const existing = [];
  for (const table of commonTables) {
    const { error } = await supabase.from(table).select("*").limit(1);
    if (error) {
      if (!error.message.includes("Could not find the table") && !error.message.includes("does not exist")) {
        existing.push({ table, error: error.message });
      }
    } else {
      existing.push({ table, error: null });
    }
  }
  console.log("=== EXISTING TABLES ===");
  console.log(JSON.stringify(existing, null, 2));
}

checkAll();
