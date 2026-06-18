-- 1. Seed Active Tournament (using OVERRIDING SYSTEM VALUE for identity column id)
INSERT INTO public.tournaments (id, name, start_date, end_date, created_at)
OVERRIDING SYSTEM VALUE
VALUES (1, '2026 U.S. Open', '2026-06-18', '2026-06-21', now())
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date;

-- 2. Seed Categories (Tiers) for this Tournament
INSERT INTO public.categories (id, name, tournament_id)
OVERRIDING SYSTEM VALUE
VALUES 
  (1, 'Tier 1 (Favorites)', 1),
  (2, 'Tier 2 (Contenders)', 1),
  (3, 'Tier 3 (Challengers)', 1),
  (4, 'Tier 4 (Longshots)', 1)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  tournament_id = EXCLUDED.tournament_id;

-- 3. Seed Professional Golfers
INSERT INTO public.players (id, name, country, pga_id, created_at)
OVERRIDING SYSTEM VALUE
VALUES
  (1, 'Scottie Scheffler', 'USA', '94786', now()),
  (2, 'Rory McIlroy', 'NIR', '28237', now()),
  (3, 'Xander Schauffele', 'USA', '48081', now()),
  (4, 'Jon Rahm', 'ESP', '46154', now()),
  (5, 'Ludvig Aberg', 'SWE', '60205', now()),
  (6, 'Viktor Hovland', 'NOR', '46656', now()),
  (7, 'Collin Morikawa', 'USA', '50525', now()),
  (8, 'Brooks Koepka', 'USA', '36689', now()),
  (9, 'Wyndham Clark', 'USA', '49947', now()),
  (10, 'Hideki Matsuyama', 'JPN', '32839', now()),
  (11, 'Tommy Fleetwood', 'ENG', '34260', now()),
  (12, 'Bryson DeChambeau', 'USA', '47959', now()),
  (13, 'Max Homa', 'USA', '39997', now()),
  (14, 'Jordan Spieth', 'USA', '34046', now()),
  (15, 'Justin Thomas', 'USA', '34932', now()),
  (16, 'Patrick Cantlay', 'USA', '35445', now())
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  pga_id = EXCLUDED.pga_id;
