CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  usia INTEGER NOT NULL,
  jenis_kelamin TEXT NOT NULL CHECK(jenis_kelamin IN ('L', 'P')),
  kota TEXT NOT NULL,
  pekerjaan TEXT NOT NULL,
  pendidikan TEXT NOT NULL CHECK(pendidikan IN ('SMA', 'D3', 'S1', 'S2', 'S3')),
  bio TEXT,
  cari_gender TEXT NOT NULL CHECK(cari_gender IN ('L', 'P', 'Keduanya')),
  cari_usia_min INTEGER NOT NULL DEFAULT 20,
  cari_usia_maks INTEGER NOT NULL DEFAULT 40,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_profiles_gender ON profiles(jenis_kelamin);
CREATE INDEX IF NOT EXISTS idx_profiles_kota ON profiles(kota);
