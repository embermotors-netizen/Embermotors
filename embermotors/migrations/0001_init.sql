CREATE TABLE IF NOT EXISTS cars (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  model TEXT NOT NULL,
  price INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  year INTEGER,
  mileage TEXT,
  location TEXT,
  verified INTEGER DEFAULT 0,
  tags TEXT,
  specs TEXT,
  highlights TEXT,
  condition TEXT,
  history TEXT,
  documents TEXT,
  gallery TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

